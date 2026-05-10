import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen, Users, Award, Zap, ArrowRight, Play,
  GraduationCap, BarChart3, Globe, Shield, Sparkles, Rocket
} from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    { icon: BookOpen, title: 'Interactive Courses', desc: 'Rich multimedia content with videos, documents, and hands-on exercises', color: '#6366f1' },
    { icon: BarChart3, title: 'Real-Time Analytics', desc: 'Track progress with live dashboards and detailed performance metrics', color: '#8b5cf6' },
    { icon: Award, title: 'Gamification', desc: 'Earn badges, track streaks, and celebrate milestones as you learn', color: '#f59e0b' },
    { icon: Globe, title: 'Cross-Platform', desc: 'Seamless experience across web and mobile devices', color: '#10b981' },
    { icon: Shield, title: 'Enterprise Security', desc: 'JWT authentication, encrypted data, and role-based access control', color: '#ef4444' },
    { icon: Zap, title: 'Lightning Fast', desc: 'Optimized performance with lazy loading and intelligent caching', color: '#06b6d4' },
  ];

  const stats = [
    { value: '10K+', label: 'Active Learners' },
    { value: '500+', label: 'Expert Courses' },
    { value: '98%', label: 'Satisfaction Rate' },
    { value: '50+', label: 'Countries' },
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 pt-16">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-[120px] animate-float"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-600/15 rounded-full blur-[100px] animate-float" style={{ animationDelay: '-3s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-900/10 rounded-full blur-[150px]"></div>
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(rgba(99,102,241,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.3) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}></div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-600/15 border border-primary-500/20 text-primary-300 text-sm font-medium mb-8 animate-fadeInUp">
            <Sparkles size={14} />
            <span>The Future of Learning is Here</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold leading-tight mb-6 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            <span className="text-white">Learn Without</span>
            <br />
            <span className="gradient-text">Boundaries</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            A professional-grade learning platform where teachers create immersive courses
            and students unlock their potential with real-time progress tracking and gamification.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="btn btn-primary btn-lg group"
            >
              <Rocket size={18} />
              {isAuthenticated ? 'Go to Dashboard' : 'Start Learning Free'}
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/courses" className="btn btn-secondary btn-lg group">
              <Play size={16} />
              Explore Courses
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-3xl sm:text-4xl font-display font-bold gradient-text">{value}</div>
                <div className="text-sm text-slate-400 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-slate-600 flex items-start justify-center p-1">
            <div className="w-1.5 h-3 bg-primary-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
              Everything You Need to <span className="gradient-text">Excel</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Built with cutting-edge technology to deliver a seamless learning experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="glass-card p-6 group cursor-default">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{ background: `${color}20`, color }}
                >
                  <Icon size={24} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: Users, title: 'Create Your Account', desc: 'Sign up as a teacher or student in seconds with our streamlined onboarding.' },
              { step: '02', icon: BookOpen, title: 'Explore & Enroll', desc: 'Browse our curated course catalog and enroll in courses that match your goals.' },
              { step: '03', icon: GraduationCap, title: 'Learn & Achieve', desc: 'Complete modules, earn badges, and track your progress in real-time.' },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative text-center group">
                <div className="text-6xl font-display font-bold text-primary-900/40 mb-4 group-hover:text-primary-800/60 transition-colors">{step}</div>
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-600 to-accent-600 flex items-center justify-center mx-auto mb-5 shadow-lg group-hover:shadow-primary-500/30 transition-shadow group-hover:scale-105 transition-transform">
                  <Icon size={28} className="text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-600/10 to-accent-600/5"></div>
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
                Ready to Transform Your Learning?
              </h2>
              <p className="text-slate-400 max-w-lg mx-auto mb-8">
                Join thousands of learners and educators on Heliora. Start your journey today.
              </p>
              <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary btn-lg group">
                {isAuthenticated ? 'Go to Dashboard' : 'Get Started for Free'}
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <span className="text-white font-bold">H</span>
            </div>
            <span className="font-display font-bold gradient-text">Heliora</span>
          </div>
          <p className="text-sm text-slate-500">© {new Date().getFullYear()} Heliora. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">Privacy</a>
            <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">Terms</a>
            <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
