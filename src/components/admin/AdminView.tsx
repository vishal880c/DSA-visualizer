import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  BookOpen,
  Boxes,
  Clock,
  Download,
  Eye,
  Gamepad2,
  GraduationCap,
  LogIn,
  MessageSquare,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  ShieldOff,
  Star,
  Trash2,
  TerminalSquare,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AdminSnakeGame } from './AdminSnakeGame';
import {
  deleteActivityLogEntry,
  deleteUserByAdmin,
  fetchAdminDashboardData,
  fetchUserDetailForAdmin,
  grantAdminAccess,
  PRIMARY_ADMIN_EMAIL,
  revokeAdminAccess,
  type ActivityEventType,
  type ActivityLogRecord,
  type AdminGrantRecord,
  type AdminUserDetail,
  type AdminUserRecord,
} from '../../services/adminService';
import {
  deleteFeedbackEntry,
  FEEDBACK_MAX_REPLY,
  fetchAllFeedbackForAdmin,
  updateFeedbackAsAdmin,
  type FeedbackRecord,
  type FeedbackStatus,
} from '../../services/feedbackService';

type AdminTab = 'users' | 'activity' | 'feedback' | 'snake' | 'rbac';
type EventFilter =
  | 'all'
  | 'auth'
  | 'module_visit'
  | 'visualizer_op'
  | 'notes'
  | 'mcqs'
  | 'problems'
  | 'java'
  | 'python'
  | 'settings_updated';

const EVENT_LABELS: Record<ActivityEventType, string> = {
  login: 'Login',
  logout: 'Logout',
  module_visit: 'Module Visit',
  visualizer_op: '3D Visualizer',
  note_completed: 'DSA Notes',
  dsa_mcq_mock: 'DSA Mock Test',
  problem_solved: 'Coding Problem',
  java_module_completed: 'Java Module',
  java_problem_solved: 'Java Problem',
  java_mcq_quiz: 'Java MCQ Quiz',
  python_module_completed: 'Python Module',
  python_problem_solved: 'Python Problem',
  python_mcq_quiz: 'Python MCQ Quiz',
  settings_updated: 'Settings',
};

function formatDateTime(ms: number | null): string {
  if (!ms) return '—';
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(normalized) ? `'${normalized}` : normalized;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const AdminView: React.FC = () => {
  const { user, isAdmin, adminChecking, signInWithGoogle } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRecord[]>([]);
  const [adminGrants, setAdminGrants] = useState<AdminGrantRecord[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackRecord[]>([]);
  const [feedbackDrafts, setFeedbackDrafts] = useState<
    Record<string, { status: FeedbackStatus; adminReply: string }>
  >({});

  const [userSearch, setUserSearch] = useState('');
  const [activitySearch, setActivitySearch] = useState('');
  const [eventFilter, setEventFilter] = useState<EventFilter>('all');
  const [feedbackSearch, setFeedbackSearch] = useState('');
  const [feedbackStatusFilter, setFeedbackStatusFilter] = useState<'all' | FeedbackStatus>('all');
  const [savingFeedbackId, setSavingFeedbackId] = useState<string | null>(null);
  const [deletingFeedbackId, setDeletingFeedbackId] = useState<string | null>(null);
  const [confirmDeleteFeedbackId, setConfirmDeleteFeedbackId] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);
  const [userDetail, setUserDetail] = useState<AdminUserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [rbacBusyUid, setRbacBusyUid] = useState<string | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [deletingUid, setDeletingUid] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [data, feedback] = await Promise.all([
        fetchAdminDashboardData(),
        fetchAllFeedbackForAdmin(),
      ]);
      setUsers(data.users);
      setActivityLogs(data.activityLogs);
      setAdminGrants(data.adminGrants);
      setFeedbackList(feedback);
      const nextDrafts: Record<string, { status: FeedbackStatus; adminReply: string }> = {};
      for (const item of feedback) {
        nextDrafts[item.feedbackId] = {
          status: item.status,
          adminReply: item.adminReply,
        };
      }
      setFeedbackDrafts(nextDrafts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, user]);

  useEffect(() => {
    if (user && isAdmin) {
      void loadDashboard();
    }
  }, [isAdmin, loadDashboard, user]);

  const handleInspectUser = async (target: AdminUserRecord) => {
    setSelectedUser(target);
    setDetailLoading(true);
    setUserDetail(null);
    try {
      const detail = await fetchUserDetailForAdmin(target.uid);
      setUserDetail(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to inspect user details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const adminUidSet = useMemo(
    () => new Set(adminGrants.map((g) => g.uid)),
    [adminGrants],
  );

  const isTargetAdmin = useCallback(
    (record: AdminUserRecord) =>
      record.email.toLowerCase() === PRIMARY_ADMIN_EMAIL || adminUidSet.has(record.uid),
    [adminUidSet],
  );

  const handleToggleAdminRole = async (target: AdminUserRecord) => {
    if (!user || target.email.toLowerCase() === PRIMARY_ADMIN_EMAIL) return;
    setRbacBusyUid(target.uid);
    setActionMessage(null);
    setError(null);
    try {
      if (adminUidSet.has(target.uid)) {
        await revokeAdminAccess(target.uid);
        setActionMessage(`Revoked admin access from ${target.email}.`);
      } else {
        await grantAdminAccess(user, {
          uid: target.uid,
          email: target.email,
          displayName: target.displayName,
        });
        setActionMessage(`Granted admin access to ${target.email}.`);
      }
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update admin role.');
    } finally {
      setRbacBusyUid(null);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    try {
      await deleteActivityLogEntry(logId);
      setActivityLogs((prev) => prev.filter((item) => item.id !== logId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove activity log.');
    }
  };

  const handleDeleteUser = async (target: AdminUserRecord) => {
    if (!user) return;
    if (target.email.toLowerCase() === PRIMARY_ADMIN_EMAIL || target.uid === user.uid) {
      return;
    }
    setDeletingUid(target.uid);
    setError(null);
    setActionMessage(null);
    try {
      await deleteUserByAdmin(user, target.uid);
      setUsers((prev) => prev.filter((u) => u.uid !== target.uid));
      setAdminGrants((prev) => prev.filter((g) => g.uid !== target.uid));
      if (selectedUser?.uid === target.uid) {
        setSelectedUser(null);
        setUserDetail(null);
      }
      setConfirmDeleteUid(null);
      setActionMessage(
        `Removed ${target.displayName} (${target.email}) from directory. They will need to sign in again to access the workspace.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove user from directory.');
    } finally {
      setDeletingUid(null);
    }
  };

  const handleSaveFeedbackResponse = async (item: FeedbackRecord) => {
    const draft = feedbackDrafts[item.feedbackId] ?? {
      status: item.status,
      adminReply: item.adminReply,
    };
    setSavingFeedbackId(item.feedbackId);
    setError(null);
    setActionMessage(null);
    try {
      await updateFeedbackAsAdmin(item.feedbackId, draft);
      const trimmedReply = draft.adminReply.trim().slice(0, FEEDBACK_MAX_REPLY);
      setFeedbackList((prev) =>
        prev.map((entry) =>
          entry.feedbackId === item.feedbackId
            ? {
                ...entry,
                status: draft.status,
                adminReply: trimmedReply,
                updatedAtMs: Date.now(),
              }
            : entry,
        ),
      );
      setFeedbackDrafts((prev) => ({
        ...prev,
        [item.feedbackId]: {
          status: draft.status,
          adminReply: trimmedReply,
        },
      }));
      setActionMessage(`Updated feedback "${item.subject}" (${draft.status}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update feedback entry.');
    } finally {
      setSavingFeedbackId(null);
    }
  };

  const handleDeleteFeedback = async (feedbackId: string) => {
    setDeletingFeedbackId(feedbackId);
    setError(null);
    setActionMessage(null);
    try {
      await deleteFeedbackEntry(feedbackId);
      setFeedbackList((prev) => prev.filter((entry) => entry.feedbackId !== feedbackId));
      setConfirmDeleteFeedbackId(null);
      setActionMessage('Removed feedback entry.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete feedback entry.');
    } finally {
      setDeletingFeedbackId(null);
    }
  };

  const filteredFeedback = useMemo(() => {
    const q = feedbackSearch.trim().toLowerCase();
    return feedbackList.filter((item) => {
      if (feedbackStatusFilter !== 'all' && item.status !== feedbackStatusFilter) return false;
      if (!q) return true;
      return (
        item.userName.toLowerCase().includes(q) ||
        item.userEmail.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [feedbackList, feedbackSearch, feedbackStatusFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.lastActiveModule.toLowerCase().includes(q),
    );
  }, [userSearch, users]);

  const filteredActivity = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    return activityLogs.filter((log) => {
      if (eventFilter === 'auth' && log.eventType !== 'login' && log.eventType !== 'logout') {
        return false;
      }
      if (eventFilter === 'module_visit' && log.eventType !== 'module_visit') return false;
      if (eventFilter === 'visualizer_op' && log.eventType !== 'visualizer_op') return false;
      if (eventFilter === 'notes' && log.eventType !== 'note_completed') return false;
      if (
        eventFilter === 'mcqs' &&
        log.eventType !== 'dsa_mcq_mock' &&
        log.eventType !== 'java_mcq_quiz' &&
        log.eventType !== 'python_mcq_quiz'
      ) {
        return false;
      }
      if (
        eventFilter === 'problems' &&
        log.eventType !== 'problem_solved' &&
        log.eventType !== 'java_problem_solved' &&
        log.eventType !== 'python_problem_solved'
      ) {
        return false;
      }
      if (
        eventFilter === 'java' &&
        log.module !== 'java-course' &&
        !log.eventType.startsWith('java_')
      ) {
        return false;
      }
      if (
        eventFilter === 'python' &&
        log.module !== 'python-course' &&
        !log.eventType.startsWith('python_')
      ) {
        return false;
      }
      if (eventFilter === 'settings_updated' && log.eventType !== 'settings_updated') return false;

      if (!q) return true;
      return (
        log.userName.toLowerCase().includes(q) ||
        log.userEmail.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q) ||
        log.module.toLowerCase().includes(q) ||
        log.metadata.toLowerCase().includes(q)
      );
    });
  }, [activityLogs, activitySearch, eventFilter]);

  const kpis = useMemo(() => {
    const now = Date.now();
    const last24h = now - 24 * 60 * 60 * 1000;
    const active24h = users.filter((u) => (u.lastLoginAtMs ?? 0) >= last24h).length;
    const totalLogins = users.reduce((sum, u) => sum + u.loginCount, 0);
    const loginEvents = activityLogs.filter((l) => l.eventType === 'login').length;
    return {
      totalUsers: users.length,
      active24h,
      totalLogins,
      recentEvents: activityLogs.length,
      loginEvents,
    };
  }, [activityLogs, users]);

  const handleExportActivityCsv = () => {
    const headers = ['Time', 'User Name', 'Email', 'Event Type', 'Module', 'Summary', 'Metadata'];
    const rows = filteredActivity.map((l) =>
      [
        new Date(l.createdAtMs).toISOString(),
        l.userName,
        l.userEmail,
        l.eventType,
        l.module,
        l.summary,
        l.metadata,
      ]
        .map((c) => escapeCsvCell(String(c)))
        .join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsa-admin-activity-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="h-full overflow-y-auto p-6 flex items-center justify-center">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-6 text-center space-y-4">
          <Shield className="w-10 h-10 text-cyan-500 mx-auto" />
          <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Administrator Sign-In Required
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Sign in with your verified administrator Google account to monitor user logins, platform activity, and progress.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2.5 text-xs font-semibold"
          >
            <LogIn className="w-4 h-4" />
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (adminChecking) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-xs text-slate-500 dark:text-slate-400">
        Verifying administrator permissions...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="h-full overflow-y-auto p-6 flex items-center justify-center">
        <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-white/95 dark:bg-[#090f24]/90 p-6 text-center space-y-3">
          <ShieldOff className="w-10 h-10 text-rose-500 mx-auto" />
          <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Admin Access Restricted
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Signed in as <span className="font-semibold text-slate-900 dark:text-white">{user.email}</span>. User directories and login telemetry are restricted exclusively to authorized administrators.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-3.5 pb-20 sm:p-5 sm:pb-6 lg:p-6 space-y-4 sm:space-y-5">
      {/* Header */}
      <header className="rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/35 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-xl font-bold text-slate-900 dark:text-white">
                Admin Command Center
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.email} · Logins, learning progress &amp; RBAC
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/40 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing...' : 'Refresh Telemetry'}
          </button>
        </div>

        {/* Sub-tabs */}
        <nav className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800" aria-label="Admin Sections">
          {(
            [
              { id: 'users', label: `Users & Progress (${users.length})`, icon: Users },
              { id: 'activity', label: `Activity & Login Audit (${activityLogs.length})`, icon: Activity },
              { id: 'feedback', label: `Feedback (${feedbackList.length})`, icon: MessageSquare },
              { id: 'snake', label: 'Snake Game', icon: Gamepad2 },
              { id: 'rbac', label: `Admin Roles (${adminGrants.length + 1})`, icon: Shield },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-cyan-600 text-white'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-cyan-500/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      {actionMessage && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-200">
          {actionMessage}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Registered Learners</span>
            <Users className="w-4 h-4 text-cyan-500 shrink-0" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            {kpis.totalUsers}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {kpis.active24h} active within 24 hours
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Cumulative Logins</span>
            <LogIn className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            {kpis.totalLogins}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {kpis.loginEvents} login events in recent feed
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Captured Activity Events</span>
            <Activity className="w-4 h-4 text-purple-500" />
          </div>
          <div className="mt-2 text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            {kpis.recentEvents}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Logins, visualizers, notes, MCQs &amp; Java
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Authorized Admins</span>
            <ShieldCheck className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            {adminGrants.length + 1}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
            Primary: {PRIMARY_ADMIN_EMAIL}
          </p>
        </div>
      </div>

      {/* TAB 1: USERS DIRECTORY + USER INSPECTOR */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className={`${selectedUser ? 'xl:col-span-7' : 'xl:col-span-12'} rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-4 space-y-4`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                User Directory
              </h2>
              <div className="relative w-full sm:w-auto">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, module..."
                  aria-label="Search registered users"
                  className="min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100 w-full sm:w-60 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Mobile User Directory Cards */}
            <div className="sm:hidden space-y-2.5">
              {filteredUsers.map((u) => {
                const isPrimary = u.email.toLowerCase() === PRIMARY_ADMIN_EMAIL;
                const isSelf = u.uid === user.uid;
                const canRemove = !isPrimary && !isSelf;
                const adminRole = isTargetAdmin(u);
                const selected = selectedUser?.uid === u.uid;
                const confirmingRemove = confirmDeleteUid === u.uid;
                const removing = deletingUid === u.uid;
                return (
                  <div
                    key={u.uid}
                    className={`rounded-xl border p-3 space-y-2.5 ${
                      selected
                        ? 'border-cyan-500/60 bg-cyan-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {u.photoURL ? (
                          <img
                            src={u.photoURL}
                            alt={u.displayName}
                            className="w-8 h-8 rounded-full object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 flex items-center justify-center font-bold shrink-0">
                            {u.displayName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {u.displayName}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {u.email}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleInspectUser(u)}
                          className="min-h-[38px] sm:min-h-0 inline-flex items-center gap-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-1.5 text-[11px] font-semibold shrink-0"
                        >
                          <Eye className="w-3 h-3" />
                          Inspect
                        </button>
                        {canRemove && (
                          confirmingRemove ? (
                            <>
                              <button
                                type="button"
                                disabled={removing}
                                onClick={() => void handleDeleteUser(u)}
                                className="min-h-[38px] sm:min-h-0 inline-flex items-center gap-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1.5 text-[11px] font-semibold disabled:opacity-50"
                              >
                                {removing ? 'Removing...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                disabled={removing}
                                onClick={() => setConfirmDeleteUid(null)}
                                className="min-h-[38px] sm:min-h-0 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUid(u.uid)}
                              aria-label={`Remove ${u.displayName}`}
                              className="min-h-[38px] sm:min-h-0 inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 px-2.5 py-1.5 text-[11px] font-semibold"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          )
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-[11px] pt-2 border-t border-slate-200 dark:border-slate-800">
                      <div>
                        <span className="text-slate-400 block">Role</span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {isPrimary ? 'Owner' : adminRole ? 'Admin' : 'Learner'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Logins / Module</span>
                        <span className="font-medium tabular-nums text-cyan-600 dark:text-cyan-400 truncate block">
                          {u.loginCount} · {u.lastActiveModule}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 block">Last Login</span>
                        <span className="tabular-nums text-slate-600 dark:text-slate-300">
                          {formatDateTime(u.lastLoginAtMs)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {filteredUsers.length === 0 && (
                <p className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                  No users found matching your query.
                </p>
              )}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-semibold">User</th>
                    <th className="py-2.5 pr-3 font-semibold">Role &amp; Lang</th>
                    <th className="py-2.5 pr-3 font-semibold">Logins</th>
                    <th className="py-2.5 pr-3 font-semibold">Last Active</th>
                    <th className="py-2.5 pr-3 font-semibold">Last Login</th>
                    <th className="py-2.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                  {filteredUsers.map((u) => {
                    const isPrimary = u.email.toLowerCase() === PRIMARY_ADMIN_EMAIL;
                    const isSelf = u.uid === user.uid;
                    const canRemove = !isPrimary && !isSelf;
                    const adminRole = isTargetAdmin(u);
                    const selected = selectedUser?.uid === u.uid;
                    const confirmingRemove = confirmDeleteUid === u.uid;
                    const removing = deletingUid === u.uid;
                    return (
                      <tr
                        key={u.uid}
                        className={
                          selected
                            ? 'bg-cyan-500/10'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                        }
                      >
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-2.5 min-w-[180px]">
                            {u.photoURL ? (
                              <img
                                src={u.photoURL}
                                alt={u.displayName}
                                className="w-7 h-7 rounded-full object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 flex items-center justify-center font-bold shrink-0">
                                {u.displayName.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 dark:text-white truncate">
                                {u.displayName}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {u.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {isPrimary ? 'Primary Admin' : adminRole ? 'Admin' : 'Learner'} ·{' '}
                          {u.defaultLanguage.toUpperCase()}
                        </td>
                        <td className="py-2.5 pr-3 tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                          {u.loginCount}
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap text-cyan-600 dark:text-cyan-400">
                          {u.lastActiveModule}
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums text-slate-500 dark:text-slate-400">
                          {formatDateTime(u.lastLoginAtMs)}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleInspectUser(u)}
                              className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-1 text-[11px] font-semibold"
                            >
                              <Eye className="w-3 h-3" />
                              Inspect
                            </button>
                            {canRemove && (
                              confirmingRemove ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={removing}
                                    onClick={() => void handleDeleteUser(u)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50"
                                  >
                                    {removing ? 'Removing...' : 'Confirm'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={removing}
                                    onClick={() => setConfirmDeleteUid(null)}
                                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUid(u.uid)}
                                  aria-label={`Remove ${u.displayName}`}
                                  title="Remove user from directory"
                                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 px-2.5 py-1 text-[11px] font-semibold"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Remove
                                </button>
                              )
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredUsers.length === 0 && (
                <p className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                  No users found matching your query.
                </p>
              )}
            </div>
          </div>

          {/* Selected User Inspector Panel */}
          {selectedUser && (
            <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-purple-500/30 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    User Telemetry Inspector
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                    {selectedUser.displayName}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {selectedUser.email} · {selectedUser.loginCount} logins · Joined{' '}
                    {formatDateTime(selectedUser.createdAtMs)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Close
                </button>
              </div>

              {detailLoading ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                  Loading user DSA, Java course, mocks, and activity timeline...
                </p>
              ) : userDetail ? (
                <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
                  {/* DSA Progress Card */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2">
                    <div className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                      <Boxes className="w-3.5 h-3.5" />
                      DSA Workspace Progress
                    </div>
                    {userDetail.mainProgress ? (
                      <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                        <div>
                          <span className="text-slate-500">Visualizer Ops: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.mainProgress.operationsRun}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">DSA Notes: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.mainProgress.completedNoteIds.length} / 17
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Placement MCQs: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.mainProgress.mcqCompletedCount} / 1,600
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Coding Problems: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.mainProgress.solvedProblemIds.length} / 128
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Streak: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.mainProgress.currentStreak}d (Best{' '}
                            {userDetail.mainProgress.longestStreak}d)
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Quiz Accuracy: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.mainProgress.quizzesAnswered > 0
                              ? Math.round(
                                  (userDetail.mainProgress.quizzesCorrect /
                                    userDetail.mainProgress.quizzesAnswered) *
                                    100,
                                )
                              : 0}
                            %
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No DSA cloud sync recorded yet.</p>
                    )}
                  </div>

                  {/* Java Course Progress Card */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2">
                    <div className="text-xs font-semibold text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      Java Full Course Progress
                    </div>
                    {userDetail.javaProgress ? (
                      <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                        <div>
                          <span className="text-slate-500">Java Modules: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.javaProgress.completedModuleIds.length} / 25
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Java Problems: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.javaProgress.solvedProblemIds.length} / 150
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Java MCQs: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.javaProgress.mcqCompletedCount} / 375
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Java Streak: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.javaProgress.currentStreak}d (Goal{' '}
                            {userDetail.javaProgress.dailyGoalMinutes}m)
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No Java course activity recorded yet.</p>
                    )}
                  </div>

                  {/* Python Course Progress Card */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2">
                    <div className="text-xs font-semibold text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
                      <TerminalSquare className="w-3.5 h-3.5" />
                      Python Full Course Progress
                    </div>
                    {userDetail.pythonProgress ? (
                      <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                        <div>
                          <span className="text-slate-500">Python Modules: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.pythonProgress.completedModuleIds.length} / 30
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Python Problems: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.pythonProgress.solvedProblemIds.length}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Python MCQs: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.pythonProgress.mcqCompletedCount}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Python Streak: </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {userDetail.pythonProgress.currentStreak}d (Goal{' '}
                            {userDetail.pythonProgress.dailyGoalMinutes}m)
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No Python course activity recorded yet.</p>
                    )}
                  </div>

                  {/* Mock Test History */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2">
                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      Mock Tests Taken ({userDetail.mockResults.length})
                    </div>
                    {userDetail.mockResults.length > 0 ? (
                      <div className="space-y-1.5">
                        {userDetail.mockResults.slice(0, 6).map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between text-xs border-b border-slate-200 dark:border-slate-800 pb-1 last:border-b-0"
                          >
                            <span className="truncate text-slate-700 dark:text-slate-200 pr-2">
                              {m.title}
                            </span>
                            <span className="tabular-nums font-semibold text-emerald-600 dark:text-emerald-300 shrink-0">
                              {m.score}/{m.totalQuestions} ({m.accuracyPct}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No mock tests submitted yet.</p>
                    )}
                  </div>

                  {/* User Activity Timeline */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-cyan-500" />
                      Recent Actions by {selectedUser.displayName} ({userDetail.recentActivity.length})
                    </div>
                    {userDetail.recentActivity.length > 0 ? (
                      <div className="space-y-2">
                        {userDetail.recentActivity.slice(0, 20).map((log) => (
                          <div
                            key={log.id}
                            className="text-xs border-b border-slate-200 dark:border-slate-800 pb-1.5 last:border-b-0"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                                {EVENT_LABELS[log.eventType]} · {log.module}
                              </span>
                              <span className="text-[11px] text-slate-400 tabular-nums">
                                {formatDateTime(log.createdAtMs)}
                              </span>
                            </div>
                            <div className="text-slate-700 dark:text-slate-200">{log.summary}</div>
                            {log.metadata && (
                              <div className="text-[11px] text-slate-500">{log.metadata}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No tracked action logs for this user yet.</p>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GLOBAL ACTIVITY & LOGIN AUDIT */}
      {activeTab === 'activity' && (
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-auto">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  placeholder="Filter by user, email, summary..."
                  aria-label="Search activity logs"
                  className="min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100 w-full sm:w-56 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value as EventFilter)}
                aria-label="Filter activity event category"
                className="w-full sm:w-auto min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100"
              >
                <option value="all">All Events</option>
                <option value="auth">Logins &amp; Logouts</option>
                <option value="module_visit">Module Visits</option>
                <option value="visualizer_op">3D Visualizer Ops</option>
                <option value="notes">DSA Notes Completed</option>
                <option value="mcqs">MCQs &amp; Mock Exams</option>
                <option value="problems">Coding Problems Solved</option>
                <option value="java">Java Full Course</option>
                <option value="python">Python Full Course</option>
                <option value="settings_updated">Settings Updates</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportActivityCsv}
              className="self-start sm:self-auto min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/40 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV ({filteredActivity.length})
            </button>
          </div>

          {/* Mobile Activity Audit Cards */}
          <div className="sm:hidden space-y-2.5">
            {filteredActivity.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-3 space-y-1.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-400">
                      {EVENT_LABELS[log.eventType]} · {log.module}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {log.userName} ({log.userEmail})
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] tabular-nums text-slate-400">
                      {formatDateTime(log.createdAtMs)}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleDeleteLog(log.id)}
                      title="Delete log entry"
                      aria-label="Delete log entry"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="text-slate-800 dark:text-slate-200">{log.summary}</div>
                {log.metadata && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 break-words">
                    {log.metadata}
                  </div>
                )}
              </div>
            ))}
            {filteredActivity.length === 0 && (
              <p className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                No activity logs match your current filters.
              </p>
            )}
          </div>

          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-3 font-semibold">Timestamp</th>
                  <th className="py-2.5 pr-3 font-semibold">Learner</th>
                  <th className="py-2.5 pr-3 font-semibold">Event</th>
                  <th className="py-2.5 pr-3 font-semibold">Module</th>
                  <th className="py-2.5 pr-3 font-semibold">What Happened</th>
                  <th className="py-2.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {filteredActivity.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums text-slate-500 dark:text-slate-400">
                      {formatDateTime(log.createdAtMs)}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {log.userName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {log.userEmail}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap font-medium text-cyan-600 dark:text-cyan-400">
                      {EVENT_LABELS[log.eventType]}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                      {log.module}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="text-slate-800 dark:text-slate-200">{log.summary}</div>
                      {log.metadata && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {log.metadata}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleDeleteLog(log.id)}
                        title="Delete log entry"
                        aria-label="Delete log entry"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredActivity.length === 0 && (
              <p className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                No activity logs match your current filters.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ADMIN ROLE MANAGEMENT */}
      {/* TAB 3: LEARNER FEEDBACK INBOX */}
      {activeTab === 'feedback' && (
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyan-500" />
                Learner Feedback Inbox
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {feedbackList.filter((f) => f.status === 'open').length} open ·{' '}
                {feedbackList.filter((f) => f.status === 'reviewed').length} reviewed ·{' '}
                {feedbackList.filter((f) => f.status === 'resolved').length} resolved
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-auto">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={feedbackSearch}
                  onChange={(e) => setFeedbackSearch(e.target.value)}
                  placeholder="Search user, subject, message..."
                  aria-label="Search feedback submissions"
                  className="min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100 w-full sm:w-60 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <select
                value={feedbackStatusFilter}
                onChange={(e) =>
                  setFeedbackStatusFilter(e.target.value as 'all' | FeedbackStatus)
                }
                aria-label="Filter feedback by status"
                className="w-full sm:w-auto min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="reviewed">Reviewed</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          {filteredFeedback.length === 0 ? (
            <p className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
              No feedback submissions match your current filters.
            </p>
          ) : (
            <div className="space-y-3.5">
              {filteredFeedback.map((item) => {
                const draft = feedbackDrafts[item.feedbackId] ?? {
                  status: item.status,
                  adminReply: item.adminReply,
                };
                const saving = savingFeedbackId === item.feedbackId;
                const deleting = deletingFeedbackId === item.feedbackId;
                const confirmingDelete = confirmDeleteFeedbackId === item.feedbackId;
                const hasChanges =
                  draft.status !== item.status ||
                  draft.adminReply.trim() !== item.adminReply.trim();

                return (
                  <article
                    key={item.feedbackId}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium uppercase text-slate-700 dark:text-slate-300">
                            {item.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md border font-semibold ${
                              item.status === 'resolved'
                                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                : item.status === 'reviewed'
                                  ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                                  : 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {item.status}
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3 h-3 ${
                                  s <= item.rating
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-300 dark:text-slate-700'
                                }`}
                              />
                            ))}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                          {item.subject}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.userName} ({item.userEmail}) ·{' '}
                          <span className="tabular-nums">{formatDateTime(item.createdAtMs)}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {confirmingDelete ? (
                          <>
                            <button
                              type="button"
                              disabled={deleting}
                              onClick={() => void handleDeleteFeedback(item.feedbackId)}
                              className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold disabled:opacity-50"
                            >
                              {deleting ? 'Deleting...' : 'Confirm Delete'}
                            </button>
                            <button
                              type="button"
                              disabled={deleting}
                              onClick={() => setConfirmDeleteFeedbackId(null)}
                              className="px-2 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteFeedbackId(item.feedbackId)}
                            title="Delete feedback"
                            aria-label={`Delete feedback ${item.subject}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words leading-relaxed bg-white/70 dark:bg-[#070b1a]/80 rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                      {item.message}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-1">
                      <div className="md:col-span-3 space-y-1">
                        <label
                          htmlFor={`fb-status-${item.feedbackId}`}
                          className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                        >
                          Status
                        </label>
                        <select
                          id={`fb-status-${item.feedbackId}`}
                          value={draft.status}
                          onChange={(e) =>
                            setFeedbackDrafts((prev) => {
                              const current = prev[item.feedbackId] ?? {
                                status: item.status,
                                adminReply: item.adminReply,
                              };
                              return {
                                ...prev,
                                [item.feedbackId]: {
                                  ...current,
                                  status: e.target.value as FeedbackStatus,
                                },
                              };
                            })
                          }
                          className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-800 dark:text-slate-100"
                        >
                          <option value="open">Open</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>

                      <div className="md:col-span-7 space-y-1">
                        <label
                          htmlFor={`fb-reply-${item.feedbackId}`}
                          className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                        >
                          Admin Reply (visible to learner)
                        </label>
                        <input
                          id={`fb-reply-${item.feedbackId}`}
                          type="text"
                          maxLength={FEEDBACK_MAX_REPLY}
                          value={draft.adminReply}
                          onChange={(e) =>
                            setFeedbackDrafts((prev) => {
                              const current = prev[item.feedbackId] ?? {
                                status: item.status,
                                adminReply: item.adminReply,
                              };
                              return {
                                ...prev,
                                [item.feedbackId]: {
                                  ...current,
                                  adminReply: e.target.value,
                                },
                              };
                            })
                          }
                          placeholder="Write a helpful response..."
                          className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <button
                          type="button"
                          disabled={saving || !hasChanges}
                          onClick={() => void handleSaveFeedbackResponse(item)}
                          className="w-full min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-2 text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                        >
                          {saving ? 'Saving...' : 'Save Reply'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ADMIN SNAKE GAME */}
      {activeTab === 'snake' && <AdminSnakeGame userId={user.uid} />}

      {/* TAB 5: ADMIN ROLE MANAGEMENT */}
      {activeTab === 'rbac' && (
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-cyan-500" />
              Role-Based Access Control (Admins)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              The primary workspace owner ({PRIMARY_ADMIN_EMAIL}) is permanently authorized. Grant or revoke delegated admin privileges to verified learners below.
            </p>
          </div>

          <div className="space-y-2.5">
            {users.map((u) => {
              const isPrimary = u.email.toLowerCase() === PRIMARY_ADMIN_EMAIL;
              const hasGrant = adminUidSet.has(u.uid);
              const busy = rbacBusyUid === u.uid;
              return (
                <div
                  key={u.uid}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {u.displayName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {u.email} · {isPrimary ? 'Primary Owner Admin' : hasGrant ? 'Delegated Admin' : 'Standard Learner'}
                    </div>
                  </div>

                  {isPrimary ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      <BookOpen className="w-3.5 h-3.5" />
                      Bootstrapped Owner
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleAdminRole(u)}
                      className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                        hasGrant
                          ? 'border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20'
                          : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                      }`}
                    >
                      {hasGrant ? <ShieldOff className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                      {busy ? 'Updating...' : hasGrant ? 'Revoke Admin' : 'Grant Admin'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
