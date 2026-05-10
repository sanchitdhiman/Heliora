import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Loader2, GraduationCap, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.role);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-accent-600/15 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-primary-600/10 rounded-full blur-[80px]"></div>
      </div>

      <div className="relative w-full max-w-md animate-fadeInUp">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">H</span>
            </div>
          </Link>
          <h1 className="text-2xl font-display font-bold text-white">Create Your Account</h1>
          <p className="text-slate-400 mt-1">Join Heliora and start learning today</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selection */}
            <div>
              <label className="input-label">I want to</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'student', label: 'Learn', icon: GraduationCap, desc: 'Enroll in courses' },
                  { value: 'teacher', label: 'Teach', icon: BookOpen, desc: 'Create courses' },
                ].map(({ value, label, icon: Icon, desc }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm({ ...form, role: value })}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      form.role === value
                        ? 'bg-primary-600/15 border-primary-500/40 shadow-lg shadow-primary-500/10'
                        : 'bg-surface-800 border-white/5 hover:border-white/15'
                    }`}
                  >
                    <Icon size={20} className={form.role === value ? 'text-primary-400' : 'text-slate-500'} />
                    <p className={`text-sm font-semibold mt-2 ${form.role === value ? 'text-white' : 'text-slate-300'}`}>{label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="reg-name" className="input-label">Full Name</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input id="reg-name" name="name" value={form.name} onChange={handleChange} className="input pl-10" placeholder="John Doe" required />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="input-label">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input id="reg-email" name="email" type="email" value={form.email} onChange={handleChange} className="input pl-10" placeholder="you@example.com" required />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="input-label">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="reg-password" name="password" type={showPassword ? 'text' : 'password'}
                  value={form.password} onChange={handleChange} className="input pl-10 pr-10"
                  placeholder="Min. 6 characters" required minLength={6}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1">Must contain at least one number</p>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary w-full btn-lg">
              {loading ? <Loader2 size={18} className="animate-spin" /> : (
                <>Create Account <ArrowRight size={16} /></>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-400 mt-6">
          Already have an account? <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
