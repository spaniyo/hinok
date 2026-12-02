import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  ArrowRight,
  Menu,
  X,
  Zap,
  UserPlus,
} from 'lucide-react';

export default function Navbar({ onOpenDemo, onOpenApply }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className="navbar"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        backdropFilter: 'blur(20px)',
        background: scrolled ? 'rgba(255, 255, 255, 0.96)' : 'rgba(255, 255, 255, 0.90)',
        borderBottom: scrolled ? '1px solid #cbd5e1' : '1px solid #e2e8f0',
        boxShadow: scrolled ? '0 10px 25px rgba(0, 0, 0, 0.05)' : 'none',
        transition: 'all 0.3s ease',
      }}
    >
      <div className="container nav-container">
        <a href="#" className="logo">
          <div className="logo-icon">
            <GraduationCap size={22} />
          </div>
          <span>Hinok</span>
        </a>

        <nav className="nav-links">
          <a href="#students" className="nav-link">Students</a>
          <a href="#teachers" className="nav-link">Teachers</a>
          <a href="#leadership" className="nav-link">Leadership</a>
          <a href="#finance" className="nav-link">Finance</a>
          <a href="#transport" className="nav-link">Transport</a>
          <a href="#parents" className="nav-link">Parents</a>
          <a href="#why-hinok" className="nav-link">Why Hinok</a>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={onOpenApply}
            className="btn btn-secondary"
            style={{
              fontSize: 13,
              padding: '7px 14px',
              color: '#059669',
              borderColor: '#a7f3d0',
              background: '#ecfdf5',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <UserPlus size={14} />
            <span>Apply Online</span>
          </button>

          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
            style={{ fontSize: 13, padding: '7px 14px', color: '#1e293b' }}
          >
            <span>Live App</span>
            <Zap size={14} style={{ color: '#2563eb' }} />
          </a>

          <button
            onClick={onOpenDemo}
            className="btn btn-primary"
            style={{ fontSize: 13, padding: '7px 16px', borderRadius: 8 }}
          >
            <span>Book a Demo</span>
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              background: 'transparent',
              color: '#0f172a',
              display: 'none',
              padding: 6,
            }}
            className="mobile-toggle"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          style={{
            background: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            padding: '24px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            boxShadow: '0 15px 30px rgba(0, 0, 0, 0.08)',
          }}
        >
          <a href="#students" onClick={() => setMobileOpen(false)} className="nav-link">Students</a>
          <a href="#teachers" onClick={() => setMobileOpen(false)} className="nav-link">Teachers</a>
          <a href="#leadership" onClick={() => setMobileOpen(false)} className="nav-link">Leadership</a>
          <a href="#finance" onClick={() => setMobileOpen(false)} className="nav-link">Finance</a>
          <a href="#transport" onClick={() => setMobileOpen(false)} className="nav-link">Transport</a>
          <a href="#parents" onClick={() => setMobileOpen(false)} className="nav-link">Parents</a>
          <a href="#why-hinok" onClick={() => setMobileOpen(false)} className="nav-link">Why Hinok</a>

          <button
            onClick={() => {
              setMobileOpen(false);
              onOpenApply();
            }}
            className="btn btn-secondary"
            style={{ marginTop: 8, color: '#059669', borderColor: '#a7f3d0', background: '#ecfdf5', fontWeight: 700 }}
          >
            <UserPlus size={15} />
            <span>Apply for Admission</span>
          </button>

          <button
            onClick={() => {
              setMobileOpen(false);
              onOpenDemo();
            }}
            className="btn btn-primary"
          >
            <span>Book a Demo</span>
          </button>
        </div>
      )}
    </header>
  );
}
