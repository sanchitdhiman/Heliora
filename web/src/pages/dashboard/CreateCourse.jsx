import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ArrowLeft, Plus, Loader2, BookOpen, Trash2, GripVertical } from 'lucide-react';
import toast from 'react-hot-toast';

const CreateCourse = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', subject: '', difficulty: 'beginner', tags: '' });
  const [modules, setModules] = useState([]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addModule = () => {
    setModules([...modules, { title: '', description: '', content: [], _tempId: Date.now() }]);
  };

  const updateModule = (index, field, value) => {
    const updated = [...modules];
    updated[index][field] = value;
    setModules(updated);
  };

  const removeModule = (index) => {
    setModules(modules.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.subject) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const courseData = {
        ...form,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      };
      const { data } = await api.post('/courses', courseData);
      const courseId = data.course._id;

      // Add modules sequentially
      for (const mod of modules) {
        if (mod.title) {
          await api.post(`/courses/${courseId}/modules`, {
            title: mod.title,
            description: mod.description,
          });
        }
      }

      toast.success('Course created successfully!');
      navigate(`/dashboard/courses/${courseId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft size={18} /> Back
      </button>

      <div className="mb-8 animate-fadeInUp">
        <h1 className="text-2xl font-display font-bold text-white">Create New Course</h1>
        <p className="text-slate-400 mt-1">Build an engaging course for your students</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="glass-card p-6 space-y-5 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <BookOpen size={18} className="text-primary-400" /> Course Details
          </h2>

          <div>
            <label htmlFor="course-title" className="input-label">Course Title *</label>
            <input id="course-title" name="title" value={form.title} onChange={handleChange} className="input" placeholder="e.g. Complete Python Bootcamp" required />
          </div>

          <div>
            <label htmlFor="course-desc" className="input-label">Description *</label>
            <textarea id="course-desc" name="description" value={form.description} onChange={handleChange} className="input min-h-[120px] resize-y" placeholder="Describe what students will learn..." required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="course-subject" className="input-label">Subject *</label>
              <input id="course-subject" name="subject" value={form.subject} onChange={handleChange} className="input" placeholder="e.g. Programming" required />
            </div>
            <div>
              <label htmlFor="course-difficulty" className="input-label">Difficulty</label>
              <select id="course-difficulty" name="difficulty" value={form.difficulty} onChange={handleChange} className="input select">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="course-tags" className="input-label">Tags (comma-separated)</label>
            <input id="course-tags" name="tags" value={form.tags} onChange={handleChange} className="input" placeholder="python, programming, web" />
          </div>
        </div>

        {/* Modules */}
        <div className="glass-card p-6 space-y-4 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Course Modules</h2>
            <button type="button" onClick={addModule} className="btn btn-secondary btn-sm">
              <Plus size={14} /> Add Module
            </button>
          </div>

          {modules.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-white/10 rounded-xl">
              <p className="text-sm text-slate-500">No modules yet. Add modules to structure your course.</p>
              <button type="button" onClick={addModule} className="btn btn-ghost btn-sm mt-3">
                <Plus size={14} /> Add First Module
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {modules.map((mod, idx) => (
                <div key={mod._tempId} className="p-4 rounded-xl bg-surface-800/50 border border-white/5 animate-fadeIn">
                  <div className="flex items-start gap-3">
                    <div className="mt-2 text-slate-600 cursor-grab">
                      <GripVertical size={16} />
                    </div>
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-lg bg-primary-600/20 flex items-center justify-center text-xs font-bold text-primary-400">{idx + 1}</span>
                        <input
                          value={mod.title}
                          onChange={(e) => updateModule(idx, 'title', e.target.value)}
                          className="input flex-1"
                          placeholder="Module title"
                        />
                      </div>
                      <textarea
                        value={mod.description}
                        onChange={(e) => updateModule(idx, 'description', e.target.value)}
                        className="input min-h-[60px] resize-y text-sm"
                        placeholder="Module description (optional)"
                      />
                    </div>
                    <button type="button" onClick={() => removeModule(idx)} className="p-2 text-slate-600 hover:text-danger-400 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3 justify-end animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg">
            {loading ? <Loader2 size={18} className="animate-spin" /> : (
              <><Plus size={16} /> Create Course</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCourse;
