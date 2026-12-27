import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/features', label: 'Features' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/why-cognivault', label: 'Why CogniVault' },
    { to: '/partnerships', label: 'Partnerships' },
  ];

  const isLoggedIn = !!sessionStorage.getItem('cognivault_user');

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled || mobileOpen ? 'bg-[#080c18]/95 backdrop-blur-xl border-b border-white/5 shadow-xl' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <img src="/logo.jpg" alt="CogniVault Logo" className="w-8 h-8 sm:w-9 sm:h-9 object-contain rounded-xl shadow-lg shadow-indigo-500/20" />
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">CogniVault</span>
        </Link>

        <div className="hidden md:flex items-center gap-2 text-sm">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-4 py-2 rounded-xl transition-all duration-300 ${location.pathname === item.to ? 'text-white font-medium hover:bg-white/5' : 'text-gray-400 font-medium hover:text-white hover:bg-white/5'}`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {isLoggedIn ? (
            <Link to="/dashboard" className="px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-bold text-white bg-indigo-600 border border-indigo-500 rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20 whitespace-nowrap">
              Dashboard &rarr;
            </Link>
          ) : (
            <>
              <Link to="/login" className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-300 whitespace-nowrap">
                Sign In
              </Link>
              <Link to="/login" state={{ mode: 'trial' }} className="hidden sm:inline-flex px-5 py-2 text-sm font-bold text-white bg-white/5 border border-white/20 rounded-xl backdrop-blur-md hover:bg-white/10 hover:border-white/40 transition-all shadow-lg shadow-black/20 whitespace-nowrap">
                Start Free Trial
              </Link>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#080c18]/98 px-4 py-4 space-y-1.5">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${location.pathname === item.to ? 'bg-indigo-500/20 text-white border border-indigo-500/30' : 'text-gray-300 hover:bg-white/5 hover:text-white'}`}
            >
              {item.label}
            </Link>
          ))}
          {!isLoggedIn && (
            <div className="pt-2 border-t border-white/10 flex gap-2">
              <Link to="/login" className="flex-1 text-center py-2.5 rounded-xl text-sm font-bold text-gray-200 bg-white/5 border border-white/10">
                Sign In
              </Link>
              <Link to="/login" state={{ mode: 'trial' }} className="flex-1 text-center py-2.5 rounded-xl text-sm font-bold text-black bg-white">
                Start Free Trial
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
