import React from 'react';
import {
  Sparkles,
  Zap,
  Users,
  BarChart3,
  ShieldCheck,
  TrendingUp,
  Headphones,
  ArrowRight,
} from 'lucide-react';

const reasons = [
  {
    icon: Zap,
    title: 'All-in-One Platform',
    desc: 'Replaces multiple legacy systems with a single, integrated solution.',
  },
  {
    icon: Users,
    title: 'Easy to Use',
    desc: 'Intuitive interface designed for teachers, staff, and parents.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    desc: 'Get instant insights and reports for better decision-making.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure & Compliant',
    desc: 'Enterprise-grade security with regular backups & compliance.',
  },
  {
    icon: TrendingUp,
    title: 'Scalable & Future-Ready',
    desc: 'Grow with your institution with flexible & scalable modules.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Support',
    desc: 'Quick onboarding and reliable 24/7 customer support.',
  },
];

export default function DifferentiatorBanner({ onOpenDemo }) {
  return (
    <section id="why-hinok" className="section" style={{ background: '#0b1329', color: '#ffffff', padding: '90px 0' }}>
      <div className="container">
        {/* Header */}
        <div className="section-header" style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ fontSize: 11.5, fontWeight: 800, color: '#38bdf8', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
            WHY HINOK?
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 800, color: '#ffffff', lineHeight: 1.2, marginBottom: 12 }}>
            Why Modern Institutions Choose Hinok Over Legacy ERPs
          </h2>
          <p style={{ fontSize: 15.5, color: '#94a3b8', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
            Built for modern schools. Designed for simplicity. Engineered for scalability.
          </p>
        </div>

        {/* 6 Dark Glass Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 20,
            marginBottom: 44,
          }}
        >
          {reasons.map((r, i) => {
            const Icon = r.icon;
            return (
              <div
                key={i}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: 16,
                  padding: 22,
                  display: 'flex',
                  gap: 16,
                  alignItems: 'flex-start',
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 10,
                    background: '#1d4ed8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#ffffff', marginBottom: 6 }}>
                    {r.title}
                  </h3>
                  <p style={{ fontSize: 13.5, color: '#94a3b8', lineHeight: 1.5, margin: 0 }}>
                    {r.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Small Bottom Strip */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 14,
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#ffffff', marginBottom: 2 }}>
              Ready to modernize your institution?
            </div>
            <div style={{ fontSize: 13, color: '#94a3b8' }}>
              Join hundreds of institutions already using Hinok to simplify operations and improve outcomes.
            </div>
          </div>

          <button
            onClick={onOpenDemo}
            className="btn btn-primary"
            style={{ padding: '10px 20px', fontSize: 13.5, borderRadius: 8 }}
          >
            <span>Book a Free Demo</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
