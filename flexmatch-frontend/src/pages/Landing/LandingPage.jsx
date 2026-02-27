import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Zap, Brain, BarChart3, Users, Building2, ChevronRight, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

// ── Local assets ──
import logoImg from '../../assets/images/logo.png';
import heroImg from '../../assets/images/hero-gym.jpg';
import featuresBg from '../../assets/images/features-gym.jpg';
import howItWorksBg from '../../assets/images/auth-gym.jpg';

const LandingPage = () => {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  // ── Data ──
  const features = [
    {
      icon: <Brain size={28} />,
      title: 'AI Recommendations',
      desc: 'Personalized gym and class suggestions powered by machine learning, based on your fitness goals, location, and schedule preferences.',
      badge: '✦ Smart Match',
    },
    {
      icon: <BarChart3 size={28} />,
      title: 'Revenue Forecasting',
      desc: 'AI-driven revenue predictions help gym owners plan capacity, staffing, and promotions weeks in advance with high accuracy.',
      badge: '✦ AI Analytics',
    },
    {
      icon: <Zap size={28} />,
      title: 'Peak Hour Prediction',
      desc: 'Real-time occupancy tracking combined with AI predictions tells clients the best time to visit and helps owners optimize capacity.',
      badge: '✦ Live Intelligence',
    },
  ];

  const roles = [
    {
      icon: <Users size={32} />,
      role: 'Client',
      desc: 'Browse gyms, book classes, track your fitness journey, and get AI-powered recommendations tailored to your goals.',
      actions: ['Discover gyms', 'Book sessions', 'AI chat support', 'Track progress'],
      cta: 'Join as Client',
      featured: false,
    },
    {
      icon: <Building2 size={32} />,
      role: 'Gym Owner',
      desc: 'List your gym, manage services and reservations, monitor revenue, and grow your business with AI insights.',
      actions: ['List your gym', 'Manage bookings', 'Revenue analytics', 'AI forecasting'],
      cta: 'Register Gym',
      featured: true,
    },
  ];

  // ── Styles ──
  const bg = isDark ? '#0A0A0A' : '#F0F2F5';
  const textPrimary = isDark ? '#FFFFFF' : '#111111';
  const textSecondary = isDark ? '#A0A0A0' : '#6B7280';
  const cardBg = isDark ? '#1A1A1A' : '#FFFFFF';
  const cardBorder = isDark ? '#2E2E2E' : '#E0E4EA';

  return (
    <div className="min-h-screen" style={{ background: bg, color: textPrimary }}>

      {/* ── Pill Navbar ── */}
      <nav
        className="fixed z-50 flex items-center justify-between px-5 py-3 rounded-full"
        style={{
          top: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 48px)',
          maxWidth: '860px',
          background: isDark ? 'rgba(10,10,10,0.88)' : 'rgba(255,255,255,0.92)',
          border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.1)',
          backdropFilter: 'blur(20px)',
          boxShadow: isDark
            ? '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(227,0,15,0.08)'
            : '0 4px 24px rgba(0,0,0,0.12)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <img
            src={logoImg}
            alt="FlexMatch"
            className="w-8 h-8 object-contain"
            style={{ filter: 'drop-shadow(0 0 8px rgba(227,0,15,0.5))' }}
          />
          <span className="font-bold tracking-wide" style={{ color: textPrimary }}>FlexMatch</span>
        </div>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-6">
          {[['#features', 'Features'], ['#how-it-works', 'How it works']].map(([href, label]) => (
            <a
              key={label}
              href={href}
              className="text-sm transition-colors duration-200"
              style={{ color: textSecondary }}
              onMouseEnter={e => (e.currentTarget.style.color = textPrimary)}
              onMouseLeave={e => (e.currentTarget.style.color = textSecondary)}
            >
              {label}
            </a>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Dark/Light Toggle */}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200"
            style={{
              background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
              color: textSecondary,
            }}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {/* Login */}
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
            style={{ background: '#E3000F', color: '#FFFFFF', boxShadow: '0 0 16px rgba(227,0,15,0.3)' }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-1px)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            Login
          </button>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden" style={{ minHeight: '100vh' }}>
        {/* Background photo */}
        <div className="absolute inset-0">
          <img src={heroImg} alt="Gym" className="w-full h-full object-cover" />
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? 'linear-gradient(135deg, rgba(10,10,10,0.85) 0%, rgba(10,10,10,0.55) 50%, rgba(10,10,10,0.9) 100%)'
                : 'linear-gradient(135deg, rgba(240,242,245,0.7) 0%, rgba(240,242,245,0.4) 50%, rgba(240,242,245,0.75) 100%)',
            }}
          />
        </div>

        {/* Red glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(227,0,15,0.18) 0%, transparent 70%)' }}
        />

        {/* Hero content */}
        <div className="relative max-w-5xl mx-auto px-6 pt-40 pb-28 md:pt-52 md:pb-40 text-center">
          {/* Logo */}
          <div className="flex items-center justify-center mb-8">
            <img
              src={logoImg}
              alt="FlexMatch"
              className="w-20 h-20 object-contain"
              style={{ filter: 'drop-shadow(0 0 28px rgba(227,0,15,0.7))' }}
            />
          </div>

          {/* AI badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-sm"
            style={{ background: 'rgba(227,0,15,0.12)', border: '1px solid rgba(227,0,15,0.35)', color: '#E3000F' }}
          >
            <Sparkles size={14} />
            <span>AI-Powered Gym Management Platform</span>
          </div>

          {/* Massive headline */}
          <h1 className="text-6xl md:text-8xl font-black mb-6 leading-none tracking-tight text-white">
            Train Smarter.<br />
            <span style={{ color: '#E3000F', textShadow: '0 0 40px rgba(227,0,15,0.4)' }}>Manage Better.</span>
          </h1>

          <p className="text-lg md:text-xl mb-10 max-w-2xl mx-auto text-white" style={{ opacity: 0.75 }}>
            FlexMatch connects gym owners and fitness enthusiasts across Tunisia through AI-powered
            recommendations, smart scheduling, and real-time analytics.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-4 rounded-full text-white font-semibold transition-all duration-200 flex items-center gap-2 justify-center"
              style={{ background: '#E3000F', boxShadow: '0 0 24px rgba(227,0,15,0.5)' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              Get Started Free
              <ChevronRight size={18} />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-4 rounded-full font-semibold transition-all duration-200 text-white"
              style={{ border: '1px solid rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
            >
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section id="features" className="py-24 relative overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0">
          <img
            src={featuresBg}
            alt=""
            className="w-full h-full object-cover"
            style={{ opacity: isDark ? 0.07 : 0.04 }}
          />
          <div className="absolute inset-0" style={{ background: isDark ? 'rgba(10,10,10,0.92)' : 'rgba(240,242,245,0.94)' }} />
        </div>

        <div className="relative max-w-6xl mx-auto px-6">
          {/* Header */}
          <div className="text-center mb-16">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm mb-4"
              style={{ background: 'rgba(227,0,15,0.1)', border: '1px solid rgba(227,0,15,0.3)', color: '#E3000F' }}
            >
              <Sparkles size={12} />
              AI-Powered Features
            </div>
            <h2 className="text-4xl font-bold mb-4" style={{ color: textPrimary }}>
              Built for the Future of Fitness
            </h2>
            <p style={{ color: textSecondary }}>Intelligent tools that adapt to your needs</p>
          </div>

          {/* Feature cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="p-6 rounded-2xl transition-all duration-300 cursor-default"
                style={{ background: cardBg, border: `1px solid ${cardBorder}`, boxShadow: isDark ? 'none' : '0 2px 12px rgba(0,0,0,0.06)' }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = '#E3000F';
                  e.currentTarget.style.boxShadow = '0 0 24px rgba(227,0,15,0.12)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = cardBorder;
                  e.currentTarget.style.boxShadow = isDark ? 'none' : '0 2px 12px rgba(0,0,0,0.06)';
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: 'rgba(227,0,15,0.15)', color: '#E3000F' }}
                >
                  {f.icon}
                </div>
                <div
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs mb-3"
                  style={{ background: 'rgba(227,0,15,0.1)', color: '#E3000F' }}
                >
                  {f.badge}
                </div>
                <h3 className="font-semibold text-lg mb-2" style={{ color: textPrimary }}>{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section
        id="how-it-works"
        className="py-24 relative overflow-hidden"
        style={{ borderTop: `1px solid ${cardBorder}` }}
      >
        <div className="absolute inset-0">
          <img
            src={howItWorksBg}
            alt=""
            className="w-full h-full object-cover"
            style={{ opacity: isDark ? 0.12 : 0.06 }}
          />
          <div className="absolute inset-0" style={{ background: isDark ? 'rgba(10,10,10,0.88)' : 'rgba(240,242,245,0.93)' }} />
        </div>

        <div className="relative max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4" style={{ color: textPrimary }}>Two Portals, One Platform</h2>
            <p style={{ color: textSecondary }}>Designed for every stakeholder in the fitness ecosystem</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {roles.map((card) => (
              <div
                key={card.role}
                className="p-6 rounded-2xl flex flex-col transition-all duration-300"
                style={{
                  background: card.featured ? cardBg : (isDark ? '#111111' : '#F8F9FB'),
                  border: `1px solid ${card.featured ? '#E3000F' : cardBorder}`,
                  boxShadow: card.featured ? '0 0 36px rgba(227,0,15,0.18)' : 'none',
                }}
              >
                {card.featured && (
                  <div
                    className="text-xs font-medium px-2.5 py-1 rounded-full mb-4 self-start"
                    style={{ background: '#E3000F', color: '#FFFFFF' }}
                  >
                    Most Popular
                  </div>
                )}
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                  style={{
                    background: card.featured ? 'rgba(227,0,15,0.2)' : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'),
                    color: card.featured ? '#E3000F' : textPrimary,
                  }}
                >
                  {card.icon}
                </div>
                <h3 className="font-bold text-xl mb-2" style={{ color: textPrimary }}>{card.role}</h3>
                <p className="text-sm mb-4 flex-1" style={{ color: textSecondary }}>{card.desc}</p>
                <ul className="space-y-1.5 mb-6">
                  {card.actions.map((a) => (
                    <li key={a} className="flex items-center gap-2 text-sm" style={{ color: textSecondary }}>
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#E3000F' }} />
                      {a}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => navigate('/register')}
                  className="w-full py-3 rounded-xl font-medium text-sm transition-all duration-200"
                  style={
                    card.featured
                      ? { background: '#E3000F', color: '#FFFFFF' }
                      : { border: `1px solid ${textPrimary}`, color: textPrimary, background: 'transparent' }
                  }
                  onMouseEnter={e => {
                    if (!card.featured) e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
                  }}
                  onMouseLeave={e => {
                    if (!card.featured) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  {card.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section
        className="py-20 mx-6 mb-12 rounded-2xl relative overflow-hidden"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, #1A0A0A 0%, #1A1A1A 100%)'
            : 'linear-gradient(135deg, #FFF0F0 0%, #FFF8F8 100%)',
          border: '1px solid rgba(227,0,15,0.3)',
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(227,0,15,0.12) 0%, transparent 60%)' }}
        />
        <div className="relative text-center px-6">
          <h2 className="text-4xl font-black mb-4" style={{ color: textPrimary }}>
            Ready to <span style={{ color: '#E3000F' }}>FlexMatch?</span>
          </h2>
          <p className="mb-8 max-w-xl mx-auto" style={{ color: textSecondary }}>
            Join gym owners and fitness enthusiasts already using FlexMatch to achieve their goals across Tunisia.
          </p>
          <button
            onClick={() => navigate('/register')}
            className="px-10 py-4 rounded-full text-white font-bold transition-all duration-200"
            style={{ background: '#E3000F', boxShadow: '0 0 30px rgba(227,0,15,0.4)' }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            Get Started — It's Free
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t py-8 px-6 text-center" style={{ borderColor: cardBorder }}>
        <div className="flex items-center justify-center gap-2 mb-3">
          <img
            src={logoImg}
            alt="FlexMatch"
            className="w-7 h-7 object-contain"
            style={{ filter: 'drop-shadow(0 0 6px rgba(227,0,15,0.35))' }}
          />
          <span className="font-bold" style={{ color: textPrimary }}>FlexMatch</span>
        </div>
        <p className="text-sm mb-4" style={{ color: textSecondary }}>© 2025 FlexMatch Tunisia. All rights reserved.</p>

        {/* Subtle admin link */}
        <button
          onClick={() => navigate('/admin')}
          className="text-xs transition-colors px-3 py-1.5 rounded-full"
          style={{ color: isDark ? '#3A3A3A' : '#C0C0C0', border: `1px solid ${isDark ? '#2A2A2A' : '#E0E0E0'}`, background: 'transparent' }}
          onMouseEnter={e => { e.currentTarget.style.color = '#E3000F'; e.currentTarget.style.borderColor = 'rgba(227,0,15,0.3)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = isDark ? '#3A3A3A' : '#C0C0C0'; e.currentTarget.style.borderColor = isDark ? '#2A2A2A' : '#E0E0E0'; }}
        >
          Admin Portal
        </button>
      </footer>
    </div>
  );
};

export default LandingPage;
