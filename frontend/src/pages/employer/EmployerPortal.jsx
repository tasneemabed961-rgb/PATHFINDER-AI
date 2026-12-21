import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Eye,
  Users,
  Sparkles,
  RefreshCw,
  XCircle,
  Star,
  AlertCircle,
  PlusCircle,
  Building2
} from 'lucide-react';
import { useLanguage } from '../../utils/i18n';
import './EmployerPortal.css';

const API_BASE = 'http://localhost:5000/api/employer';

const STATUS_META = {
  approved: {
    labelEn: 'Approved & Live',
    labelAr: 'مقبول ونشط الآن',
    bg: '#dcfce7',
    color: '#166534',
    border: '#86efac'
  },
  pending: {
    labelEn: 'Pending Admin Approval',
    labelAr: 'قيد مراجعة الأدمن',
    bg: '#fef9c3',
    color: '#854d0e',
    border: '#fde047'
  },
  rejected: {
    labelEn: 'Rejected',
    labelAr: 'مرفوض',
    bg: '#fee2e2',
    color: '#991b1b',
    border: '#fca5a5'
  },
  closed: {
    labelEn: 'Closed',
    labelAr: 'مغلق',
    bg: '#f3f4f6',
    color: '#374151',
    border: '#d1d5db'
  }
};

const EmployerPortal = () => {
  const { isAr } = useLanguage();

  const [listings, setListings] = useState([]);
  const [renewalPrice, setRenewalPrice] = useState(200);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text: string }

  const [formData, setFormData] = useState({
    company_name: '',
    title: '',
    type: 'job',
    required_skills: '',
    description: ''
  });

  const [selectedListing, setSelectedListing] = useState(null);
  const [applicants, setApplicants] = useState([]);

  const [closingListingId, setClosingListingId] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');

  const token = localStorage.getItem('pathfinder_token') || localStorage.getItem('token');
  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const showToast = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  // Load employer listings and dynamic pricing info
  const fetchMyListings = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/my-listings`, authHeaders);
      setListings(res.data.listings || []);
      setRenewalPrice(res.data.currentRenewalPrice || 200);
      setTotalStudents(res.data.totalStudents || 0);
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message ||
          (isAr ? 'فشل تحميل الإعلانات.' : 'Failed to load listings.')
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, []);

  // Submit a new listing
  const handleCreateListing = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      const res = await axios.post(`${API_BASE}/listings`, formData, authHeaders);
      showToast(
        'success',
        res.data.message ||
          (isAr
            ? 'تم إرسال الإعلان بنجاح وهو الآن قيد مراجعة الأدمن!'
            : 'Listing submitted successfully and is pending admin approval!')
      );
      setFormData({
        company_name: '',
        title: '',
        type: 'job',
        required_skills: '',
        description: ''
      });
      fetchMyListings();
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message ||
          (isAr ? 'فشل إنشاء الإعلان.' : 'Failed to create listing.')
      );
    }
  };

  // Renew a listing for 30 more days
  const handleRenew = async (id) => {
    try {
      const res = await axios.put(`${API_BASE}/listings/${id}/renew`, {}, authHeaders);
      showToast(
        'success',
        res.data.message ||
          (isAr ? 'تم تجديد الإعلان لمدة 30 يوماً إضافية!' : 'Listing renewed for +30 days!')
      );
      fetchMyListings();
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message ||
          (isAr ? 'فشل تجديد الإعلان.' : 'Failed to renew listing.')
      );
    }
  };

  // Fetch applicants ranked by match score
  const handleViewApplicants = async (listing) => {
    try {
      const res = await axios.get(`${API_BASE}/listings/${listing.id}/applicants`, authHeaders);
      setSelectedListing(listing);
      setApplicants(res.data.applicants || []);
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message ||
          (isAr ? 'فشل تحميل قائمة المتقدمين.' : 'Failed to load applicants.')
      );
    }
  };

  // Update applicant status
  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await axios.put(
        `${API_BASE}/applications/${applicationId}/status`,
        { status: newStatus },
        authHeaders
      );
      setApplicants((prev) =>
        prev.map((app) =>
          app.application_id === applicationId ? { ...app, status: newStatus } : app
        )
      );
      showToast(
        'success',
        isAr ? 'تم تحديث حالة المرشح بنجاح.' : 'Candidate status updated.'
      );
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message ||
          (isAr ? 'فشل تحديث حالة المرشح.' : 'Failed to update status.')
      );
    }
  };

  // Close listing and submit rating
  const handleCloseAndRate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(
        `${API_BASE}/listings/${closingListingId}/close`,
        { rating, feedback },
        authHeaders
      );
      showToast(
        'success',
        res.data.message ||
          (isAr ? 'تم إغلاق الإعلان وحفظ تقييمك بنجاح!' : 'Listing closed and rating saved!')
      );
      setClosingListingId(null);
      setRating(5);
      setFeedback('');
      fetchMyListings();
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message ||
          (isAr ? 'فشل إغلاق الإعلان.' : 'Failed to close listing.')
      );
    }
  };

  // Smart KPI Calculations
  const totalListings = listings.length;
  const approvedCount = listings.filter((l) => l.status === 'approved').length;
  const pendingCount = listings.filter((l) => l.status === 'pending').length;
  const totalViews = listings.reduce((sum, l) => sum + Number(l.views_count || 0), 0);
  const totalApplicants = listings.reduce((sum, l) => sum + Number(l.applications_count || 0), 0);

  return (
    <div className="emp-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="emp-container">
        {/* Header Card */}
        <header className="emp-header-card">
          <div>
            <h1 className="emp-header-title">
              <Building2 size={22} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: '8px', color: '#6366f1' }} />
              {isAr ? 'بوابة الشركات والتوظيف' : 'Employer Portal'}
            </h1>
            <p className="emp-header-sub">
              {isAr
                ? 'انشر فرص العمل والتدريب الموثّقة، راجع المرشحين المرتّبين بالذكاء الاصطناعي، وأدر عقود الـ 30 يوماً بسهولة.'
                : 'Post verified opportunities, review AI-ranked candidates, and manage 30-day contracts.'}
            </p>
          </div>
          <div className="emp-pricing-pill">
            <span>
              {isAr ? 'الطلاب النشطون:' : 'Active Students:'} <strong>{totalStudents}</strong>
            </span>
            <span>
              {isAr ? 'سعر التجديد:' : 'Renewal Rate:'}{' '}
              <strong>${renewalPrice}/{isAr ? 'شهر' : 'month'}</strong>
            </span>
          </div>
        </header>

        {/* Smart KPI Overview Bar */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '14px',
            marginBottom: '20px'
          }}
        >
          {[
            {
              icon: Briefcase,
              color: '#6366f1',
              bg: '#eef2ff',
              label: isAr ? 'إجمالي الإعلانات' : 'Total Listings',
              value: totalListings
            },
            {
              icon: CheckCircle2,
              color: '#16a34a',
              bg: '#dcfce7',
              label: isAr ? 'مقبولة ونشطة' : 'Live & Approved',
              value: approvedCount
            },
            {
              icon: Clock,
              color: '#ca8a04',
              bg: '#fef9c3',
              label: isAr ? 'قيد المراجعة' : 'Pending Approval',
              value: pendingCount
            },
            {
              icon: Eye,
              color: '#2563eb',
              bg: '#dbeafe',
              label: isAr ? 'إجمالي المشاهدات' : 'Total Views',
              value: totalViews
            },
            {
              icon: Users,
              color: '#9333ea',
              bg: '#f3e8ff',
              label: isAr ? 'إجمالي المتقدمين' : 'Total Applicants',
              value: totalApplicants
            }
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  padding: '16px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 2px 8px rgba(79,70,229,0.04)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: kpi.bg,
                    color: kpi.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Icon size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: '#1e1b4b', lineHeight: 1.1 }}>
                    {kpi.value}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px', fontWeight: 500 }}>
                    {kpi.label}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Alert Toast */}
        {message && (
          <div
            className="emp-alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: message.type === 'error' ? '#fef2f2' : '#f0fdf4',
              color: message.type === 'error' ? '#991b1b' : '#166534',
              border: `1px solid ${message.type === 'error' ? '#fecaca' : '#bbf7d0'}`
            }}
          >
            {message.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Post New Opportunity */}
        <section className="emp-card">
          <h2 className="emp-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
            <PlusCircle size={19} color="#6366f1" />
            {isAr ? 'نشر فرصة عمل أو تدريب جديدة' : 'Post New Opportunity'}
          </h2>
          <p className="emp-card-sub">
            {listings.length === 0
              ? isAr
                ? 'أول إعلان لمدة 30 يوماً مجاني بالكامل (عرض تجريبي للشركات الجديدة).'
                : 'Your first 30-day listing is completely free (trial offer).'
              : isAr
              ? `الإعلانات الإضافية بتكلفة $${renewalPrice} لكل 30 يوماً (فاتورة تجريبية).`
              : `Additional listings are billed at $${renewalPrice} per 30 days (mock invoice).`}
          </p>

          <form onSubmit={handleCreateListing} className="emp-form">
            <div className="emp-form-row">
              <input
                className="emp-input"
                type="text"
                placeholder={isAr ? 'اسم الشركة' : 'Company Name'}
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                required
              />
              <input
                className="emp-input"
                type="text"
                placeholder={isAr ? 'المسمى الوظيفي (مثال: React Developer Intern)' : 'Position Title (e.g., React Developer Intern)'}
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
              <select
                className="emp-select"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="job">{isAr ? 'وظيفة (Job)' : 'Job'}</option>
                <option value="internship">{isAr ? 'تدريب (Internship)' : 'Internship'}</option>
              </select>
            </div>

            <input
              className="emp-input"
              type="text"
              placeholder={
                isAr
                  ? 'المهارات المطلوبة (مفصولة بفاصلة، مثال: React, Node.js, MySQL)'
                  : 'Required Skills (comma separated, e.g., React, Node.js, MySQL)'
              }
              value={formData.required_skills}
              onChange={(e) => setFormData({ ...formData, required_skills: e.target.value })}
              required
            />

            <textarea
              className="emp-textarea"
              rows={3}
              placeholder={isAr ? 'وصف الدور الوظيفي والمسؤوليات...' : 'Role description and responsibilities...'}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />

            <button type="submit" className="emp-btn-primary">
              <Sparkles size={16} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: '6px' }} />
              {isAr ? 'إرسال الإعلان للمراجعة' : 'Submit Listing'}
            </button>
          </form>
        </section>

        {/* My Listings & ROI Analytics */}
        <section className="emp-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <h2 className="emp-card-title" style={{ margin: 0 }}>
              {isAr ? 'إعلاناتي وتحليلات الأداء' : 'My Listings & ROI Analytics'}
            </h2>
            <button
              type="button"
              className="emp-btn-outline"
              onClick={fetchMyListings}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '12px' }}
            >
              <RefreshCw size={13} />
              {isAr ? 'تحديث الحالة' : 'Refresh Status'}
            </button>
          </div>

          {loading ? (
            <p className="emp-card-sub">{isAr ? 'جارٍ تحميل الإعلانات...' : 'Loading listings...'}</p>
          ) : listings.length === 0 ? (
            <p className="emp-card-sub">
              {isAr ? 'لا توجد إعلانات بعد. انشر أول فرصة لك أعلاه.' : 'No listings yet. Post your first opportunity above.'}
            </p>
          ) : (
            <div className="emp-listings-grid">
              {listings.map((item) => {
                const st = STATUS_META[item.status] || STATUS_META.pending;
                return (
                  <div key={item.id} className="emp-listing-item">
                    <div className="emp-listing-top">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h3 className="emp-listing-title" style={{ margin: 0 }}>
                            {item.title}{' '}
                            <small style={{ color: '#6366f1' }}>
                              ({item.type === 'internship' ? (isAr ? 'تدريب' : 'Internship') : (isAr ? 'وظيفة' : 'Job')})
                            </small>
                          </h3>
                          <span
                            style={{
                              padding: '3px 10px',
                              borderRadius: '999px',
                              fontSize: '11px',
                              fontWeight: 700,
                              background: st.bg,
                              color: st.color,
                              border: `1px solid ${st.border}`
                            }}
                          >
                            {isAr ? st.labelAr : st.labelEn}
                          </span>
                        </div>
                        <span className="emp-listing-meta" style={{ display: 'block', marginTop: '6px' }}>
                          {isAr ? 'الشركة:' : 'Company:'} <strong>{item.company_name}</strong> |{' '}
                          {item.is_free_trial
                            ? isAr
                              ? 'تجربة مجانية'
                              : 'Free Trial'
                            : `$${item.price_usd} (${item.payment_status})`}
                        </span>
                      </div>
                      <span className="emp-days-badge">
                        {item.days_remaining} {isAr ? 'يوم متبقٍ' : 'days left'}
                      </span>
                    </div>

                    <div className="emp-stats-row">
                      <span>
                        {isAr ? 'المشاهدات:' : 'Views:'} <strong>{item.views_count}</strong>
                      </span>
                      <span>
                        {isAr ? 'المتقدمون:' : 'Applicants:'} <strong>{item.applications_count}</strong>
                      </span>
                      <span>
                        {isAr ? 'متوسط التوافق:' : 'Avg Match Score:'} <strong>{item.avg_match_score}%</strong>
                      </span>
                    </div>

                    <div className="emp-actions-row">
                      <button
                        className="emp-btn-outline"
                        onClick={() => handleViewApplicants(item)}
                      >
                        {isAr
                          ? `القائمة الذكية (${item.applications_count})`
                          : `Smart Shortlist (${item.applications_count})`}
                      </button>

                      {item.status !== 'closed' && (
                        <>
                          <button
                            className="emp-btn-success"
                            onClick={() => handleRenew(item.id)}
                          >
                            {isAr
                              ? `تجديد +30 يوماً ($${renewalPrice})`
                              : `Renew +30 Days ($${renewalPrice})`}
                          </button>
                          <button
                            className="emp-btn-danger"
                            onClick={() => setClosingListingId(item.id)}
                          >
                            {isAr ? 'إغلاق وتقييم' : 'Close & Rate'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Smart Shortlist Modal / Section */}
        {selectedListing && (
          <section className="emp-card">
            <div className="emp-listing-top">
              <h3 className="emp-card-title" style={{ margin: 0 }}>
                {isAr
                  ? `القائمة الذكية للمرشحين — ${selectedListing.title}`
                  : `Smart Shortlist — ${selectedListing.title}`}
              </h3>
              <button className="emp-btn-outline" onClick={() => setSelectedListing(null)}>
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>

            {applicants.length === 0 ? (
              <p className="emp-card-sub" style={{ marginTop: '10px' }}>
                {isAr ? 'لا يوجد متقدمون على هذه الفرصة حتى الآن.' : 'No applicants yet.'}
              </p>
            ) : (
              <table className="emp-table">
                <thead>
                  <tr>
                    <th>{isAr ? 'الطالب' : 'Student'}</th>
                    <th>{isAr ? 'البريد الإلكتروني' : 'Email'}</th>
                    <th>{isAr ? 'نسبة التوافق' : 'Match Score'}</th>
                    <th>{isAr ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {applicants.map((app) => (
                    <tr key={app.application_id}>
                      <td>{app.name}</td>
                      <td>{app.email}</td>
                      <td>
                        <strong style={{ color: '#6366f1' }}>{app.match_score}%</strong>
                      </td>
                      <td>
                        <select
                          className="emp-select"
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.application_id, e.target.value)}
                        >
                          <option value="under_review">{isAr ? 'قيد المراجعة' : 'Under Review'}</option>
                          <option value="interview_invited">{isAr ? 'مدعو لمقابلة' : 'Interview Invited'}</option>
                          <option value="accepted">{isAr ? 'مقبول' : 'Accepted'}</option>
                          <option value="rejected">{isAr ? 'مرفوض' : 'Rejected'}</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {/* Close & Rate Box */}
        {closingListingId && (
          <div className="emp-rate-box" dir={isAr ? 'rtl' : 'ltr'}>
            <h3 className="emp-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Star size={18} color="#eab308" />
              {isAr ? 'إغلاق الإعلان وتقييم المنصة' : 'Close Listing & Rate Platform'}
            </h3>
            <form onSubmit={handleCloseAndRate} className="emp-form" style={{ maxWidth: '420px', marginTop: '12px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600 }}>
                {isAr ? 'التقييم (1–5):' : 'Rating (1–5):'}{' '}
                <input
                  className="emp-input"
                  type="number"
                  min="1"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  style={{ width: '70px', display: 'inline-block', marginInlineStart: '8px' }}
                />
              </label>
              <textarea
                className="emp-textarea"
                rows={2}
                placeholder={isAr ? 'ملاحظات اختيارية حول جودة المرشحين...' : 'Optional feedback on candidate quality...'}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
              <div className="emp-actions-row" style={{ marginTop: 0 }}>
                <button type="submit" className="emp-btn-danger">
                  <XCircle size={15} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: '5px' }} />
                  {isAr ? 'تأكيد الإغلاق' : 'Confirm Close'}
                </button>
                <button type="button" className="emp-btn-outline" onClick={() => setClosingListingId(null)}>
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerPortal;