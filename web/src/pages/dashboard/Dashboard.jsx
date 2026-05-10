import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  BookOpen, Users, Award, TrendingUp, Clock, ArrowRight,
  GraduationCap, Plus, BarChart3, Loader2
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user.role === 'student') {
          const { data } = await api.get('/enrollments/my');
          setEnrollments(data.enrollments || []);
        } else if (user.role === 'teacher') {
          const { data } = await api.get('/courses?teacher=me');
          setMyCourses(data.courses || []);
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.role]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8 animate-fadeInUp">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
          Welcome back, <span className="gradient-text">{user.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-slate-400 mt-1">
          {user.role === 'student'
            ? 'Continue your learning journey'
            : user.role === 'teacher'
              ? 'Manage your courses and students'
              : 'Platform overview and management'
          }
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        {user.role === 'student' ? (
          <>
            <StatCard icon={BookOpen} label="Enrolled Courses" value={enrollments.length} color="#6366f1" />
            <StatCard icon={GraduationCap} label="Completed" value={enrollments.filter(e => e.status === 'completed').length} color="#22c55e" />
            <StatCard icon={TrendingUp} label="Average Progress" value={`${enrollments.length ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length) : 0}%`} color="#8b5cf6" />
            <StatCard icon={Award} label="Badges Earned" value={user.badges?.length || 0} color="#f59e0b" />
          </>
        ) : user.role === 'teacher' ? (
          <>
            <StatCard icon={BookOpen} label="My Courses" value={myCourses.length} color="#6366f1" />
            <StatCard icon={Users} label="Total Students" value={myCourses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0)} color="#22c55e" />
            <StatCard icon={BarChart3} label="Published" value={myCourses.filter(c => c.status === 'published').length} color="#8b5cf6" />
            <StatCard icon={Clock} label="Pending Review" value={myCourses.filter(c => c.status === 'pending').length} color="#f59e0b" />
          </>
        ) : null}
      </div>

      {/* Content Section */}
      {user.role === 'student' && (
        <div className="animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-display font-semibold text-white">My Courses</h2>
            <Link to="/courses" className="btn btn-ghost btn-sm">
              Browse More <ArrowRight size={14} />
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No courses yet"
              desc="Start exploring courses and enroll to begin learning!"
              action={{ label: 'Explore Courses', to: '/courses' }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
              {enrollments.map(({ _id, course, progress, status }) => (
                <Link key={_id} to={`/courses/${course?._id}`} className="glass-card p-5 group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white line-clamp-1 group-hover:text-primary-300 transition-colors">{course?.title}</h3>
                      <p className="text-xs text-slate-400 mt-1">{course?.teacher?.name}</p>
                    </div>
                    <span className={`badge ${status === 'completed' ? 'badge-success' : 'badge-primary'}`}>
                      {status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-4">{course?.description}</p>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Progress</span>
                      <span className="font-semibold text-primary-400">{progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {user.role === 'teacher' && (
        <div className="animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-display font-semibold text-white">My Courses</h2>
            <Link to="/dashboard/create-course" className="btn btn-primary btn-sm">
              <Plus size={16} /> New Course
            </Link>
          </div>

          {myCourses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No courses created"
              desc="Create your first course and start teaching!"
              action={{ label: 'Create Course', to: '/dashboard/create-course' }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
              {myCourses.map((course) => (
                <Link key={course._id} to={`/dashboard/courses/${course._id}`} className="glass-card p-5 group">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-white line-clamp-1 flex-1 group-hover:text-primary-300 transition-colors">{course.title}</h3>
                    <span className={`badge ${
                      course.status === 'published' ? 'badge-success' :
                      course.status === 'pending' ? 'badge-warning' :
                      course.status === 'rejected' ? 'badge-danger' : 'badge-primary'
                    }`}>
                      {course.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-4">{course.description}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Users size={12} /> {course.enrollmentCount} students</span>
                    <span className="flex items-center gap-1"><BookOpen size={12} /> {course.modules?.length || 0} modules</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="glass-card p-5 group cursor-default">
    <div className="flex items-center justify-between mb-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15`, color }}>
        <Icon size={20} />
      </div>
    </div>
    <div className="text-2xl font-display font-bold text-white">{value}</div>
    <div className="text-xs text-slate-400 mt-1">{label}</div>
  </div>
);

const EmptyState = ({ icon: Icon, title, desc, action }) => (
  <div className="glass-card p-12 text-center">
    <div className="w-16 h-16 rounded-2xl bg-primary-600/15 flex items-center justify-center mx-auto mb-4">
      <Icon size={28} className="text-primary-400" />
    </div>
    <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
    <p className="text-sm text-slate-400 mb-6">{desc}</p>
    {action && (
      <Link to={action.to} className="btn btn-primary">
        {action.label} <ArrowRight size={16} />
      </Link>
    )}
  </div>
);

export default Dashboard;
