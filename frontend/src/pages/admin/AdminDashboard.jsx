import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Activity,
  History,
  LogOut,
  Search,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Trash2,
  Send,
  RefreshCw,
  Filter,
  ArrowUpDown,
  Eye,
  X,
  ClipboardCheck,
  Award,
  Layers,
  Clock,
  Server,
  Database,
  Cpu,
  Info,
  UserCheck,
  Copy
} from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import {
  getAdminOverviewApi,
  publishAdminCatalogApi,
  deleteAdminCatalogApi
} from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './AdminDashboard.css';

const AUTHORIZED_ADMIN_EMAIL = 'mariamzmoussa2003@gmail.com';
const AUDIT_STORAGE_KEY = 'pathfinder_admin_audit_v2';

async function patchUserRoleDirect(userId, role) {
  const token = localStorage.getItem('pathfinder_token');
  const rawApiUrl =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
    'http://localhost:5000/api';
  const cleanBase = rawApiUrl.replace(/\/+$/, '');
  const apiBase = cleanBase.endsWith('/api') ? cleanBase : `${cleanBase}/api`;

  const res = await fetch(`${apiBase}/admin/users/${userId}/role`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ role })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Failed to update user role');
  }
  return data;
}

async function fetchAdminEmployerListingsDirect() {
  const token = localStorage.getItem('pathfinder_token');
  const rawApiUrl =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
    'http://localhost:5000/api';
  const cleanBase = rawApiUrl.replace(/\/+$/, '');
  const apiBase = cleanBase.endsWith('/api') ? cleanBase : `${cleanBase}/api`;

  const res = await fetch(`${apiBase}/employer/admin/listings`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch employer listings');
  }
  return data;
}

async function updateEmployerListingStatusDirect(listingId, status) {
  const token = localStorage.getItem('pathfinder_token');
  const rawApiUrl =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
    'http://localhost:5000/api';
  const cleanBase = rawApiUrl.replace(/\/+$/, '');
  const apiBase = cleanBase.endsWith('/api') ? cleanBase : `${cleanBase}/api`;

  const res = await fetch(`${apiBase}/employer/admin/listings/${listingId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ status })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Failed to update listing status');
  }
  return data;
}

function AdminDashboard({ onNavigate, onLogout }) {
  const { isAr } = useLanguage();

  const currentAdmin = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || null;
    } catch {
      return null;
    }
  }, []);

  const isAuthorizedMariam = useMemo(() => {
    if (!currentAdmin) return false;
    const email = (currentAdmin.email || '').trim().toLowerCase();
    return currentAdmin.role === 'admin' && email === AUTHORIZED_ADMIN_EMAIL;
  }, [currentAdmin]);

  useEffect(() => {
    if (!isAuthorizedMariam && onNavigate) {
      onNavigate('dashboard');
    }
  }, [isAuthorizedMariam, onNavigate]);

  const [overview, setOverview] = useState({
    users: [],
    catalog: [],
    metrics: {
      totalUsers: 0,
      totalAssessmentsTaken: 0,
      totalInterviewsTaken: 0,
      activeJobs: 0,
      activeCourses: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiHealth, setApiHealth] = useState({
    status: 'checking',
    latencyMs: null,
    lastChecked: null,
    failedCount: 0,
    recentErrors: []
  });

  const [activeTab, setActiveTab] = useState('command');
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [employerListings, setEmployerListings] = useState([]);
  const [employerRevenue, setEmployerRevenue] = useState(0);
  const [updatingListingId, setUpdatingListingId] = useState(null);

  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(auditLogs.slice(0, 50)));
    } catch {
      // Ignore storage quota errors
    }
  }, [auditLogs]);

  const showFeedback = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 4000);
  }, []);

  const recordAudit = useCallback(
    (actionType, summaryEn, summaryAr, targetItem, meta = '') => {
      const entry = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        adminName: currentAdmin?.fullName || currentAdmin?.name || 'Mariam',
        adminEmail: currentAdmin?.email || AUTHORIZED_ADMIN_EMAIL,
        actionType,
        summaryEn,
        summaryAr,
        targetItem,
        meta,
        timestamp: new Date().toISOString()
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    [currentAdmin]
  );

  const recordError = useCallback((endpoint, message) => {
    setApiHealth((prev) => ({
      ...prev,
      failedCount: prev.failedCount + 1,
      recentErrors: [
        {
          id: `err-${Date.now()}`,
          endpoint,
          message,
          timestamp: new Date().toLocaleTimeString()
        },
        ...prev.recentErrors.slice(0, 9)
      ]
    }));
  }, []);

  const loadEmployerListings = useCallback(async () => {
    if (!isAuthorizedMariam) return;
    try {
      const data = await fetchAdminEmployerListingsDirect();
      setEmployerListings(Array.isArray(data?.listings) ? data.listings : []);
      setEmployerRevenue(Number(data?.totalRevenue || 0));
    } catch (err) {
      recordError('GET /api/employer/admin/listings', err.message);
    }
  }, [isAuthorizedMariam, recordError]);

  const loadOverview = useCallback(
    async (isManual = false) => {
      if (!isAuthorizedMariam) return;
      if (isManual) setRefreshing(true);
      else setLoading(true);

      const t0 = performance.now();
      try {
        const data = await getAdminOverviewApi();
        const elapsed = Math.max(1, Math.round(performance.now() - t0));

        const usersList = Array.isArray(data?.users) ? data.users : [];
        const catalogList = Array.isArray(data?.catalog) ? data.catalog : [];

        setOverview({
          users: usersList,
          catalog: catalogList,
          metrics: {
            totalUsers: data?.metrics?.totalUsers ?? usersList.length,
            totalAssessmentsTaken: data?.metrics?.totalAssessmentsTaken ?? 0,
            totalInterviewsTaken: data?.metrics?.totalInterviewsTaken ?? 0,
            activeJobs: data?.metrics?.activeJobs ?? 0,
            activeCourses: data?.metrics?.activeCourses ?? 0
          }
        });

        setApiHealth((prev) => ({
          ...prev,
          status: 'healthy',
          latencyMs: elapsed,
          lastChecked: new Date().toLocaleTimeString()
        }));

        if (isManual) {
          showFeedback(
            'success',
            isAr
              ? `تمت مزامنة البيانات الحقيقية بنجاح (${usersList.length} مستخدم · ${elapsed}ms)`
              : `Live data synced (${usersList.length} users · ${elapsed}ms)`
          );
        }
      } catch (err) {
        const elapsed = Math.max(1, Math.round(performance.now() - t0));
        setApiHealth((prev) => ({
          ...prev,
          status: 'degraded',
          latencyMs: elapsed,
          lastChecked: new Date().toLocaleTimeString()
        }));
        recordError('GET /api/admin/overview', err.message || 'Connection error');
        showFeedback(
          'error',
          isAr
            ? `تعذر مزامنة البيانات: ${err.message}`
            : `Failed to sync admin data: ${err.message}`
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [isAuthorizedMariam, isAr, recordError, showFeedback]
  );

  useEffect(() => {
    if (isAuthorizedMariam) {
      loadOverview(false);
      loadEmployerListings();
    }
  }, [isAuthorizedMariam]);

  const handleEmployerListingDecision = async (listing, nextStatus) => {
    setUpdatingListingId(listing.id);
    try {
      await updateEmployerListingStatusDirect(listing.id, nextStatus);
      setEmployerListings((prev) =>
        prev.map((item) => (item.id === listing.id ? { ...item, status: nextStatus } : item))
      );
      recordAudit(
        'employer_listing',
        `${nextStatus === 'approved' ? 'Approved' : 'Rejected'} listing: ${listing.title}`,
        `${nextStatus === 'approved' ? 'تمت الموافقة على' : 'تم رفض'} إعلان: ${listing.title}`,
        listing.company_name
      );
      showFeedback(
        'success',
        isAr
          ? `تم تحديث حالة إعلان "${listing.title}" إلى ${nextStatus}`
          : `Listing "${listing.title}" marked as ${nextStatus}`
      );
    } catch (err) {
      recordError(`PUT /api/employer/admin/listings/${listing.id}/status`, err.message);
      showFeedback('error', err.message);
    } finally {
      setUpdatingListingId(null);
    }
  };

  const derivedAnalytics = useMemo(() => {
    const users = overview.users;
    const catalog = overview.catalog;
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    const newUsers = users.filter((u) => {
      if (!u.createdAt) return false;
      const diff = now - new Date(u.createdAt).getTime();
      return !Number.isNaN(diff) && diff <= sevenDaysMs;
    });

    const incompleteProfiles = users.filter(
      (u) => !u.fieldOfStudy || !u.fieldOfStudy.trim() || !u.goal || !u.goal.trim()
    );

    const adminUsers = users.filter((u) => u.role === 'admin');
    const studentUsers = users.filter((u) => u.role !== 'admin');

    const fieldCounts = {};
    studentUsers.forEach((u) => {
      const f = (u.fieldOfStudy || '').trim() || (isAr ? 'غير محدد' : 'Unspecified');
      fieldCounts[f] = (fieldCounts[f] || 0) + 1;
    });
    const topFields = Object.entries(fieldCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const jobs = catalog.filter((c) => c.item_type === 'job');
    const learningItems = catalog.filter((c) => c.item_type !== 'job');

    const jobSignatures = new Map();
    const duplicateJobIds = new Set();
    jobs.forEach((j) => {
      const sig = `${(j.title || '').trim().toLowerCase()}::${(j.subtitle || '').trim().toLowerCase()}`;
      if (jobSignatures.has(sig)) {
        duplicateJobIds.add(j.id);
        duplicateJobIds.add(jobSignatures.get(sig));
      } else {
        jobSignatures.set(sig, j.id);
      }
    });

    const incompleteJobIds = new Set(
      jobs
        .filter((j) => !j.subtitle?.trim() || !j.domain_tag?.trim() || !j.meta_info?.trim())
        .map((j) => j.id)
    );

    const domainCounts = {};
    catalog.forEach((c) => {
      const d = (c.domain_tag || 'General').trim();
      domainCounts[d] = (domainCounts[d] || 0) + 1;
    });
    const topDomains = Object.entries(domainCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const insights = [];

    if (users.length > 0) {
      const regPct = Math.round((newUsers.length / users.length) * 100);
      if (newUsers.length > 0) {
        insights.push({
          id: 'ins-growth',
          tone: 'positive',
          titleEn: `${newUsers.length} new user(s) registered in the last 7 days (${regPct}% of total)`,
          titleAr: `انضم ${newUsers.length} مستخدم(ين) جدد خلال آخر 7 أيام (${regPct}% من الإجمالي)`,
          detailEn: 'Platform acquisition is active based on live user creation timestamps.',
          detailAr: 'نمو التسجيلات نشط بناءً على تواريخ إنشاء الحسابات الفعلية في قاعدة البيانات.'
        });
      } else {
        insights.push({
          id: 'ins-growth-flat',
          tone: 'neutral',
          titleEn: '0 new registrations recorded in the past 7 days',
          titleAr: 'لم تُسجّل حسابات جديدة خلال آخر 7 أيام',
          detailEn: 'Consider sending a platform announcement or publishing new career opportunities.',
          detailAr: 'يُنصح بنشر فرص وظيفية أو إعلان عام لتحفيز انضمام مستخدمين جدد.'
        });
      }

      if (incompleteProfiles.length > 0) {
        const incPct = Math.round((incompleteProfiles.length / users.length) * 100);
        insights.push({
          id: 'ins-incomplete',
          tone: 'warning',
          titleEn: `${incompleteProfiles.length} user(s) (${incPct}%) have incomplete profiles`,
          titleAr: `${incompleteProfiles.length} مستخدم(ين) (${incPct}%) لديهم ملفات شخصية غير مكتملة`,
          detailEn: 'Missing Field of Study or Career Goal reduces job & course matching precision.',
          detailAr: 'نقص التخصص الأكاديمي أو الهدف المهني يقلل من دقة مطابقة الوظائف والكورسات لهم.'
        });
      }

      const avgAssessmentsPerUser = (
        overview.metrics.totalAssessmentsTaken / Math.max(studentUsers.length, 1)
      ).toFixed(1);
      insights.push({
        id: 'ins-assess',
        tone: overview.metrics.totalAssessmentsTaken > 0 ? 'info' : 'warning',
        titleEn: `${overview.metrics.totalAssessmentsTaken} completed assessments (${avgAssessmentsPerUser} avg per student)`,
        titleAr: `${overview.metrics.totalAssessmentsTaken} تقييم مكتمل (بمعدل ${avgAssessmentsPerUser} لكل طالب)`,
        detailEn: `${overview.metrics.totalInterviewsTaken} AI interview sessions completed across the platform.`,
        detailAr: `تم إجراء ${overview.metrics.totalInterviewsTaken} جلسة مقابلة ذكية على المنصة.`
      });

      if (topFields.length > 0 && jobs.length > 0) {
        const topStudentField = topFields[0][0];
        const matchingJobs = jobs.filter(
          (j) =>
            (j.domain_tag || '').toLowerCase().includes(topStudentField.toLowerCase()) ||
            topStudentField.toLowerCase().includes((j.domain_tag || '').toLowerCase())
        );
        if (matchingJobs.length === 0) {
          insights.push({
            id: 'ins-gap',
            tone: 'warning',
            titleEn: `Supply gap detected for "${topStudentField}" (${topFields[0][1]} students)`,
            titleAr: `فجوة فرص لتخصص "${topStudentField}" (${topFields[0][1]} طلاب)`,
            detailEn: 'Top student major currently has 0 directly tagged job opportunities in the catalog.',
            detailAr: 'التخصص الأكثر شيوعاً بين الطلاب لا يملك حالياً أي وظيفة مرتبطة به مباشرة في الكتالوج.'
          });
        }
      }
    }

    return {
      newUsers,
      incompleteProfiles,
      adminUsers,
      studentUsers,
      topFields,
      jobs,
      learningItems,
      duplicateJobIds,
      incompleteJobIds,
      topDomains,
      insights
    };
  }, [overview, isAr]);

  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all');
  const [userSort, setUserSort] = useState('newest');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [inspectUser, setInspectUser] = useState(null);
  const [updatingRoleId, setUpdatingRoleId] = useState(null);

  const filteredUsers = useMemo(() => {
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    return overview.users
      .filter((u) => {
        const q = userSearch.trim().toLowerCase();
        const matchesQuery =
          !q ||
          (u.fullName || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          (u.fieldOfStudy || '').toLowerCase().includes(q) ||
          (u.goal || '').toLowerCase().includes(q);

        if (!matchesQuery) return false;

        if (userFilter === 'new') {
          return u.createdAt && now - new Date(u.createdAt).getTime() <= sevenDaysMs;
        }
        if (userFilter === 'incomplete') {
          return !u.fieldOfStudy?.trim() || !u.goal?.trim();
        }
        if (userFilter === 'students') {
          return u.role !== 'admin';
        }
        if (userFilter === 'admins') {
          return u.role === 'admin';
        }
        return true;
      })
      .sort((a, b) => {
        if (userSort === 'name') {
          return (a.fullName || '').localeCompare(b.fullName || '');
        }
        const tA = new Date(a.createdAt || 0).getTime();
        const tB = new Date(b.createdAt || 0).getTime();
        return userSort === 'oldest' ? tA - tB : tB - tA;
      });
  }, [overview.users, userSearch, userFilter, userSort]);

  const handleToggleSelectUser = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRoleChange = async (user, nextRole) => {
    if (user.role === nextRole) return;
    if ((user.email || '').trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL) {
      showFeedback(
        'error',
        isAr
          ? 'لا يمكن تغيير صلاحية حساب المديرة الرئيسي.'
          : 'Primary admin account role cannot be modified.'
      );
      return;
    }
    setUpdatingRoleId(user.id);
    try {
      await patchUserRoleDirect(user.id, nextRole);
      setOverview((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
      }));
      recordAudit(
        'role',
        `Updated role for ${user.fullName} to ${nextRole}`,
        `تم تحديث صلاحية ${user.fullName} إلى ${nextRole}`,
        user.email
      );
      showFeedback(
        'success',
        isAr
          ? `تم تحديث صلاحية ${user.fullName} بنجاح`
          : `Updated ${user.fullName}'s role to ${nextRole}`
      );
    } catch (err) {
      recordError(`PATCH /api/admin/users/${user.id}/role`, err.message);
      showFeedback('error', err.message);
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const [notifForm, setNotifForm] = useState({
    audienceMode: 'all',
    targetDomain: 'General',
    category: 'announcement',
    priority: 'Normal',
    title: '',
    subtitle: ''
  });
  const [sendingNotif, setSendingNotif] = useState(false);

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!notifForm.title.trim()) {
      showFeedback('error', isAr ? 'يرجى إدخال عنوان الإشعار' : 'Please enter a notification title');
      return;
    }

    const effectiveDomain =
      notifForm.audienceMode === 'all'
        ? 'General'
        : notifForm.targetDomain.trim() || 'General';

    setSendingNotif(true);
    try {
      const res = await publishAdminCatalogApi({
        item_type: notifForm.category,
        title: notifForm.title.trim(),
        subtitle: notifForm.subtitle.trim(),
        domain_tag: effectiveDomain,
        meta_info: `Priority: ${notifForm.priority}`
      });

      const count = res?.notifiedUsersCount ?? 0;
      recordAudit(
        'notification',
        `Sent "${notifForm.title.trim()}" (${effectiveDomain})`,
        `إرسال إشعار "${notifForm.title.trim()}" (${effectiveDomain})`,
        `${count} user(s) notified`,
        notifForm.priority
      );

      showFeedback(
        'success',
        isAr
          ? `تم النشر وإرسال الإشعار إلى ${count} مستخدم(ين) بنجاح!`
          : `Published and notified ${count} matching user(s)!`
      );

      setNotifForm((prev) => ({ ...prev, title: '', subtitle: '' }));
      await loadOverview(false);
    } catch (err) {
      recordError('POST /api/admin/catalog (notification)', err.message);
      showFeedback('error', err.message);
    } finally {
      setSendingNotif(false);
    }
  };

  const [contentForm, setContentForm] = useState({
    item_type: 'course',
    title: '',
    subtitle: '',
    domain_tag: '',
    meta_info: ''
  });
  const [publishingContent, setPublishingContent] = useState(false);

  const handlePublishContent = async (e) => {
    e.preventDefault();
    if (!contentForm.title.trim()) {
      showFeedback('error', isAr ? 'يرجى إدخال عنوان المحتوى' : 'Please enter content title');
      return;
    }

    setPublishingContent(true);
    try {
      const res = await publishAdminCatalogApi({
        item_type: contentForm.item_type,
        title: contentForm.title.trim(),
        subtitle: contentForm.subtitle.trim(),
        domain_tag: contentForm.domain_tag.trim() || 'General',
        meta_info: contentForm.meta_info.trim()
      });

      recordAudit(
        'content',
        `Published ${contentForm.item_type}: ${contentForm.title.trim()}`,
        `نشر ${contentForm.item_type}: ${contentForm.title.trim()}`,
        contentForm.domain_tag.trim() || 'General',
        `${res?.notifiedUsersCount ?? 0} notified`
      );

      showFeedback(
        'success',
        res?.message || (isAr ? 'تم نشر المحتوى بنجاح' : 'Content published successfully')
      );

      setContentForm({
        item_type: contentForm.item_type,
        title: '',
        subtitle: '',
        domain_tag: '',
        meta_info: ''
      });
      await loadOverview(false);
    } catch (err) {
      recordError('POST /api/admin/catalog (content)', err.message);
      showFeedback('error', err.message);
    } finally {
      setPublishingContent(false);
    }
  };

  const [jobForm, setJobForm] = useState({
    title: '',
    subtitle: '',
    domain_tag: '',
    meta_info: 'Remote · Full-Time'
  });
  const [jobSearch, setJobSearch] = useState('');
  const [publishingJob, setPublishingJob] = useState(false);

  const handlePublishJob = async (e) => {
    e.preventDefault();
    if (!jobForm.title.trim() || !jobForm.subtitle.trim()) {
      showFeedback(
        'error',
        isAr ? 'يرجى إدخال المسمى الوظيفي واسم الشركة' : 'Job title and company name are required'
      );
      return;
    }

    setPublishingJob(true);
    try {
      const res = await publishAdminCatalogApi({
        item_type: 'job',
        title: jobForm.title.trim(),
        subtitle: jobForm.subtitle.trim(),
        domain_tag: jobForm.domain_tag.trim() || 'General',
        meta_info: jobForm.meta_info.trim()
      });

      recordAudit(
        'job',
        `Published job: ${jobForm.title.trim()} at ${jobForm.subtitle.trim()}`,
        `نشر وظيفة: ${jobForm.title.trim()} لدى ${jobForm.subtitle.trim()}`,
        jobForm.domain_tag.trim() || 'General',
        `${res?.notifiedUsersCount ?? 0} notified`
      );

      showFeedback(
        'success',
        res?.message || (isAr ? 'تم نشر الفرصة الوظيفية بنجاح' : 'Job opportunity published')
      );

      setJobForm({
        title: '',
        subtitle: '',
        domain_tag: '',
        meta_info: 'Remote · Full-Time'
      });
      await loadOverview(false);
    } catch (err) {
      recordError('POST /api/admin/catalog (job)', err.message);
      showFeedback('error', err.message);
    } finally {
      setPublishingJob(false);
    }
  };

  const executeDeleteCatalogItem = async () => {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);

    try {
      await deleteAdminCatalogApi(target.id);
      setOverview((prev) => ({
        ...prev,
        catalog: prev.catalog.filter((item) => item.id !== target.id)
      }));
      recordAudit(
        'delete',
        `Deleted ${target.item_type}: ${target.title}`,
        `حذف ${target.item_type}: ${target.title}`,
        `ID #${target.id}`
      );
      showFeedback(
        'success',
        isAr ? 'تم حذف العنصر من قاعدة البيانات' : 'Item deleted from database'
      );
    } catch (err) {
      recordError(`DELETE /api/admin/catalog/${target.id}`, err.message);
      showFeedback('error', err.message);
    }
  };

  if (!isAuthorizedMariam) {
    return null;
  }

  const navItems = [
    { id: 'command', label: isAr ? 'مركز قيادة AI' : 'AI Command Center', icon: LayoutDashboard },
    { id: 'users', label: isAr ? 'ذكاء المستخدمين' : 'User Intelligence', icon: Users },
    { id: 'notifications', label: isAr ? 'مركز الإشعارات' : 'Notification Center', icon: Bell },
    { id: 'content', label: isAr ? 'المحتوى والتقييمات' : 'Content & Assessments', icon: BookOpen },
    { id: 'jobs', label: isAr ? 'الفرص الوظيفية' : 'Career Opportunities', icon: Briefcase },
    { id: 'employers', label: isAr ? 'إعلانات الشركات' : 'Employer Listings', icon: Building2 },
    { id: 'health', label: isAr ? 'مراقبة النظام' : 'Platform Health', icon: Activity },
    { id: 'audit', label: isAr ? 'سجل النشاطات' : 'Activity & Audit Log', icon: History }
  ];

  const formatDate = (iso) => {
    if (!iso) return isAr ? 'غير متوفر' : 'N/A';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="pf-admin-shell" dir={isAr ? 'rtl' : 'ltr'}>
      {toast && (
        <div className={`pf-admin-toast ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {confirmDelete && (
        <div className="pf-modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="pf-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pf-modal-head">
              <h3>{isAr ? 'تأكيد الحذف النهائي' : 'Confirm Permanent Deletion'}</h3>
              <button type="button" onClick={() => setConfirmDelete(null)}>
                <X size={18} />
              </button>
            </div>
            <p className="pf-modal-desc">
              {isAr
                ? `هل أنت متأكد من حذف "${confirmDelete.title}" من قاعدة البيانات؟ لا يمكن التراجع عن هذا الإجراء.`
                : `Are you sure you want to delete "${confirmDelete.title}" from platform_catalog? This cannot be undone.`}
            </p>
            <div className="pf-modal-actions">
              <button
                type="button"
                className="pf-btn-ghost"
                onClick={() => setConfirmDelete(null)}
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                className="pf-btn-danger"
                onClick={executeDeleteCatalogItem}
              >
                <Trash2 size={15} /> {isAr ? 'نعم، احذف' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {inspectUser && (
        <div className="pf-modal-overlay" onClick={() => setInspectUser(null)}>
          <div className="pf-modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div className="pf-modal-head">
              <div className="pf-user-modal-title">
                <div className="pf-avatar-lg">
                  {(inspectUser.fullName || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3>{inspectUser.fullName}</h3>
                  <span>{inspectUser.email}</span>
                </div>
              </div>
              <button type="button" onClick={() => setInspectUser(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="pf-user-detail-grid">
              <div className="pf-detail-box">
                <label>{isAr ? 'الصلاحية' : 'Role'}</label>
                <strong>{inspectUser.role}</strong>
              </div>
              <div className="pf-detail-box">
                <label>{isAr ? 'تاريخ الانضمام' : 'Joined Date'}</label>
                <strong>{formatDate(inspectUser.createdAt)}</strong>
              </div>
              <div className="pf-detail-box">
                <label>{isAr ? 'التخصص الأكاديمي' : 'Field of Study'}</label>
                <strong>
                  {inspectUser.fieldOfStudy?.trim() || (isAr ? 'غير مكتمل' : 'Not provided')}
                </strong>
              </div>
              <div className="pf-detail-box">
                <label>{isAr ? 'الهدف المهني' : 'Career Goal'}</label>
                <strong>
                  {inspectUser.goal?.trim() || (isAr ? 'غير مكتمل' : 'Not provided')}
                </strong>
              </div>
            </div>

            <div className="pf-api-notice">
              <Info size={16} />
              <span>
                {isAr
                  ? 'ملاحظة: نتائج الاختبارات التفصيلية وسجل نشاط المستخدم الفردي غير مكشوفة في GET /api/admin/overview الحالي.'
                  : 'Note: Per-user assessment scores and individual activity logs are not exposed by the current GET /api/admin/overview endpoint.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className="pf-admin-sidebar">
        <div className="pf-sidebar-top">
          <div className="pf-brand-box" onClick={() => setActiveTab('command')}>
            <img src={logoImg} alt="PATHFINDER AI" />
            <div>
              <strong>PATHFINDER AI</strong>
              <span>{isAr ? 'مركز القيادة الذكي' : 'AI Control Center'}</span>
            </div>
          </div>

          <nav className="pf-nav-menu">
            {navItems.map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`pf-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <IconComp size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pf-sidebar-bottom">
          <div className="pf-health-mini">
            <span className={`pf-status-dot ${apiHealth.status}`} />
            <div>
              <strong>
                {apiHealth.status === 'healthy'
                  ? isAr
                    ? 'النظام متصل'
                    : 'Backend Online'
                  : isAr
                  ? 'تحقق من الاتصال'
                  : 'Check API'}
              </strong>
              <small>
                {apiHealth.latencyMs !== null ? `${apiHealth.latencyMs} ms` : '...'}
              </small>
            </div>
          </div>

          {onLogout && (
            <button
              type="button"
              className="pf-exit-btn"
              onClick={onLogout}
            >
              <LogOut size={17} />
              <span>{isAr ? 'تسجيل الخروج' : 'Sign Out'}</span>
            </button>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="pf-admin-main">
        {/* TOPBAR */}
        <header className="pf-topbar">
          <div>
            <h1>
              {navItems.find((n) => n.id === activeTab)?.label ||
                (isAr ? 'مركز قيادة AI' : 'AI Command Center')}
            </h1>
            <p>
              {isAr
                ? 'إدارة ذكية مبنية على بيانات المنصة الحقيقية في الوقت الفعلي'
                : 'Real-time platform intelligence powered by live backend analytics'}
            </p>
          </div>

          <div className="pf-topbar-actions">
            <button
              type="button"
              className="pf-refresh-btn"
              onClick={() => {
                loadOverview(true);
                loadEmployerListings();
              }}
              disabled={refreshing}
            >
              <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
              <span>
                {refreshing
                  ? isAr
                    ? 'جاري المزامنة...'
                    : 'Syncing...'
                  : isAr
                  ? 'مزامنة البيانات'
                  : 'Sync Data'}
              </span>
            </button>

            <div className="pf-admin-badge">
              <ShieldCheck size={16} />
              <span>{currentAdmin?.fullName || 'Mariam'}</span>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="pf-loading-state">
            <RefreshCw size={28} className="spin" />
            <p>
              {isAr
                ? 'جاري تحميل البيانات الحقيقية من الخادم...'
                : 'Loading live platform telemetry from backend...'}
            </p>
          </div>
        ) : (
          <>
            {/* 1. AI COMMAND CENTER */}
            {activeTab === 'command' && (
              <div className="pf-section-stack">
                <div className="pf-kpi-grid">
                  <div className="pf-kpi-card" onClick={() => setActiveTab('users')}>
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'إجمالي المستخدمين' : 'Total Users'}</span>
                      <Users size={19} className="c-purple" />
                    </div>
                    <strong>{overview.metrics.totalUsers}</strong>
                    <small>
                      {isAr
                        ? `${derivedAnalytics.studentUsers.length} طالب · ${derivedAnalytics.adminUsers.length} مشرف`
                        : `${derivedAnalytics.studentUsers.length} students · ${derivedAnalytics.adminUsers.length} admins`}
                    </small>
                  </div>

                  <div className="pf-kpi-card" onClick={() => setActiveTab('users')}>
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'التسجيلات الجديدة (7 أيام)' : 'New Registrations (7d)'}</span>
                      <UserCheck size={19} className="c-cyan" />
                    </div>
                    <strong>{derivedAnalytics.newUsers.length}</strong>
                    <small>
                      {isAr
                        ? `${derivedAnalytics.incompleteProfiles.length} ملف غير مكتمل`
                        : `${derivedAnalytics.incompleteProfiles.length} incomplete profiles`}
                    </small>
                  </div>

                  <div className="pf-kpi-card" onClick={() => setActiveTab('content')}>
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'التقييمات المكتملة' : 'Completed Assessments'}</span>
                      <ClipboardCheck size={19} className="c-emerald" />
                    </div>
                    <strong>{overview.metrics.totalAssessmentsTaken}</strong>
                    <small>
                      {isAr
                        ? 'التقييمات المعلقة: غير مدعومة في API'
                        : 'Pending: not exposed by API'}
                    </small>
                  </div>

                  <div className="pf-kpi-card" onClick={() => setActiveTab('content')}>
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'مقابلات AI الذكية' : 'AI Interviews Taken'}</span>
                      <Award size={19} className="c-amber" />
                    </div>
                    <strong>{overview.metrics.totalInterviewsTaken}</strong>
                    <small>
                      {isAr
                        ? `${derivedAnalytics.learningItems.length} عنصر تعليمي نشط`
                        : `${derivedAnalytics.learningItems.length} catalog learning items`}
                    </small>
                  </div>

                  <div className="pf-kpi-card" onClick={() => setActiveTab('jobs')}>
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'الفرص الوظيفية المتاحة' : 'Available Job Opportunities'}</span>
                      <Briefcase size={19} className="c-indigo" />
                    </div>
                    <strong>{overview.metrics.activeJobs}</strong>
                    <small>
                      {isAr
                        ? `${derivedAnalytics.topDomains.length} مجالات مطلوبة`
                        : `Across ${derivedAnalytics.topDomains.length} domains`}
                    </small>
                  </div>
                </div>

                <div className="pf-two-col-grid">
                  <section className="pf-panel">
                    <div className="pf-panel-head">
                      <div className="pf-title-with-icon">
                        <Sparkles size={18} className="c-purple" />
                        <h2>
                          {isAr ? 'رؤى AI التنفيذية (بيانات حقيقية)' : 'AI Executive Insights (Live Data)'}
                        </h2>
                      </div>
                    </div>

                    {derivedAnalytics.insights.length === 0 ? (
                      <div className="pf-empty-box">
                        {isAr
                          ? 'لا توجد بيانات كافية لتوليد رؤى بعد.'
                          : 'No user data available yet to compute insights.'}
                      </div>
                    ) : (
                      <div className="pf-insights-list">
                        {derivedAnalytics.insights.map((ins) => (
                          <div key={ins.id} className={`pf-insight-item tone-${ins.tone}`}>
                            <div className="pf-insight-badge">
                              {ins.tone === 'warning' ? (
                                <AlertTriangle size={16} />
                              ) : ins.tone === 'positive' ? (
                                <TrendingUp size={16} />
                              ) : (
                                <Sparkles size={16} />
                              )}
                            </div>
                            <div>
                              <h4>{isAr ? ins.titleAr : ins.titleEn}</h4>
                              <p>{isAr ? ins.detailAr : ins.detailEn}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="pf-panel">
                    <div className="pf-panel-head">
                      <div className="pf-title-with-icon">
                        <Layers size={18} className="c-cyan" />
                        <h2>{isAr ? 'توزيع تخصصات الطلاب المسجلين' : 'Student Field Distribution'}</h2>
                      </div>
                    </div>

                    {derivedAnalytics.topFields.length === 0 ? (
                      <div className="pf-empty-box">
                        {isAr ? 'لا يوجد طلاب مسجلون حالياً.' : 'No student records found.'}
                      </div>
                    ) : (
                      <div className="pf-bars-list">
                        {derivedAnalytics.topFields.map(([field, count]) => {
                          const pct = Math.round(
                            (count / Math.max(derivedAnalytics.studentUsers.length, 1)) * 100
                          );
                          return (
                            <div key={field} className="pf-bar-row">
                              <div className="pf-bar-meta">
                                <span>{field}</span>
                                <strong>
                                  {count} ({pct}%)
                                </strong>
                              </div>
                              <div className="pf-bar-track">
                                <div className="pf-bar-fill" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </div>
              </div>
            )}

            {/* 2. SMART USER INTELLIGENCE */}
            {activeTab === 'users' && (
              <div className="pf-section-stack">
                <section className="pf-panel">
                  <div className="pf-panel-head wrap">
                    <div className="pf-title-with-icon">
                      <Users size={19} className="c-purple" />
                      <h2>
                        {isAr
                          ? `ذكاء المستخدمين (${filteredUsers.length} من ${overview.users.length})`
                          : `Smart User Intelligence (${filteredUsers.length} of ${overview.users.length})`}
                      </h2>
                    </div>

                    <div className="pf-controls-row">
                      <div className="pf-search-box">
                        <Search size={15} />
                        <input
                          type="text"
                          placeholder={
                            isAr
                              ? 'بحث بالاسم، البريد، التخصص، أو الهدف...'
                              : 'Search name, email, field, or goal...'
                          }
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                        />
                      </div>

                      <div className="pf-select-wrap">
                        <Filter size={14} />
                        <select value={userFilter} onChange={(e) => setUserFilter(e.target.value)}>
                          <option value="all">{isAr ? 'جميع المستخدمين' : 'All Users'}</option>
                          <option value="new">{isAr ? 'المستخدمون الجدد (7 أيام)' : 'New Users (7d)'}</option>
                          <option value="incomplete">{isAr ? 'ملفات غير مكتملة' : 'Incomplete Profiles'}</option>
                          <option value="students">{isAr ? 'الطلاب فقط' : 'Students Only'}</option>
                          <option value="admins">{isAr ? 'المشرفون فقط' : 'Admins Only'}</option>
                        </select>
                      </div>

                      <div className="pf-select-wrap">
                        <ArrowUpDown size={14} />
                        <select value={userSort} onChange={(e) => setUserSort(e.target.value)}>
                          <option value="newest">{isAr ? 'الأحدث تسجيلاً' : 'Newest First'}</option>
                          <option value="oldest">{isAr ? 'الأقدم تسجيلاً' : 'Oldest First'}</option>
                          <option value="name">{isAr ? 'الاسم (أ-ي)' : 'Name (A-Z)'}</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {selectedUserIds.length > 0 && (
                    <div className="pf-selection-bar">
                      <span>
                        {isAr
                          ? `تم تحديد ${selectedUserIds.length} مستخدم(ين)`
                          : `${selectedUserIds.length} user(s) selected`}
                      </span>
                      <div className="pf-selection-actions">
                        <button
                          type="button"
                          className="pf-btn-primary-sm"
                          onClick={() => {
                            const selectedUsers = overview.users.filter((u) =>
                              selectedUserIds.includes(u.id)
                            );
                            const commonField =
                              selectedUsers.find((u) => u.fieldOfStudy?.trim())?.fieldOfStudy ||
                              'General';
                            setNotifForm((prev) => ({
                              ...prev,
                              audienceMode: commonField === 'General' ? 'all' : 'domain',
                              targetDomain: commonField
                            }));
                            setActiveTab('notifications');
                          }}
                        >
                          <Bell size={14} />
                          <span>
                            {isAr ? 'استهداف مجالهم في مركز الإشعارات' : 'Notify Matching Group'}
                          </span>
                        </button>
                        <button
                          type="button"
                          className="pf-btn-ghost-sm"
                          onClick={() => setSelectedUserIds([])}
                        >
                          {isAr ? 'إلغاء التحديد' : 'Clear'}
                        </button>
                      </div>
                    </div>
                  )}

                  {filteredUsers.length === 0 ? (
                    <div className="pf-empty-box">
                      {isAr ? 'لا يوجد مستخدمون يطابقون معايير البحث.' : 'No users match your current filter.'}
                    </div>
                  ) : (
                    <div className="pf-table-wrap">
                      <table className="pf-table">
                        <thead>
                          <tr>
                            <th style={{ width: 36 }}>
                              <input
                                type="checkbox"
                                checked={
                                  filteredUsers.length > 0 &&
                                  filteredUsers.every((u) => selectedUserIds.includes(u.id))
                                }
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedUserIds(filteredUsers.map((u) => u.id));
                                  } else {
                                    setSelectedUserIds([]);
                                  }
                                }}
                              />
                            </th>
                            <th>{isAr ? 'المستخدم' : 'User'}</th>
                            <th>{isAr ? 'التخصص والهدف' : 'Field & Career Goal'}</th>
                            <th>{isAr ? 'اكتمال الملف' : 'Profile Status'}</th>
                            <th>{isAr ? 'تاريخ الانضمام' : 'Joined'}</th>
                            <th>{isAr ? 'الصلاحية' : 'Role'}</th>
                            <th>{isAr ? 'معاينة' : 'Inspect'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.map((u) => {
                            const isComplete = Boolean(u.fieldOfStudy?.trim() && u.goal?.trim());
                            const isPrimaryAdminRow =
                              (u.email || '').trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL;
                            return (
                              <tr key={u.id}>
                                <td>
                                  <input
                                    type="checkbox"
                                    checked={selectedUserIds.includes(u.id)}
                                    onChange={() => handleToggleSelectUser(u.id)}
                                  />
                                </td>
                                <td>
                                  <div className="pf-user-cell">
                                    <strong>{u.fullName}</strong>
                                    <small>{u.email}</small>
                                  </div>
                                </td>
                                <td>
                                  <div className="pf-user-cell">
                                    <span>{u.fieldOfStudy || '—'}</span>
                                    <small>{u.goal || '—'}</small>
                                  </div>
                                </td>
                                <td>
                                  <span className={`pf-pill ${isComplete ? 'ok' : 'warn'}`}>
                                    {isComplete
                                      ? isAr
                                        ? 'مكتمل'
                                        : 'Complete'
                                      : isAr
                                      ? 'ناقص'
                                      : 'Incomplete'}
                                  </span>
                                </td>
                                <td>{formatDate(u.createdAt)}</td>
                                <td>
                                  <select
                                    className="pf-role-select"
                                    value={u.role || 'student'}
                                    disabled={updatingRoleId === u.id || isPrimaryAdminRow}
                                    onChange={(e) => handleRoleChange(u, e.target.value)}
                                  >
                                    <option value="student">student</option>
                                    <option value="admin">admin</option>
                                  </select>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="pf-icon-btn"
                                    title={isAr ? 'عرض التفاصيل' : 'Inspect User'}
                                    onClick={() => setInspectUser(u)}
                                  >
                                    <Eye size={16} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 3. INTELLIGENT NOTIFICATION CENTER */}
            {activeTab === 'notifications' && (
              <div className="pf-two-col-grid">
                <section className="pf-panel">
                  <div className="pf-panel-head">
                    <div className="pf-title-with-icon">
                      <Send size={18} className="c-purple" />
                      <h2>{isAr ? 'إرسال إشعار لحسابات المستخدمين' : 'Broadcast / Targeted Notification'}</h2>
                    </div>
                  </div>

                  <form className="pf-form-stack" onSubmit={handleSendNotification}>
                    <div className="pf-form-row">
                      <div className="pf-field">
                        <label>{isAr ? 'الجمهور المستهدف' : 'Target Audience'}</label>
                        <select
                          value={notifForm.audienceMode}
                          onChange={(e) =>
                            setNotifForm({ ...notifForm, audienceMode: e.target.value })
                          }
                        >
                          <option value="all">
                            {isAr
                              ? `جميع الطلاب (${derivedAnalytics.studentUsers.length})`
                              : `All Students (${derivedAnalytics.studentUsers.length})`}
                          </option>
                          <option value="domain">
                            {isAr ? 'مجموعة حسب التخصص أو المهارة' : 'Group by Domain / Skill Tag'}
                          </option>
                        </select>
                      </div>

                      {notifForm.audienceMode === 'domain' && (
                        <div className="pf-field">
                          <label>{isAr ? 'التخصص / المهارة المستهدفة' : 'Target Domain / Skill'}</label>
                          <input
                            type="text"
                            placeholder="e.g., Computer Science, Python, Cybersecurity"
                            value={notifForm.targetDomain}
                            onChange={(e) =>
                              setNotifForm({ ...notifForm, targetDomain: e.target.value })
                            }
                          />
                        </div>
                      )}
                    </div>

                    <div className="pf-form-row">
                      <div className="pf-field">
                        <label>{isAr ? 'تصنيف الإشعار' : 'Notification Category'}</label>
                        <select
                          value={notifForm.category}
                          onChange={(e) =>
                            setNotifForm({ ...notifForm, category: e.target.value })
                          }
                        >
                          <option value="announcement">
                            {isAr ? 'إعلان عام (General Announcement)' : 'General Announcement'}
                          </option>
                          <option value="assessment">
                            {isAr ? 'تذكير بالتقييمات (Assessment Reminder)' : 'Assessment Reminder'}
                          </option>
                          <option value="course">
                            {isAr ? 'تذكير بالتعلم (Learning Reminder)' : 'Learning Reminder'}
                          </option>
                          <option value="job">
                            {isAr ? 'فرصة وظيفية جديدة (New Job Opportunity)' : 'New Job Opportunity'}
                          </option>
                        </select>
                      </div>

                      <div className="pf-field">
                        <label>{isAr ? 'الأولوية' : 'Priority'}</label>
                        <select
                          value={notifForm.priority}
                          onChange={(e) =>
                            setNotifForm({ ...notifForm, priority: e.target.value })
                          }
                        >
                          <option value="Normal">{isAr ? 'عادية (Normal)' : 'Normal'}</option>
                          <option value="High">{isAr ? 'عالية (High)' : 'High'}</option>
                          <option value="Urgent">{isAr ? 'عاجلة (Urgent)' : 'Urgent'}</option>
                        </select>
                      </div>
                    </div>

                    <div className="pf-field">
                      <label>{isAr ? 'عنوان الإشعار' : 'Notification Title'}</label>
                      <input
                        type="text"
                        required
                        placeholder={
                          isAr
                            ? 'مثال: تقييم مهارات جديد متاح الآن في ملفك!'
                            : 'e.g., New AI Skill Assessment Available Now!'
                        }
                        value={notifForm.title}
                        onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                      />
                    </div>

                    <div className="pf-field">
                      <label>{isAr ? 'تفاصيل الرسالة / الجهة' : 'Message Context / Subtitle'}</label>
                      <input
                        type="text"
                        placeholder={
                          isAr
                            ? 'مثال: أكمل التقييم لرفع جاهزيتك للتوظيف'
                            : 'e.g., Complete your diagnostic to boost your career match'
                        }
                        value={notifForm.subtitle}
                        onChange={(e) => setNotifForm({ ...notifForm, subtitle: e.target.value })}
                      />
                    </div>

                    <button type="submit" className="pf-btn-primary" disabled={sendingNotif}>
                      <Send size={15} />
                      <span>
                        {sendingNotif
                          ? isAr
                            ? 'جاري الإرسال...'
                            : 'Dispatching...'
                          : isAr
                          ? 'إرسال الإشعار الآن'
                          : 'Send Real Notification'}
                      </span>
                    </button>
                  </form>

                  <div className="pf-api-notice" style={{ marginTop: 14 }}>
                    <Info size={16} />
                    <span>
                      {isAr
                        ? 'ملاحظة: الإرسال يتم عبر POST /api/admin/catalog ويصل فوراً لجدول notifications في حسابات المستخدمين.'
                        : 'Dispatches via POST /api/admin/catalog directly into users’ notifications table.'}
                    </span>
                  </div>
                </section>

                <section className="pf-panel">
                  <div className="pf-panel-head">
                    <div className="pf-title-with-icon">
                      <Bell size={18} className="c-amber" />
                      <h2>
                        {isAr ? 'سجل الإشعارات والمنشورات المرسلة' : 'Dispatched Notifications History'}
                      </h2>
                    </div>
                  </div>

                  {overview.catalog.length === 0 ? (
                    <div className="pf-empty-box">
                      {isAr
                        ? 'لم يتم إرسال أي إشعارات أو منشورات بعد.'
                        : 'No notifications or catalog broadcasts recorded yet.'}
                    </div>
                  ) : (
                    <div className="pf-history-list">
                      {overview.catalog.slice(0, 12).map((item) => (
                        <div key={item.id} className="pf-history-row">
                          <div>
                            <div className="pf-history-top">
                              <span className="pf-tag">{item.item_type}</span>
                              <span className="pf-tag subtle">{item.domain_tag || 'General'}</span>
                            </div>
                            <strong>{item.title}</strong>
                            {item.subtitle && <p>{item.subtitle}</p>}
                          </div>
                          <small>{formatDate(item.created_at)}</small>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 4. AI CONTENT & ASSESSMENT INTELLIGENCE */}
            {activeTab === 'content' && (
              <div className="pf-section-stack">
                <div className="pf-two-col-grid">
                  <section className="pf-panel">
                    <div className="pf-panel-head">
                      <div className="pf-title-with-icon">
                        <Plus size={18} className="c-purple" />
                        <h2>{isAr ? 'نشر محتوى تعليمي أو تقييم جديد' : 'Publish Catalog Content'}</h2>
                      </div>
                    </div>

                    <form className="pf-form-stack" onSubmit={handlePublishContent}>
                      <div className="pf-form-row">
                        <div className="pf-field">
                          <label>{isAr ? 'نوع المحتوى' : 'Content Type'}</label>
                          <select
                            value={contentForm.item_type}
                            onChange={(e) =>
                              setContentForm({ ...contentForm, item_type: e.target.value })
                            }
                          >
                            <option value="course">{isAr ? 'كورس / مسار مهارة' : 'Course / Skill Module'}</option>
                            <option value="assessment">{isAr ? 'تقييم مهارات (Assessment)' : 'Assessment'}</option>
                            <option value="challenge">{isAr ? 'تحدٍ عملي (Challenge)' : 'Practical Challenge'}</option>
                            <option value="skill">{isAr ? 'مهارة أساسية (Skill)' : 'Core Skill'}</option>
                          </select>
                        </div>

                        <div className="pf-field">
                          <label>{isAr ? 'المجال / المهارة المرتبطة' : 'Domain / Skill Tag'}</label>
                          <input
                            type="text"
                            placeholder="e.g., Python, SQL, Cybersecurity"
                            value={contentForm.domain_tag}
                            onChange={(e) =>
                              setContentForm({ ...contentForm, domain_tag: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <div className="pf-field">
                        <label>{isAr ? 'العنوان' : 'Title'}</label>
                        <input
                          type="text"
                          required
                          placeholder={
                            isAr ? 'مثال: تحدي تحليل البيانات باستخدام SQL' : 'e.g., Advanced SQL Querying Lab'
                          }
                          value={contentForm.title}
                          onChange={(e) =>
                            setContentForm({ ...contentForm, title: e.target.value })
                          }
                        />
                      </div>

                      <div className="pf-form-row">
                        <div className="pf-field">
                          <label>{isAr ? 'الوصف المختصر / الجهة' : 'Subtitle / Provider'}</label>
                          <input
                            type="text"
                            placeholder={isAr ? 'مثال: مسار تطبيقي معتمد' : 'e.g., Hands-on diagnostic lab'}
                            value={contentForm.subtitle}
                            onChange={(e) =>
                              setContentForm({ ...contentForm, subtitle: e.target.value })
                            }
                          />
                        </div>

                        <div className="pf-field">
                          <label>{isAr ? 'معايير التقييم / المدة' : 'Criteria / Metadata'}</label>
                          <input
                            type="text"
                            placeholder={isAr ? 'مثال: 15 سؤال · 30 دقيقة' : 'e.g., 15 Qs · 30 mins'}
                            value={contentForm.meta_info}
                            onChange={(e) =>
                              setContentForm({ ...contentForm, meta_info: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <button type="submit" className="pf-btn-primary" disabled={publishingContent}>
                        <Plus size={15} />
                        <span>
                          {publishingContent
                            ? isAr
                              ? 'جاري النشر...'
                              : 'Publishing...'
                            : isAr
                            ? 'نشر وإشعار الطلاب المطابقين'
                            : 'Publish & Notify Matching Students'}
                        </span>
                      </button>
                    </form>
                  </section>

                  <section className="pf-panel">
                    <div className="pf-panel-head">
                      <div className="pf-title-with-icon">
                        <Sparkles size={18} className="c-cyan" />
                        <h2>{isAr ? 'تحليلات المحتوى والتقييمات' : 'Content & Assessment Analytics'}</h2>
                      </div>
                    </div>

                    <div className="pf-stats-mini-grid">
                      <div className="pf-mini-stat">
                        <span>{isAr ? 'التقييمات المنجزة' : 'Assessments Taken'}</span>
                        <strong>{overview.metrics.totalAssessmentsTaken}</strong>
                      </div>
                      <div className="pf-mini-stat">
                        <span>{isAr ? 'الكورسات النشطة' : 'Active Courses'}</span>
                        <strong>{overview.metrics.activeCourses}</strong>
                      </div>
                      <div className="pf-mini-stat">
                        <span>{isAr ? 'إجمالي عناصر المحتوى' : 'Total Learning Items'}</span>
                        <strong>{derivedAnalytics.learningItems.length}</strong>
                      </div>
                    </div>

                    <div className="pf-api-notice" style={{ marginTop: 14 }}>
                      <Info size={16} />
                      <span>
                        {isAr
                          ? 'تحليلات صعوبة الأسئلة الفردية ونسب ترك التحديات غير متوفرة في GET /api/admin/overview الحالي.'
                          : 'Per-question failure rates and challenge abandonment metrics are not exposed by the current backend API.'}
                      </span>
                    </div>
                  </section>
                </div>

                <section className="pf-panel">
                  <div className="pf-panel-head">
                    <div className="pf-title-with-icon">
                      <BookOpen size={18} className="c-emerald" />
                      <h2>
                        {isAr
                          ? `المحتوى المنشور في قاعدة البيانات (${derivedAnalytics.learningItems.length})`
                          : `Published Learning & Assessment Catalog (${derivedAnalytics.learningItems.length})`}
                      </h2>
                    </div>
                  </div>

                  {derivedAnalytics.learningItems.length === 0 ? (
                    <div className="pf-empty-box">
                      {isAr
                        ? 'لا يوجد محتوى تعليمي منشور حالياً.'
                        : 'No learning or assessment items in platform_catalog yet.'}
                    </div>
                  ) : (
                    <div className="pf-table-wrap">
                      <table className="pf-table">
                        <thead>
                          <tr>
                            <th>{isAr ? 'النوع' : 'Type'}</th>
                            <th>{isAr ? 'العنوان' : 'Title'}</th>
                            <th>{isAr ? 'المجال' : 'Domain Tag'}</th>
                            <th>{isAr ? 'المعايير / التفاصيل' : 'Metadata'}</th>
                            <th>{isAr ? 'حذف' : 'Delete'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {derivedAnalytics.learningItems.map((item) => (
                            <tr key={item.id}>
                              <td>
                                <span className="pf-tag">{item.item_type}</span>
                              </td>
                              <td>
                                <div className="pf-user-cell">
                                  <strong>{item.title}</strong>
                                  {item.subtitle && <small>{item.subtitle}</small>}
                                </div>
                              </td>
                              <td>{item.domain_tag || 'General'}</td>
                              <td>{item.meta_info || '—'}</td>
                              <td>
                                <button
                                  type="button"
                                  className="pf-icon-btn danger"
                                  onClick={() => setConfirmDelete(item)}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 5. CAREER OPPORTUNITIES INTELLIGENCE */}
            {activeTab === 'jobs' && (
              <div className="pf-section-stack">
                <div className="pf-two-col-grid">
                  <section className="pf-panel">
                    <div className="pf-panel-head">
                      <div className="pf-title-with-icon">
                        <Briefcase size={18} className="c-indigo" />
                        <h2>{isAr ? 'نشر فرصة وظيفية أو تدريبية' : 'Publish Career Opportunity'}</h2>
                      </div>
                    </div>

                    <form className="pf-form-stack" onSubmit={handlePublishJob}>
                      <div className="pf-form-row">
                        <div className="pf-field">
                          <label>{isAr ? 'المسمى الوظيفي' : 'Role Title'}</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g., Junior Frontend Engineer"
                            value={jobForm.title}
                            onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                          />
                        </div>

                        <div className="pf-field">
                          <label>{isAr ? 'اسم الشركة' : 'Company Name'}</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g., TechNova Labs"
                            value={jobForm.subtitle}
                            onChange={(e) => setJobForm({ ...jobForm, subtitle: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="pf-form-row">
                        <div className="pf-field">
                          <label>{isAr ? 'المهارة / التخصص المطلوب' : 'Required Skill / Domain'}</label>
                          <input
                            type="text"
                            placeholder="e.g., React, Cybersecurity, Data Science"
                            value={jobForm.domain_tag}
                            onChange={(e) =>
                              setJobForm({ ...jobForm, domain_tag: e.target.value })
                            }
                          />
                        </div>

                        <div className="pf-field">
                          <label>{isAr ? 'نمط العمل والموقع' : 'Work Mode & Details'}</label>
                          <input
                            type="text"
                            placeholder="e.g., Remote · Internship"
                            value={jobForm.meta_info}
                            onChange={(e) =>
                              setJobForm({ ...jobForm, meta_info: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <button type="submit" className="pf-btn-primary" disabled={publishingJob}>
                        <Plus size={15} />
                        <span>
                          {publishingJob
                            ? isAr
                              ? 'جاري النشر...'
                              : 'Publishing...'
                            : isAr
                            ? 'نشر الوظيفة وإشعار المطابقين'
                            : 'Publish Job & Notify Candidates'}
                        </span>
                      </button>
                    </form>
                  </section>

                  <section className="pf-panel">
                    <div className="pf-panel-head">
                      <div className="pf-title-with-icon">
                        <Sparkles size={18} className="c-amber" />
                        <h2>{isAr ? 'مؤشرات ذكاء الفرص الوظيفية' : 'Opportunity Intelligence Signals'}</h2>
                      </div>
                    </div>

                    <div className="pf-stats-mini-grid">
                      <div className="pf-mini-stat">
                        <span>{isAr ? 'إجمالي الوظائف' : 'Active Jobs'}</span>
                        <strong>{derivedAnalytics.jobs.length}</strong>
                      </div>
                      <div className="pf-mini-stat">
                        <span>{isAr ? 'وظائف مكررة محتملة' : 'Possible Duplicates'}</span>
                        <strong>{derivedAnalytics.duplicateJobIds.size}</strong>
                      </div>
                      <div className="pf-mini-stat">
                        <span>{isAr ? 'بيانات ناقصة' : 'Missing Info'}</span>
                        <strong>{derivedAnalytics.incompleteJobIds.size}</strong>
                      </div>
                    </div>

                    <div className="pf-api-notice" style={{ marginTop: 14 }}>
                      <Info size={16} />
                      <span>
                        {isAr
                          ? 'ملاحظة: تعديل الوظيفة، تاريخ انتهاء الصلاحية، وعدد المشاهدات تتطلب أعمدة ومسار PUT في جدول platform_catalog.'
                          : 'Editing existing opportunities, expiration dates, and view counts require additional backend columns/endpoints.'}
                      </span>
                    </div>
                  </section>
                </div>

                <section className="pf-panel">
                  <div className="pf-panel-head wrap">
                    <div className="pf-title-with-icon">
                      <Briefcase size={18} className="c-indigo" />
                      <h2>
                        {isAr
                          ? `الفرص الوظيفية النشطة (${derivedAnalytics.jobs.length})`
                          : `Active Job Opportunities (${derivedAnalytics.jobs.length})`}
                      </h2>
                    </div>

                    <div className="pf-search-box">
                      <Search size={15} />
                      <input
                        type="text"
                        placeholder={isAr ? 'ابحث بالمسمى أو الشركة...' : 'Search role or company...'}
                        value={jobSearch}
                        onChange={(e) => setJobSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  {derivedAnalytics.jobs.length === 0 ? (
                    <div className="pf-empty-box">
                      {isAr ? 'لا توجد فرص وظيفية منشورة حالياً.' : 'No job opportunities published yet.'}
                    </div>
                  ) : (
                    <div className="pf-table-wrap">
                      <table className="pf-table">
                        <thead>
                          <tr>
                            <th>{isAr ? 'المسمى الوظيفي' : 'Role'}</th>
                            <th>{isAr ? 'الشركة' : 'Company'}</th>
                            <th>{isAr ? 'المهارة المطلوبة' : 'Required Skill'}</th>
                            <th>{isAr ? 'مؤشرات الذكاء' : 'Smart Signals'}</th>
                            <th>{isAr ? 'حذف' : 'Delete'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {derivedAnalytics.jobs
                            .filter((j) => {
                              const q = jobSearch.trim().toLowerCase();
                              return (
                                !q ||
                                (j.title || '').toLowerCase().includes(q) ||
                                (j.subtitle || '').toLowerCase().includes(q) ||
                                (j.domain_tag || '').toLowerCase().includes(q)
                              );
                            })
                            .map((job) => {
                              const isDup = derivedAnalytics.duplicateJobIds.has(job.id);
                              const isMissing = derivedAnalytics.incompleteJobIds.has(job.id);
                              return (
                                <tr key={job.id}>
                                  <td>
                                    <div className="pf-user-cell">
                                      <strong>{job.title}</strong>
                                      <small>{job.meta_info || '—'}</small>
                                    </div>
                                  </td>
                                  <td>{job.subtitle || '—'}</td>
                                  <td>
                                    <span className="pf-tag subtle">{job.domain_tag || 'General'}</span>
                                  </td>
                                  <td>
                                    <div className="pf-badges-inline">
                                      {isDup && (
                                        <span className="pf-pill warn">
                                          <Copy size={12} /> {isAr ? 'مكررة' : 'Duplicate'}
                                        </span>
                                      )}
                                      {isMissing && (
                                        <span className="pf-pill warn">
                                          <AlertTriangle size={12} /> {isAr ? 'بيانات ناقصة' : 'Missing Info'}
                                        </span>
                                      )}
                                      {!isDup && !isMissing && (
                                        <span className="pf-pill ok">
                                          {isAr ? 'مكتملة ونشطة' : 'Verified & Active'}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td>
                                    <button
                                      type="button"
                                      className="pf-icon-btn danger"
                                      onClick={() => setConfirmDelete(job)}
                                    >
                                      <Trash2 size={15} />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 6. EMPLOYER LISTINGS & REVENUE REVIEW */}
            {activeTab === 'employers' && (
              <div className="pf-section-stack">
                <div className="pf-kpi-grid">
                  <div className="pf-kpi-card">
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'إجمالي إعلانات الشركات' : 'Total Employer Listings'}</span>
                      <Building2 size={19} className="c-purple" />
                    </div>
                    <strong>{employerListings.length}</strong>
                    <small>
                      {isAr
                        ? `${employerListings.filter((l) => l.status === 'pending').length} بانتظار الموافقة`
                        : `${employerListings.filter((l) => l.status === 'pending').length} pending approval`}
                    </small>
                  </div>

                  <div className="pf-kpi-card">
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'إجمالي الإيرادات المحققة' : 'Total Revenue (USD)'}</span>
                      <TrendingUp size={19} className="c-emerald" />
                    </div>
                    <strong>${employerRevenue}</strong>
                    <small>
                      {isAr ? 'من الفواتير المدفوعة للشركات' : 'From paid 30-day contracts'}
                    </small>
                  </div>
                </div>

                <section className="pf-panel">
                  <div className="pf-panel-head">
                    <div className="pf-title-with-icon">
                      <Building2 size={18} className="c-purple" />
                      <h2>
                        {isAr
                          ? `مراجعة واعتماد إعلانات الشركات (${employerListings.length})`
                          : `Employer Listings Review (${employerListings.length})`}
                      </h2>
                    </div>
                    <button
                      type="button"
                      className="pf-btn-ghost-sm"
                      onClick={loadEmployerListings}
                    >
                      <RefreshCw size={14} /> {isAr ? 'تحديث' : 'Refresh'}
                    </button>
                  </div>

                  {employerListings.length === 0 ? (
                    <div className="pf-empty-box">
                      {isAr
                        ? 'لا توجد إعلانات شركات مرسلة حالياً.'
                        : 'No employer listings submitted yet.'}
                    </div>
                  ) : (
                    <div className="pf-table-wrap">
                      <table className="pf-table">
                        <thead>
                          <tr>
                            <th>{isAr ? 'الإعلان والشركة' : 'Listing & Company'}</th>
                            <th>{isAr ? 'النوع / المدة' : 'Type / Days Left'}</th>
                            <th>{isAr ? 'السعر والدفع' : 'Pricing & Payment'}</th>
                            <th>{isAr ? 'الحالة' : 'Status'}</th>
                            <th>{isAr ? 'الإجراء' : 'Action'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {employerListings.map((item) => (
                            <tr key={item.id}>
                              <td>
                                <div className="pf-user-cell">
                                  <strong>{item.title}</strong>
                                  <small>{item.company_name} · {item.employer_email}</small>
                                </div>
                              </td>
                              <td>
                                <div className="pf-user-cell">
                                  <span className="pf-tag">{item.type}</span>
                                  <small>{item.days_remaining} {isAr ? 'يوم متبقي' : 'days left'}</small>
                                </div>
                              </td>
                              <td>
                                <div className="pf-user-cell">
                                  <strong>{item.is_free_trial ? (isAr ? 'مجاني' : 'Free Trial') : `$${item.price_usd}`}</strong>
                                  <small>{item.payment_status}</small>
                                </div>
                              </td>
                              <td>
                                <span
                                  className={`pf-pill ${
                                    item.status === 'approved'
                                      ? 'ok'
                                      : item.status === 'pending'
                                      ? 'warn'
                                      : ''
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </td>
                              <td>
                                <div className="pf-badges-inline">
                                  {item.status !== 'approved' && item.status !== 'closed' && (
                                    <button
                                      type="button"
                                      className="pf-btn-primary-sm"
                                      disabled={updatingListingId === item.id}
                                      onClick={() => handleEmployerListingDecision(item, 'approved')}
                                    >
                                      {isAr ? 'موافقة' : 'Approve'}
                                    </button>
                                  )}
                                  {item.status !== 'rejected' && item.status !== 'closed' && (
                                    <button
                                      type="button"
                                      className="pf-btn-ghost-sm"
                                      disabled={updatingListingId === item.id}
                                      onClick={() => handleEmployerListingDecision(item, 'rejected')}
                                    >
                                      {isAr ? 'رفض' : 'Reject'}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 7. PLATFORM HEALTH MONITOR */}
            {activeTab === 'health' && (
              <div className="pf-section-stack">
                <div className="pf-kpi-grid">
                  <div className="pf-kpi-card">
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'حالة الخادم (API)' : 'API Status'}</span>
                      <Server size={19} className="c-emerald" />
                    </div>
                    <strong>
                      {apiHealth.status === 'healthy'
                        ? isAr
                          ? 'يعمل بكفاءة'
                          : 'Operational'
                        : isAr
                        ? 'متعثر'
                        : 'Degraded'}
                    </strong>
                    <small>
                      {apiHealth.latencyMs !== null ? `Latency: ${apiHealth.latencyMs} ms` : 'Measuring...'}
                    </small>
                  </div>

                  <div className="pf-kpi-card">
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'قاعدة البيانات (MySQL)' : 'Database Status'}</span>
                      <Database size={19} className="c-cyan" />
                    </div>
                    <strong>
                      {apiHealth.status === 'healthy'
                        ? isAr
                          ? 'متصلة'
                          : 'Connected'
                        : isAr
                        ? 'غير معروف'
                        : 'Unverified'}
                    </strong>
                    <small>
                      {isAr
                        ? 'تم التحقق عبر استعلامات /admin/overview'
                        : 'Verified via live pool queries'}
                    </small>
                  </div>

                  <div className="pf-kpi-card">
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'خدمة AI والمقابلات' : 'AI Service Status'}</span>
                      <Cpu size={19} className="c-purple" />
                    </div>
                    <strong>{isAr ? 'غير مدمج بالمراقبة' : 'Not Exposed'}</strong>
                    <small>
                      {isAr ? 'لا يوجد مسار /health خاص بـ AI' : 'No dedicated AI health endpoint'}
                    </small>
                  </div>

                  <div className="pf-kpi-card">
                    <div className="pf-kpi-top">
                      <span>{isAr ? 'الطلبات الفاشلة بالجلسة' : 'Failed Requests'}</span>
                      <XCircle size={19} className="c-amber" />
                    </div>
                    <strong>{apiHealth.failedCount}</strong>
                    <small>
                      {apiHealth.lastChecked
                        ? `${isAr ? 'آخر فحص:' : 'Last check:'} ${apiHealth.lastChecked}`
                        : '—'}
                    </small>
                  </div>
                </div>

                <section className="pf-panel">
                  <div className="pf-panel-head">
                    <div className="pf-title-with-icon">
                      <Activity size={18} className="c-amber" />
                      <h2>{isAr ? 'سجل الأخطاء التقنية الحديثة' : 'Recent Technical Errors'}</h2>
                    </div>
                  </div>

                  {apiHealth.recentErrors.length === 0 ? (
                    <div className="pf-empty-box">
                      {isAr
                        ? 'لم يتم رصد أي أخطاء في طلبات API خلال هذه الجلسة.'
                        : '0 API errors recorded during this session.'}
                    </div>
                  ) : (
                    <div className="pf-history-list">
                      {apiHealth.recentErrors.map((err) => (
                        <div key={err.id} className="pf-history-row">
                          <div>
                            <span className="pf-pill warn">{err.endpoint}</span>
                            <p style={{ marginTop: 6 }}>{err.message}</p>
                          </div>
                          <small>{err.timestamp}</small>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 8. ADMIN ACTIVITY & AUDIT LOG */}
            {activeTab === 'audit' && (
              <section className="pf-panel">
                <div className="pf-panel-head">
                  <div className="pf-title-with-icon">
                    <History size={18} className="c-purple" />
                    <h2>
                      {isAr
                        ? `سجل نشاطات وتدقيق الإدارة (${auditLogs.length})`
                        : `Admin Activity & Audit Log (${auditLogs.length})`}
                    </h2>
                  </div>

                  {auditLogs.length > 0 && (
                    <button
                      type="button"
                      className="pf-btn-ghost-sm"
                      onClick={() => setAuditLogs([])}
                    >
                      {isAr ? 'مسح السجل المحلي' : 'Clear Local Log'}
                    </button>
                  )}
                </div>

                {auditLogs.length === 0 ? (
                  <div className="pf-empty-box">
                    {isAr
                      ? 'سيتم تسجيل كل إجراء إداري تقوم به هنا (نشر محتوى، إرسال إشعار، تغيير صلاحية، حذف عنصر).'
                      : 'Every administrative action you perform (publishing, notifying, role changes, deletions) will appear here with admin identity and timestamp.'}
                  </div>
                ) : (
                  <div className="pf-table-wrap">
                    <table className="pf-table">
                      <thead>
                        <tr>
                          <th>{isAr ? 'المشرف' : 'Admin Identity'}</th>
                          <th>{isAr ? 'الإجراء' : 'Action'}</th>
                          <th>{isAr ? 'العنصر المتأثر' : 'Affected Item'}</th>
                          <th>{isAr ? 'الوقت' : 'Timestamp'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auditLogs.map((log) => (
                          <tr key={log.id}>
                            <td>
                              <div className="pf-user-cell">
                                <strong>{log.adminName}</strong>
                                <small>{log.adminEmail}</small>
                              </div>
                            </td>
                            <td>
                              <span className="pf-tag">{log.actionType}</span>{' '}
                              <span>{isAr ? log.summaryAr : log.summaryEn}</span>
                            </td>
                            <td>
                              {log.targetItem} {log.meta ? `(${log.meta})` : ''}
                            </td>
                            <td>
                              <span className="pf-time-cell">
                                <Clock size={13} />{' '}
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;