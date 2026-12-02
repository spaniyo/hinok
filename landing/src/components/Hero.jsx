import React from 'react';
import {
  ArrowRight,
  Check,
  CalendarCheck,
  TrendingUp,
  Users,
  CreditCard,
  Sparkles,
} from 'lucide-react';
import heroBanner from '../assets/hero-banner.jpg';

export default function Hero({ onOpenDemo, onOpenApply }) {
  return (
    <section
      style={{
        paddingTop: 120,
        paddingBottom: 80,
        background: '#ffffff',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: 48,
            alignItems: 'center',
          }}
        >
          {/* Left Column: Headline, Subtitle, Actions, Checklist */}
          <div>
            <h1
              style={{
                fontSize: 'clamp(38px, 4.8vw, 56px)',
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: '-0.03em',
                color: '#0f172a',
                marginBottom: 18,
              }}
            >
              The Unified Operating System for{' '}
              <span style={{ color: '#2563eb' }}>Modern Schools</span>
            </h1>

            <p
              style={{
                fontSize: 16.5,
                color: '#475569',
                lineHeight: 1.65,
                marginBottom: 32,
                maxWidth: '520px',
              }}
            >
              Hinok brings every academic, administrative, and financial process together — so your institution can focus on what matters most: student success.
            </p>

            {/* CTAs */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
                marginBottom: 36,
              }}
            >
              <button
                onClick={onOpenApply}
                className="btn btn-secondary"
                style={{
                  padding: '13px 22px',
                  fontSize: 15,
                  borderRadius: 10,
                  fontWeight: 700,
                  color: '#059669',
                  background: '#ecfdf5',
                  borderColor: '#a7f3d0',
                }}
              >
                <span>Apply for Admission</span>
              </button>
              <button
                onClick={onOpenDemo}
                className="btn btn-primary"
                style={{
                  padding: '13px 28px',
                  fontSize: 15,
                  borderRadius: 10,
                  fontWeight: 700,
                  boxShadow: '0 4px 18px rgba(37, 99, 235, 0.35)',
                }}
              >
                <span>Book a Free Demo</span>
              </button>

              <a
                href="#students"
                className="btn btn-secondary"
                style={{
                  padding: '13px 24px',
                  fontSize: 15,
                  borderRadius: 10,
                  fontWeight: 600,
                  color: '#0f172a',
                  border: '1px solid #cbd5e1',
                }}
              >
                <span>Explore Features</span>
              </a>
            </div>

            {/* Micro Checklist */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                color: '#64748b',
                fontSize: 13,
                fontWeight: 600,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                  <Check size={12} strokeWidth={3} />
                </div>
                <span>All-in-One Platform</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                  <Check size={12} strokeWidth={3} />
                </div>
                <span>Secure & Reliable</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                  <Check size={12} strokeWidth={3} />
                </div>
                <span>Trusted by Institutions</span>
              </div>
            </div>
          </div>

          {/* Right Column: Photo + Floating Metric Cards */}
          <div style={{ position: 'relative' }}>
            {/* Campus Photo Container */}
            <div
              style={{
                borderRadius: 22,
                overflow: 'hidden',
                boxShadow: '0 20px 45px rgba(15, 23, 42, 0.12)',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
              }}
            >
              <img
                src={heroBanner}
                alt="Hinok Modern School Campus"
                style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '460px', objectFit: 'cover' }}
              />
            </div>

            {/* Floating Card 1: Today's Attendance (Top Left) */}
            <div
              className="animate-float"
              style={{
                position: 'absolute',
                top: -20,
                left: -20,
                background: '#ffffff',
                padding: '12px 18px',
                borderRadius: 14,
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.12)',
                border: '1px solid #e2e8f0',
                minWidth: '170px',
              }}
            >
              <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Today's Attendance</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '2px 0' }}>98%</div>
              <div style={{ fontSize: 11, color: '#2563eb', fontWeight: 600 }}>View Report →</div>
            </div>

            {/* Floating Card 2: Fees Collected (Middle Left) */}
            <div
              className="animate-float-reverse"
              style={{
                position: 'absolute',
                top: '40%',
                left: -25,
                background: '#ffffff',
                padding: '12px 18px',
                borderRadius: 14,
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.12)',
                border: '1px solid #e2e8f0',
                minWidth: '180px',
              }}
            >
              <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Fees Collected</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: '2px 0' }}>₹ 12,85,600</div>
              <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>↑ +18% vs last month</div>
            </div>

            {/* Floating Card 3: Total Students (Bottom Left) */}
            <div
              className="animate-float"
              style={{
                position: 'absolute',
                bottom: -20,
                left: -15,
                background: '#ffffff',
                padding: '12px 18px',
                borderRadius: 14,
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.12)',
                border: '1px solid #e2e8f0',
                minWidth: '160px',
                animationDelay: '1s',
              }}
            >
              <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Total Students</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: '2px 0' }}>1,248</div>
              <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>● Active this month</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
