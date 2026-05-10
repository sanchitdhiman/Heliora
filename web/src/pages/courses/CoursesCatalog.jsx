import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Search, Filter, BookOpen, Clock, Users, Star, Loader2, ChevronDown } from 'lucide-react';

const CoursesCatalog = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ difficulty: '', subject: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page, limit: 12 });
        if (search) params.append('search', search);
        if (filters.difficulty) params.append('difficulty', filters.difficulty);
        if (filters.subject) params.append('subject', filters.subject);

        const { data } = await api.get(`/courses?${params}`);
        setCourses(data.courses || []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        console.error('Fetch courses error:', err);
      } finally {
        setLoading(false);
      }
    };
    const debounce = setTimeout(fetchCourses, 300);
    return () => clearTimeout(debounce);
  }, [search, filters, page]);

  const difficultyColors = {
    beginner: 'badge-success',
    intermediate: 'badge-warning',
    advanced: 'badge-danger',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8 animate-fadeInUp">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
          Explore <span className="gradient-text">Courses</span>
        </h1>
        <p className="text-slate-400 mt-1">Discover courses from expert instructors</p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input pl-10"
            placeholder="Search courses..."
            id="course-search"
          />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="btn btn-secondary">
          <Filter size={16} /> Filters <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {showFilters && (
        <div className="glass-card p-4 mb-6 flex flex-wrap gap-4 animate-fadeIn">
          <div>
            <label className="input-label">Difficulty</label>
            <select
              value={filters.difficulty}
              onChange={(e) => { setFilters({ ...filters, difficulty: e.target.value }); setPage(1); }}
              className="input select w-48"
              id="filter-difficulty"
            >
              <option value="">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="input-label">Subject</label>
            <input
              type="text"
              value={filters.subject}
              onChange={(e) => { setFilters({ ...filters, subject: e.target.value }); setPage(1); }}
              className="input w-48"
              placeholder="e.g. Python"
              id="filter-subject"
            />
          </div>
          <button onClick={() => { setFilters({ difficulty: '', subject: '' }); setPage(1); }} className="btn btn-ghost btn-sm self-end">
            Clear Filters
          </button>
        </div>
      )}

      {/* Course Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-card p-5 space-y-4">
              <div className="skeleton h-40 rounded-lg"></div>
              <div className="skeleton h-5 w-3/4"></div>
              <div className="skeleton h-4 w-full"></div>
              <div className="skeleton h-4 w-2/3"></div>
            </div>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-primary-600/15 flex items-center justify-center mx-auto mb-4">
            <BookOpen size={28} className="text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No courses found</h3>
          <p className="text-sm text-slate-400">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {courses.map((course) => (
            <Link key={course._id} to={`/courses/${course._id}`} className="glass-card overflow-hidden group">
              {/* Thumbnail */}
              <div className="relative h-44 bg-gradient-to-br from-primary-900 to-accent-900 overflow-hidden">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen size={48} className="text-primary-600/50" />
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <span className={`badge ${difficultyColors[course.difficulty]}`}>
                    {course.difficulty}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-primary-400 font-medium">{course.subject}</span>
                </div>
                <h3 className="font-semibold text-white line-clamp-1 group-hover:text-primary-300 transition-colors">{course.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-2">{course.description}</p>

                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/5">
                  <div className="avatar avatar-sm">
                    {course.teacher?.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-xs text-slate-400 flex-1">{course.teacher?.name}</span>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Users size={12} /> {course.enrollmentCount}</span>
                    <span className="flex items-center gap-1"><BookOpen size={12} /> {course.modules?.length || 0}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                p === page ? 'bg-primary-600 text-white' : 'bg-surface-700 text-slate-400 hover:bg-surface-600'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CoursesCatalog;
