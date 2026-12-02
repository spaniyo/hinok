import React from 'react';
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  Laptop,
} from 'lucide-react';

export default function Footer({ onOpenDemo }) {
  return (
    <footer
      style={{
        background: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        paddingTop: 70,
        paddingBottom: 40,
        color: '#475569',
        fontSize: 14,
      }}
    >
      <div className="container">
        {/* Pre-Footer Big Royal Blue Card Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #3b82f6 100%)',
            borderRadius: 20,
            padding: '40px 44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 24,
            marginBottom: 70,
            boxShadow: '0 20px 45px rgba(37, 99, 235, 0.25)',
            color: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: 'rgba(255, 255, 255, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.25)',
              }}
            >
              <Laptop size={32} />
            </div>

            <div style={{ maxWidth: '520px' }}>
              <h3 style={{ fontSize: 24, fontWeight: 800, color: '#ffffff', marginBottom: 6, lineHeight: 1.25 }}>
                Ready to experience next-generation school management?
              </h3>
              <p style={{ fontSize: 14.5, color: '#dbeafe', margin: 0, lineHeight: 1.5 }}>
                Book a personalized demo and see how Hinok can transform your institution.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              onClick={onOpenDemo}
              style={{
                padding: '12px 24px',
                fontSize: 14.5,
                background: '#ffffff',
                color: '#1d4ed8',
                fontWeight: 700,
                borderRadius: 8,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              }}
            >
              Book a Demo
            </button>

            <a
              href="mailto:contact@hinok.com"
              style={{
                padding: '12px 22px',
                fontSize: 14.5,
                background: 'transparent',
                color: '#ffffff',
                fontWeight: 600,
                borderRadius: 8,
                border: '1px solid rgba(255, 255, 255, 0.4)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              Contact Sales
            </a>
          </div>
        </div>

        {/* Footer 5-Column Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 36,
            marginBottom: 50,
          }}
        >
          {/* Brand Info */}
          <div>
            <a href="#" className="logo" style={{ marginBottom: 12, display: 'inline-flex' }}>
              <div className="logo-icon">
                <GraduationCap size={20} />
              </div>
              <span>Hinok</span>
            </a>
            {/* Social Media Icons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              {/* Facebook */}
              <a
                href="#"
                aria-label="Facebook"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: '#f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#475569',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#475569'; }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              {/* Twitter / X */}
              <a
                href="#"
                aria-label="Twitter"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: '#f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#475569',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#475569'; }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="#"
                aria-label="LinkedIn"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: '#f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#475569',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#475569'; }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="#"
                aria-label="YouTube"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: '#f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#475569',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#475569'; }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 1: Product */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Product
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
              <a href="#students" className="nav-link">Features</a>
              <a href="#teachers" className="nav-link">Modules</a>
              <a href="#why-hinok" className="nav-link">Integrations</a>
              <a href="#leadership" className="nav-link">Security</a>
            </div>
          </div>

          {/* Column 2: Company */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Company
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
              <a href="#" className="nav-link">About Us</a>
              <a href="#" className="nav-link">Careers</a>
              <a href="#" className="nav-link">Partners</a>
              <a href="#" className="nav-link">Contact Us</a>
            </div>
          </div>

          {/* Column 3: Resources */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Resources
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
              <a href="#" className="nav-link">Blog</a>
              <a href="#" className="nav-link">Help Center</a>
              <a href="#" className="nav-link">Documentation</a>
              <a href="#" className="nav-link">Privacy Policy</a>
            </div>
          </div>

          {/* Column 4: Support */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Support
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: '#64748b' }}>
              <div>support@hinok.com</div>
              <div>+91 123 456 7890</div>
              <div style={{ fontSize: 12, marginTop: 4, color: '#94a3b8' }}>Mon - Sat: 9AM - 6PM</div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div
          style={{
            borderTop: '1px solid #e2e8f0',
            paddingTop: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            fontSize: 12,
            color: '#64748b',
          }}
        >
          <div>
            © {new Date().getFullYear()} Hinok Technologies Inc. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <a href="#" className="nav-link">Terms of Service</a>
            <span>·</span>
            <a href="#" className="nav-link">Privacy Policy</a>
            <span>·</span>
            <a href="#" className="nav-link">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
