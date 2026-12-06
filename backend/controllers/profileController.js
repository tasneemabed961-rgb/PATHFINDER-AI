// ==========================================
// 1. DEPENDENCIES
// ==========================================
// ★ Import MySQL connection pool
import pool from '../config/db.js';

// ==========================================
// 2. HELPER: FETCH FULL USER PROFILE
// ==========================================
// ★ Query users table and all 4 related child tables for a given userId
export const fetchCompleteUserProfile = async (userId) => {
  const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
  if (users.length === 0) return null;

  const user = users[0];

  const [skills] = await pool.query(
    'SELECT id, name, level FROM user_skills WHERE user_id = ?',
    [userId]
  );
  const [interestsRows] = await pool.query(
    'SELECT interest_name FROM user_interests WHERE user_id = ?',
    [userId]
  );
  const [educations] = await pool.query(
    'SELECT id, institution, degree, graduation_year AS year, proof_name AS proofName FROM user_educations WHERE user_id = ?',
    [userId]
  );
  const [credentials] = await pool.query(
    'SELECT id, type, title, issuer, year, proof_name AS proofName FROM user_credentials WHERE user_id = ?',
    [userId]
  );

  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    currentStatus: user.current_status,
    fieldOfStudy: user.field_of_study,
    goal: user.career_goal,
    careerGoal: user.career_goal,
    bio: user.bio || '',
    profilePicture: user.profile_picture || '',
    completionPercentage: user.completion_percentage || 0,
    skills,
    interests: interestsRows.map((row) => row.interest_name),
    educations,
    credentials
  };
};

// ==========================================
// 3. GET CURRENT USER PROFILE (GET /api/profile)
// ==========================================
export const getProfile = async (req, res) => {
  try {
    const profile = await fetchCompleteUserProfile(req.user.id);
    if (!profile) {
      return res.status(404).json({ message: 'User profile not found.' });
    }
    res.status(200).json({ user: profile });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load profile.', error: error.message });
  }
};

// ==========================================
// 4. UPDATE FULL USER PROFILE (PUT /api/profile)
// ==========================================
export const updateProfile = async (req, res) => {
  const userId = req.user.id;
  const {
    fullName,
    bio,
    profilePicture,
    fieldOfStudy,
    currentStatus,
    goal,
    careerGoal,
    completionPercentage,
    skills,
    interests,
    educations,
    credentials
  } = req.body;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // ★ Update main user record in users table
    await connection.query(
      `UPDATE users SET
        full_name = COALESCE(?, full_name),
        bio = ?,
        profile_picture = ?,
        field_of_study = ?,
        current_status = COALESCE(?, current_status),
        career_goal = ?,
        completion_percentage = ?
       WHERE id = ?`,
      [
        fullName ? fullName.trim() : null,
        bio || '',
        profilePicture || '',
        fieldOfStudy || 'Information Technology',
        currentStatus || null,
        goal || careerGoal || 'Improve My Skills',
        completionPercentage || 0,
        userId
      ]
    );

    // ★ Sync user_skills (replace with latest list from frontend)
    if (Array.isArray(skills)) {
      await connection.query('DELETE FROM user_skills WHERE user_id = ?', [userId]);
      for (const sk of skills) {
        const name = typeof sk === 'string' ? sk : sk.name;
        const level = typeof sk === 'object' && sk.level ? sk.level : 'Beginner';
        if (name && name.trim()) {
          await connection.query(
            'INSERT INTO user_skills (user_id, name, level) VALUES (?, ?, ?)',
            [userId, name.trim(), level]
          );
        }
      }
    }

    // ★ Sync user_interests
    if (Array.isArray(interests)) {
      await connection.query('DELETE FROM user_interests WHERE user_id = ?', [userId]);
      for (const item of interests) {
        if (item && item.trim()) {
          await connection.query(
            'INSERT INTO user_interests (user_id, interest_name) VALUES (?, ?)',
            [userId, item.trim()]
          );
        }
      }
    }

    // ★ Sync user_educations
    if (Array.isArray(educations)) {
      await connection.query('DELETE FROM user_educations WHERE user_id = ?', [userId]);
      for (const edu of educations) {
        if (edu.institution && edu.institution.trim()) {
          await connection.query(
            'INSERT INTO user_educations (user_id, institution, degree, graduation_year, proof_name) VALUES (?, ?, ?, ?, ?)',
            [
              userId,
              edu.institution.trim(),
              edu.degree || 'Bachelor Degree',
              edu.year || '2026',
              edu.proofName || ''
            ]
          );
        }
      }
    }

    // ★ Sync user_credentials
    if (Array.isArray(credentials)) {
      await connection.query('DELETE FROM user_credentials WHERE user_id = ?', [userId]);
      for (const cred of credentials) {
        if (cred.title && cred.title.trim()) {
          await connection.query(
            'INSERT INTO user_credentials (user_id, type, title, issuer, year, proof_name) VALUES (?, ?, ?, ?, ?, ?)',
            [
              userId,
              cred.type || 'Course',
              cred.title.trim(),
              cred.issuer || '',
              cred.year || '2026',
              cred.proofName || ''
            ]
          );
        }
      }
    }

    await connection.commit();

    // ★ Return fresh normalized profile from database
    const updatedProfile = await fetchCompleteUserProfile(userId);
    res.status(200).json({
      message: 'Profile updated successfully!',
      user: updatedProfile
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: 'Failed to update profile.', error: error.message });
  } finally {
    connection.release();
  }
};