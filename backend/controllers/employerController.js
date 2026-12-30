import db from '../config/db.js';
import { ensureNotificationTables } from '../routes/notificationRoutes.js';

// Calculate dynamic listing price based on total registered students
const calculateDynamicPrice = async () => {
  const [rows] = await db.query(
    "SELECT COUNT(*) AS totalStudents FROM users WHERE role = 'student'"
  );
  const totalStudents = rows[0]?.totalStudents || 0;

  return {
    totalStudents,
    priceUsd: totalStudents >= 30 ? 500 : 200
  };
};

// Autonomous AI Listing Moderation (Accept / Reject automatically)
const runAiListingModeration = ({ company_name, title, required_skills, description, employerEmail }) => {
  let score = 0;
  const reasonsEn = [];
  const reasonsAr = [];

  const lowerEmail = (employerEmail || '').trim().toLowerCase();
  const domain = lowerEmail.split('@')[1] || '';
  const freeDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'live.com'];

  if (domain && !freeDomains.includes(domain)) {
    score += 30;
    reasonsEn.push('Official corporate email domain verified');
    reasonsAr.push('تم التحقق من بريد الشركة الرسمي');
  } else {
    reasonsEn.push('Personal/free email domain used instead of corporate email');
    reasonsAr.push('استخدام بريد شخصي مجاني بدلاً من بريد الشركة الرسمي');
  }

  const descLen = (description || '').trim().length;
  if (descLen >= 40) {
    score += 25;
  } else {
    reasonsEn.push('Job description is too short / incomplete');
    reasonsAr.push('وصف الوظيفة قصير جداً أو غير مكتمل');
  }

  const combinedText = `${company_name} ${title} ${required_skills} ${description}`.toLowerCase();
  const spamKeywords = [
    'pay upfront', 'send money', 'whatsapp only', 'guaranteed money',
    'easy cash', 'crypto', 'pyramid', 'registration fee', 'telegram only', 'investment scheme'
  ];
  const foundSpam = spamKeywords.filter((kw) => combinedText.includes(kw));

  if (foundSpam.length === 0) {
    score += 25;
  } else {
    score -= 20;
    reasonsEn.push(`Suspicious/spam terms detected: ${foundSpam.join(', ')}`);
    reasonsAr.push(`تم رصد كلمات مشبوهة: ${foundSpam.join(', ')}`);
  }

  if ((company_name || '').trim().length >= 2 && (required_skills || '').trim().length >= 3) {
    score += 20;
  } else {
    reasonsEn.push('Missing company name or required skills details');
    reasonsAr.push('نقص في اسم الشركة أو المهارات المطلوبة');
  }

  score = Math.max(0, Math.min(100, score));
  const decision = score >= 65 ? 'approved' : 'rejected';

  return {
    decision,
    score,
    reasonEn: reasonsEn.join(' | '),
    reasonAr: reasonsAr.join(' | ')
  };
};

// Helper: notify all admins about the AI moderation decision
const notifyAdminsOfAiDecision = async ({ decision, score, listingTitle, companyName, reasonEn, reasonAr }) => {
  const [admins] = await db.query("SELECT id FROM users WHERE role = 'admin'");
  const titleEn = decision === 'approved'
    ? `AI Approved Listing: ${listingTitle} (${score}%)`
    : `AI Rejected Listing: ${listingTitle} (${score}%)`;
  const titleAr = decision === 'approved'
    ? `الـ AI وافق تلقائياً على إعلان: ${listingTitle} (${score}%)`
    : `الـ AI رفض تلقائياً إعلان: ${listingTitle} (${score}%)`;
  const msgEn = `Company: ${companyName}. Decision: ${decision.toUpperCase()}. Reason: ${reasonEn}`;
  const msgAr = `الشركة: ${companyName}. القرار: ${decision === 'approved' ? 'مقبول' : 'مرفوض'}. السبب: ${reasonAr}`;

  for (const admin of admins) {
    await db.query(
      `INSERT INTO notifications (user_id, type, title_en, title_ar, message_en, message_ar, target_screen)
       VALUES (?, 'job', ?, ?, ?, ?, 'admin')`,
      [admin.id, titleEn, titleAr, msgEn, msgAr]
    );
  }
};

// 1. Create a new employer listing with Autonomous AI Accept/Reject
export const createListing = async (req, res) => {
  try {
    await ensureNotificationTables();
    const employerId = req.user.id;
    const { company_name, title, type, required_skills, description } = req.body;

    if (!company_name || !title || !required_skills || !description) {
      return res.status(400).json({ message: 'All listing fields are required.' });
    }

    const [employerRows] = await db.query('SELECT email FROM users WHERE id = ?', [employerId]);
    const employerEmail = employerRows[0]?.email || req.user.email || '';

    const [existing] = await db.query(
      'SELECT COUNT(*) AS count FROM employer_listings WHERE employer_id = ?',
      [employerId]
    );
    const isFirstAd = existing[0].count === 0;

    let priceUsd = 0;
    let paymentStatus = 'free';

    if (!isFirstAd) {
      const pricing = await calculateDynamicPrice();
      priceUsd = pricing.priceUsd;
      paymentStatus = 'pending_payment';
    }

    // Run Autonomous AI Moderation
    const aiCheck = runAiListingModeration({
      company_name,
      title,
      required_skills,
      description,
      employerEmail
    });

    const finalStatus = aiCheck.decision;

    const [result] = await db.query(
      `INSERT INTO employer_listings
       (employer_id, company_name, title, type, required_skills, description, status, is_free_trial, price_usd, payment_status, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))`,
      [
        employerId,
        company_name,
        title,
        type || 'job',
        required_skills,
        description,
        finalStatus,
        isFirstAd ? 1 : 0,
        priceUsd,
        paymentStatus
      ]
    );

    // Notify Admin(s) of the AI decision
    await notifyAdminsOfAiDecision({
      decision: finalStatus,
      score: aiCheck.score,
      listingTitle: title,
      companyName: company_name,
      reasonEn: aiCheck.reasonEn,
      reasonAr: aiCheck.reasonAr
    });

    // If AI approved it automatically, notify students immediately too
    if (finalStatus === 'approved') {
      const [students] = await db.query("SELECT id FROM users WHERE role = 'student'");
      const titleEn = `New AI-Verified Opportunity: ${title}`;
      const titleAr = `فرصة عمل موثقة بالـ AI: ${title}`;
      const msgEn = `${company_name} posted a verified ${type || 'job'} (${required_skills}). Apply now!`;
      const msgAr = `شركة ${company_name} نشرت فرصة ${(type || 'job') === 'internship' ? 'تدريب' : 'عمل'} (${required_skills}). قدّم الآن!`;

      for (const s of students) {
        await db.query(
          `INSERT INTO notifications (user_id, type, title_en, title_ar, message_en, message_ar, target_screen)
           VALUES (?, 'job', ?, ?, ?, ?, 'jobs')`,
          [s.id, titleEn, titleAr, msgEn, msgAr]
        );
      }
    }

    res.status(201).json({
      message: finalStatus === 'approved'
        ? `AI Verified & Approved (${aiCheck.score}% trust score)! Your listing is now live and admins have been notified.`
        : `AI Rejected this listing (${aiCheck.score}% trust score). Reason: ${aiCheck.reasonEn}`,
      listingId: result.insertId,
      status: finalStatus,
      aiTrustScore: aiCheck.score,
      aiReason: aiCheck.reasonEn,
      isFreeTrial: isFirstAd,
      priceUsd,
      paymentStatus
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create listing.', error: err.message });
  }
};

// 2. Get current employer listings with ROI analytics
export const getMyListings = async (req, res) => {
  try {
    const employerId = req.user.id;
    const [listings] = await db.query(
      `SELECT l.*,
        GREATEST(DATEDIFF(l.expires_at, NOW()), 0) AS days_remaining,
        COUNT(a.id) AS applications_count,
        IFNULL(ROUND(AVG(a.match_score)), 0) AS avg_match_score
       FROM employer_listings l
       LEFT JOIN employer_applications a ON l.id = a.listing_id
       WHERE l.employer_id = ?
       GROUP BY l.id
       ORDER BY l.created_at DESC`,
      [employerId]
    );

    const pricing = await calculateDynamicPrice();

    res.json({
      listings,
      currentRenewalPrice: pricing.priceUsd,
      totalStudents: pricing.totalStudents
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch listings.', error: err.message });
  }
};

// 3. Request renewal for another 30 days
export const renewListing = async (req, res) => {
  try {
    const { id } = req.params;
    const employerId = req.user.id;
    const { priceUsd } = await calculateDynamicPrice();

    await db.query(
      `UPDATE employer_listings
       SET is_free_trial = 0,
           price_usd = ?,
           payment_status = 'pending_payment'
       WHERE id = ? AND employer_id = ?`,
      [priceUsd, id, employerId]
    );

    res.json({
      message: `Renewal requested ($${priceUsd}). Please complete the bank transfer — 30 extra days will be added once the admin confirms payment.`,
      priceUsd,
      paymentStatus: 'pending_payment'
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to request renewal.', error: err.message });
  }
};

// 4. Close a listing and save employer rating & feedback
export const closeAndRateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, feedback } = req.body;

    await db.query(
      `UPDATE employer_listings
       SET status = 'closed',
           platform_rating = ?,
           company_feedback = ?
       WHERE id = ? AND employer_id = ?`,
      [rating || 5, feedback || '', id, req.user.id]
    );

    res.json({ message: 'Listing closed and feedback saved.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to close listing.', error: err.message });
  }
};

// 5. Get applicants for a listing ranked by match score (Smart Shortlisting)
export const getApplicants = async (req, res) => {
  try {
    const { id } = req.params;
    const [applicants] = await db.query(
      `SELECT a.id AS application_id,
              a.match_score,
              a.status,
              a.applied_at,
              u.id AS student_id,
              u.full_name AS name,
              u.email
       FROM employer_applications a
       JOIN users u ON a.student_id = u.id
       WHERE a.listing_id = ?
       ORDER BY a.match_score DESC`,
      [id]
    );

    res.json({ applicants });
  } catch (err) {
    try {
      const { id } = req.params;
      const [applicants] = await db.query(
        `SELECT a.id AS application_id,
                a.match_score,
                a.status,
                a.applied_at,
                u.id AS student_id,
                u.email AS name,
                u.email
         FROM employer_applications a
         JOIN users u ON a.student_id = u.id
         WHERE a.listing_id = ?
         ORDER BY a.match_score DESC`,
        [id]
      );
      return res.json({ applicants });
    } catch (fallbackErr) {
      return res.status(500).json({ message: 'Failed to fetch applicants.', error: err.message });
    }
  }
};

// 6. Update applicant status by employer
export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    await db.query(
      'UPDATE employer_applications SET status = ? WHERE id = ?',
      [status, applicationId]
    );

    res.json({ message: 'Application status updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update application status.', error: err.message });
  }
};

// 7. Student one-click apply with verified profile match score
export const applyToListing = async (req, res) => {
  try {
    const { id } = req.params;
    const studentId = req.user.id;
    const { match_score } = req.body;

    await db.query(
      `INSERT INTO employer_applications (listing_id, student_id, match_score)
       VALUES (?, ?, ?)`,
      [id, studentId, match_score || 80]
    );

    await db.query(
      'UPDATE employer_listings SET views_count = views_count + 1 WHERE id = ?',
      [id]
    );

    res.status(201).json({ message: 'Verified portfolio submitted successfully.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'You have already applied to this listing.' });
    }
    res.status(500).json({ message: 'Failed to submit application.', error: err.message });
  }
};

// 8. Get active approved listings for students (JobMatching)
export const getActiveListings = async (req, res) => {
  try {
    const [listings] = await db.query(
      `SELECT *, GREATEST(DATEDIFF(expires_at, NOW()), 0) AS days_remaining
       FROM employer_listings
       WHERE status = 'approved' AND expires_at > NOW()
       ORDER BY created_at DESC`
    );

    res.json({ listings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch active listings.', error: err.message });
  }
};

// 9. Admin: get all employer listings with revenue summary
export const adminGetAllListings = async (req, res) => {
  try {
    const [listings] = await db.query(
      `SELECT l.*,
              GREATEST(DATEDIFF(l.expires_at, NOW()), 0) AS days_remaining,
              u.email AS employer_email
       FROM employer_listings l
       JOIN users u ON l.employer_id = u.id
       ORDER BY l.created_at DESC`
    );

    const totalRevenue = listings
      .filter((item) => item.payment_status === 'paid')
      .reduce((sum, item) => sum + Number(item.price_usd || 0), 0);

    res.json({ listings, totalRevenue });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch employer listings.', error: err.message });
  }
};

// 10. Admin: override approve/reject listing, confirm pending bank payment (+30 days), AND notify students
export const adminUpdateListingStatus = async (req, res) => {
  try {
    await ensureNotificationTables();
    const { id } = req.params;
    const { status } = req.body;

    const [rows] = await db.query(
      'SELECT * FROM employer_listings WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Listing not found.' });
    }

    const listing = rows[0];
    let paymentConfirmed = false;

    if (status === 'approved' && listing.payment_status === 'pending_payment') {
      await db.query(
        `UPDATE employer_listings
         SET status = 'approved',
             payment_status = 'paid',
             expires_at = DATE_ADD(GREATEST(expires_at, NOW()), INTERVAL 30 DAY)
         WHERE id = ?`,
        [id]
      );
      paymentConfirmed = true;
    } else {
      await db.query(
        'UPDATE employer_listings SET status = ? WHERE id = ?',
        [status, id]
      );
    }

    let notifiedCount = 0;
    if (status === 'approved') {
      const [students] = await db.query(
        "SELECT id FROM users WHERE role = 'student'"
      );

      const titleEn = `New Verified Opportunity: ${listing.title}`;
      const titleAr = `فرصة عمل جديدة تناسبك: ${listing.title}`;
      const msgEn = `${listing.company_name} posted a verified ${listing.type} (${listing.required_skills}). Apply now!`;
      const msgAr = `شركة ${listing.company_name} نشرت فرصة ${listing.type === 'internship' ? 'تدريب' : 'عمل'} (${listing.required_skills}). قدّم الآن!`;

      for (const s of students) {
        await db.query(
          `INSERT INTO notifications (user_id, type, title_en, title_ar, message_en, message_ar, target_screen)
           VALUES (?, 'job', ?, ?, ?, ?, 'jobs')`,
          [s.id, titleEn, titleAr, msgEn, msgAr]
        );
        notifiedCount++;
      }
    }

    res.json({
      message: paymentConfirmed
        ? `Bank payment confirmed! Listing is live (+30 days) and notified ${notifiedCount} student(s).`
        : status === 'approved'
        ? `Listing approved and notified ${notifiedCount} student(s)!`
        : `Listing status updated to ${status}.`,
      notifiedCount
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update listing status.', error: err.message });
  }
};