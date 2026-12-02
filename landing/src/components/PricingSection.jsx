import React from 'react';
import {
  Check,
  ArrowRight,
  Zap,
} from 'lucide-react';

const plans = [
  {
    name: 'Starter Academy',
    badge: 'Single Campus',
    price: '₹12',
    unit: '/ student / month',
    desc: 'Perfect for foundational schools transitioning from spreadsheets.',
    features: [
      'Up to 500 Enrolled Students',
      'Student 360° & Parent Directory',
      'Daily Morning Attendance Matrix',
      'Fees Invoicing & Counter Receipts',
      'ID Card Studio (Print-ready CR80)',
      'Class Timetable Builder',
      'Student & Parent Portal Logins',
      'Email & Community Support',
    ],
    highlighted: false,
    cta: 'Get Started with Starter',
  },
  {
    name: 'Growth Institution',
    badge: 'Most Popular · All 24 Modules',
    price: '₹22',
    unit: '/ student / month',
    desc: 'The complete unified platform for modern K-12 schools seeking total automation.',
    features: [
      'Up to 2,500 Enrolled Students',
      'Everything in Starter Academy',
      'Admissions CRM & Kanban Pipeline',
      'Examinations & Automated Grade Cards',
      '1-Click SMS / WhatsApp Absentee Alerts',
      'Visitor Gate Security & Pass Generator',
      'Transportation Fleet & Route Stops',
      'Library Catalog & Overdue Fines',
      'Hostel Rooms & Inventory Tracking',
      'Instant Command Palette (Ctrl+K)',
      'Dedicated Account Manager',
    ],
    highlighted: true,
    cta: 'Launch Growth OS',
  },
  {
    name: 'Enterprise Multi-Branch',
    badge: 'Multi-Tenant SaaS',
    price: 'Custom',
    unit: 'Institutional Pricing',
    desc: 'For multi-campus school groups, educational trusts, and large institutional chains.',
    features: [
      'Unlimited Students & Staff',
      'Multi-Tenant Super Admin Console',
      'Custom School Domain & Branding (White-label)',
      'Cross-Campus Student & Staff Transfers',
      'Custom Data Migration & Legacy ERP Import',
      'Biometric & RFID Turnstile API Sync',
      '99.99% Uptime Guarantee with SLA',
      '24/7 Priority Phone Support',
    ],
    highlighted: false,
    cta: 'Contact Enterprise Sales',
  },
];

export default function PricingSection({ onOpenDemo }) {
  return (
    <section id="pricing" className="section" style={{ background: '#ffffff' }}>
      <div className="container">
        <div className="section-header">
          <div className="badge badge-blue" style={{ marginBottom: 12 }}>
            <Zap size={14} />
            <span>Transparent Institutional Pricing</span>
          </div>
          <h2 className="section-title">Predictable Pricing with Zero Hidden Plugin Fees</h2>
          <p className="section-subtitle">
            Unlike legacy software that charges separately for ID cards, gate desks, or SMS modules, Hinok delivers complete all-in-one value.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 28,
            alignItems: 'stretch',
          }}
        >
          {plans.map((p, idx) => (
            <div
              key={idx}
              className="glass-card"
              style={{
                padding: '36px 30px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: p.highlighted
                  ? '2px solid #2563eb'
                  : '1px solid #e2e8f0',
                background: p.highlighted
                  ? '#f0f7ff'
                  : '#ffffff',
                transform: p.highlighted ? 'scale(1.02)' : 'none',
                boxShadow: p.highlighted
                  ? '0 20px 50px rgba(37, 99, 235, 0.18)'
                  : '0 4px 16px rgba(0,0,0,0.03)',
                position: 'relative',
              }}
            >
              {p.highlighted && (
                <div
                  style={{
                    position: 'absolute',
                    top: -14,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                    color: '#fff',
                    padding: '4px 14px',
                    borderRadius: 20,
                    fontSize: 11.5,
                    fontWeight: 800,
                    letterSpacing: 0.5,
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.4)',
                  }}
                >
                  RECOMMENDED FOR INSTITUTIONS
                </div>
              )}

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h3 style={{ fontSize: 21, fontWeight: 800, color: '#0f172a' }}>{p.name}</h3>
                  <span className="badge badge-blue" style={{ fontSize: 11 }}>
                    {p.badge}
                  </span>
                </div>

                <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.5, marginBottom: 20 }}>
                  {p.desc}
                </p>

                <div style={{ marginBottom: 24 }}>
                  <span style={{ fontSize: 36, fontWeight: 800, color: '#0f172a' }}>{p.price}</span>
                  <span style={{ fontSize: 13, color: '#64748b', marginLeft: 6 }}>{p.unit}</span>
                </div>

                <div
                  style={{
                    borderTop: '1px solid #e2e8f0',
                    paddingTop: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    marginBottom: 30,
                  }}
                >
                  {p.features.map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, color: '#334155' }}>
                      <Check size={16} style={{ color: '#2563eb', flexShrink: 0 }} />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={onOpenDemo}
                className={p.highlighted ? 'btn btn-primary btn-glow' : 'btn btn-secondary'}
                style={{ width: '100%', padding: '13px', fontSize: 14.5 }}
              >
                <span>{p.cta}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
