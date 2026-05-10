import { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Users, BookOpen, GraduationCap, BarChart3, Check, X,
  Loader2, Search, ChevronLeft, ChevronRight, Trash2, Edit, Eye
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [tab, setTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingCourses, setPendingCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [totalUserPages, setTotalUserPages] = useState(1);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  useEffect(() => {
    if (tab === 'users') fetchUsers();
    if (tab === 'moderation') fetchPendingCourses();
  }, [tab, userSearch, userPage]);

  const fetchAnalytics = async () => {
    try {
      const { data } = await api.get('/admin/analytics');
      setAnalytics(data.analytics);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams({ page: userPage, limit: 10 });
      if (userSearch) params.append('search', userSearch);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.users || []);
      setTotalUserPages(data.totalPages || 1);
    } catch (err) { console.error(err); }
  };

  const fetchPendingCourses = async () => {
    try {
      const { data } = await api.get('/admin/courses/pending');
      setPendingCourses(data.courses || []);
    } catch (err) { console.error(err); }
  };

  const handleModerate = async (courseId, action, reason = '') => {
    try {
      await api.put(`/admin/courses/${courseId}/moderate`, { action, reason });
      toast.success(`Course ${action}d successfully`);
      fetchPendingCourses();
      fetchAnalytics();
    } catch (err) { toast.error('Failed to moderate course'); }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure? This will delete the user and all their data.')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted');
      fetchUsers();
      fetchAnalytics();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete user'); }
  };

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'moderation', label: 'Moderation', icon: BookOpen },
  ];

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">Admin <span className="gradient-text">Dashboard</span></h1>
        <p className="text-slate-400 mt-1">Manage users, moderate content, and view analytics</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 bg-surface-800 p-1 rounded-xl w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === id ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {/* Analytics Tab */}
      {tab === 'analytics' && analytics && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
            <StatCard icon={Users} label="Total Users" value={analytics.users.total} color="#6366f1" sub={`${analytics.users.teachers} teachers · ${analytics.users.students} students`} />
            <StatCard icon={BookOpen} label="Total Courses" value={analytics.courses.total} color="#8b5cf6" sub={`${analytics.courses.published} published`} />
            <StatCard icon={GraduationCap} label="Enrollments" value={analytics.enrollments.total} color="#22c55e" sub={`${analytics.enrollments.completed} completed`} />
            <StatCard icon={BarChart3} label="Pending Review" value={analytics.courses.pending} color="#f59e0b" sub="Courses awaiting approval" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Recent Users</h3>
              <div className="space-y-2">
                {analytics.recentUsers?.map(u => (
                  <div key={u._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/3">
                    <div className="avatar avatar-sm">{u.name?.[0]?.toUpperCase()}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                    <span className="badge badge-primary text-xs">{u.role}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Top Courses</h3>
              <div className="space-y-2">
                {analytics.topCourses?.map(c => (
                  <div key={c._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/3">
                    <div className="w-8 h-8 rounded-lg bg-primary-600/15 flex items-center justify-center"><BookOpen size={14} className="text-primary-400" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{c.title}</p>
                      <p className="text-xs text-slate-500">{c.subject}</p>
                    </div>
                    <span className="text-xs text-slate-400">{c.enrollmentCount} enrolled</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="relative max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={userSearch} onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }} className="input pl-10" placeholder="Search users..." id="admin-user-search" />
          </div>

          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">User</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Role</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Joined</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} className="border-b border-white/3 hover:bg-white/2">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="avatar avatar-sm">{u.name?.[0]?.toUpperCase()}</div>
                          <div><p className="text-white font-medium">{u.name}</p><p className="text-xs text-slate-500">{u.email}</p></div>
                        </div>
                      </td>
                      <td className="py-3 px-4"><span className="badge badge-primary">{u.role}</span></td>
                      <td className="py-3 px-4"><span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td className="py-3 px-4 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 px-4 text-right">
                        <button onClick={() => handleDeleteUser(u._id)} className="p-1.5 text-slate-500 hover:text-danger-400 transition-colors" title="Delete user"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalUserPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
                <button disabled={userPage === 1} onClick={() => setUserPage(p => p - 1)} className="btn btn-ghost btn-sm"><ChevronLeft size={14} /> Prev</button>
                <span className="text-xs text-slate-400">Page {userPage} of {totalUserPages}</span>
                <button disabled={userPage === totalUserPages} onClick={() => setUserPage(p => p + 1)} className="btn btn-ghost btn-sm">Next <ChevronRight size={14} /></button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Moderation Tab */}
      {tab === 'moderation' && (
        <div className="space-y-4 animate-fadeIn">
          {pendingCourses.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <Check size={40} className="text-success-400 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white mb-1">All Clear!</h3>
              <p className="text-sm text-slate-400">No courses pending review</p>
            </div>
          ) : (
            pendingCourses.map(course => (
              <div key={course._id} className="glass-card p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-white">{course.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{course.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-slate-400">by {course.teacher?.name}</span>
                      <span className="badge badge-primary text-xs">{course.subject}</span>
                      <span className="text-xs text-slate-500">{course.modules?.length || 0} modules</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleModerate(course._id, 'approve')} className="btn btn-primary btn-sm"><Check size={14} /> Approve</button>
                    <button onClick={() => {
                      const reason = prompt('Rejection reason:');
                      if (reason !== null) handleModerate(course._id, 'reject', reason);
                    }} className="btn btn-danger btn-sm"><X size={14} /> Reject</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="glass-card p-5">
    <div className="flex items-center gap-3 mb-2">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15`, color }}><Icon size={20} /></div>
    </div>
    <div className="text-2xl font-display font-bold text-white">{value}</div>
    <div className="text-xs text-slate-400 mt-0.5">{label}</div>
    {sub && <div className="text-xs text-slate-600 mt-1">{sub}</div>}
  </div>
);

export default AdminDashboard;
