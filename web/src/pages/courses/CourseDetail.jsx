import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  BookOpen, Clock, Users, Award, ChevronDown, ChevronRight,
  Play, FileText, PenTool, Loader2, CheckCircle2, ArrowLeft, User
} from 'lucide-react';
import toast from 'react-hot-toast';

const CourseDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [expandedModules, setExpandedModules] = useState({});

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const { data } = await api.get(`/courses/${id}`);
        setCourse(data.course);
        setEnrollment(data.enrollment);
        // Auto-expand first module
        if (data.course?.modules?.[0]) {
          setExpandedModules({ [data.course.modules[0]._id]: true });
        }
      } catch (err) {
        toast.error('Course not found');
        navigate('/courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setEnrolling(true);
    try {
      const { data } = await api.post(`/enrollments/${id}`);
      setEnrollment(data.enrollment);
      toast.success('Successfully enrolled!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Enrollment failed');
    } finally {
      setEnrolling(false);
    }
  };

  const toggleModule = (moduleId) => {
    setExpandedModules(prev => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const contentIcon = (type) => {
    switch (type) {
      case 'video': return <Play size={14} className="text-blue-400" />;
      case 'document': return <FileText size={14} className="text-green-400" />;
      case 'exercise': return <PenTool size={14} className="text-amber-400" />;
      default: return <FileText size={14} className="text-slate-400" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (!course) return null;

  const totalContent = course.modules?.reduce((sum, m) => sum + (m.content?.length || 0), 0) || 0;
  const completedContent = enrollment?.completedContent?.length || 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Back button */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft size={18} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Hero */}
          <div className="glass-card overflow-hidden animate-fadeInUp">
            <div className="relative h-56 bg-gradient-to-br from-primary-900 to-accent-900">
              {course.thumbnail ? (
                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen size={64} className="text-primary-600/40" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-surface-900/90 via-transparent"></div>
              <div className="absolute bottom-4 left-6 right-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge badge-primary">{course.subject}</span>
                  <span className={`badge ${
                    course.difficulty === 'beginner' ? 'badge-success' :
                    course.difficulty === 'intermediate' ? 'badge-warning' : 'badge-danger'
                  }`}>{course.difficulty}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">{course.title}</h1>
              </div>
            </div>
            <div className="p-6">
              <p className="text-slate-400 leading-relaxed">{course.description}</p>

              {/* Progress (if enrolled) */}
              {enrollment && (
                <div className="mt-6 p-4 rounded-xl bg-surface-800/50 border border-white/5">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-slate-300 font-medium">Your Progress</span>
                    <span className="font-bold text-primary-400">{enrollment.progress}%</span>
                  </div>
                  <div className="progress-bar h-3">
                    <div className="progress-fill" style={{ width: `${enrollment.progress}%` }}></div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">{completedContent} of {totalContent} items completed</p>
                </div>
              )}
            </div>
          </div>

          {/* Course Modules */}
          <div className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-xl font-display font-semibold text-white mb-4">
              Course Content
              <span className="text-sm text-slate-400 font-normal ml-2">({course.modules?.length || 0} modules, {totalContent} items)</span>
            </h2>

            <div className="space-y-3">
              {course.modules?.sort((a, b) => a.order - b.order).map((module, idx) => {
                const isExpanded = expandedModules[module._id];
                const moduleCompleted = enrollment?.completedModules?.find(m => m.moduleId === module._id);

                return (
                  <div key={module._id} className="glass-card overflow-hidden">
                    <button
                      onClick={() => toggleModule(module._id)}
                      className="w-full flex items-center gap-3 p-4 text-left hover:bg-white/3 transition-colors"
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                        moduleCompleted ? 'bg-success-500/20 text-success-400' : 'bg-surface-600 text-slate-400'
                      }`}>
                        {moduleCompleted ? <CheckCircle2 size={16} /> : idx + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-white text-sm">{module.title}</h3>
                        {module.description && <p className="text-xs text-slate-500 mt-0.5">{module.description}</p>}
                      </div>
                      <span className="text-xs text-slate-500">{module.content?.length || 0} items</span>
                      {isExpanded ? <ChevronDown size={16} className="text-slate-500" /> : <ChevronRight size={16} className="text-slate-500" />}
                    </button>

                    {isExpanded && module.content?.length > 0 && (
                      <div className="border-t border-white/5 px-4 py-2">
                        {module.content.sort((a, b) => a.order - b.order).map((content) => {
                          const isComplete = enrollment?.completedContent?.find(c => c.contentId === content._id);
                          return (
                            <div key={content._id} className="flex items-center gap-3 py-2.5 px-2 rounded-lg hover:bg-white/3 transition-colors">
                              {contentIcon(content.type)}
                              <span className={`text-sm flex-1 ${isComplete ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                                {content.title}
                              </span>
                              {content.duration > 0 && (
                                <span className="text-xs text-slate-600">{content.duration} min</span>
                              )}
                              {isComplete && <CheckCircle2 size={14} className="text-success-400" />}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          {/* Enroll Card */}
          <div className="glass-card p-6 sticky top-24">
            {!enrollment ? (
              <>
                <button
                  onClick={handleEnroll}
                  disabled={enrolling || user?.role === 'teacher'}
                  className="btn btn-primary w-full btn-lg mb-4"
                >
                  {enrolling ? <Loader2 size={18} className="animate-spin" /> : 'Enroll Now — Free'}
                </button>
                {user?.role === 'teacher' && (
                  <p className="text-xs text-slate-500 text-center">Teachers cannot enroll in courses</p>
                )}
              </>
            ) : (
              <button
                onClick={() => navigate(`/learn/${enrollment._id}`)}
                className="btn btn-primary w-full btn-lg mb-4"
              >
                Continue Learning
              </button>
            )}

            <div className="space-y-3 pt-4 border-t border-white/5">
              <div className="flex items-center gap-3 text-sm">
                <BookOpen size={16} className="text-slate-500" />
                <span className="text-slate-400">{course.modules?.length || 0} modules</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock size={16} className="text-slate-500" />
                <span className="text-slate-400">{course.totalDuration || 0} min total</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Users size={16} className="text-slate-500" />
                <span className="text-slate-400">{course.enrollmentCount} students</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Award size={16} className="text-slate-500" />
                <span className="text-slate-400">{course.difficulty}</span>
              </div>
            </div>
          </div>

          {/* Teacher Card */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Instructor</h3>
            <div className="flex items-center gap-3">
              <div className="avatar">
                {course.teacher?.avatar ? (
                  <img src={course.teacher.avatar} alt={course.teacher.name} />
                ) : course.teacher?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-white">{course.teacher?.name}</p>
                <p className="text-xs text-slate-400">{course.teacher?.email}</p>
              </div>
            </div>
            {course.teacher?.bio && (
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">{course.teacher.bio}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
