import React, { useState } from 'react';
import {
  GraduationCap,
  Users,
  DollarSign,
  Truck,
  Sparkles,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

const personas = [
  {
    id: 'principal',
    role: 'Principals & Directors',
    icon: Sparkles,
    badge: 'Executive Oversight',
    quote: 'I now have instant visibility over daily school attendance, pending fee dues, and teacher workloads right from my morning dashboard.',
    benefits: [
      'Real-time enrollment trends and retention analytics',
      'One-click school-wide announcements and rain holiday broadcasts',
      'Confidential staff appraisals and discipline records',
      'Multi-branch performance comparison from a single login',
    ],
    metric: '4.5 hrs saved / week in administrative sync meetings',
  },
  {
    id: 'teacher',
    role: 'Teachers & Educators',
    icon: GraduationCap,
    badge: 'Academic Flow',
    quote: 'Taking morning attendance takes 30 seconds, and entering exam marks automatically computes ranks and grades without spreadsheet errors.',
    benefits: [
      'Homeroom attendance register with automatic SMS triggers',
      'Zero-conflict weekly timetable grid with classroom numbers',
      'Digital homework publishing with submission tracking',
      'Fast student 360 search with medical notes and parent phone numbers',
    ],
    metric: '60% faster marksheets and report card generation',
  },
  {
    id: 'accountant',
    role: 'Finance & Accountants',
    icon: DollarSign,
    badge: 'Zero Revenue Leakage',
    quote: 'Fee reconciliation used to take days. With Hinok, we collect via UPI/Cash at the counter and print formal stamped receipts instantly.',
    benefits: [
      'Multi-head fee invoicing (Tuition, Transport, Lab, Hostel)',
      'Automated defaulter lists with targeted WhatsApp/SMS reminder triggers',
      'Monthly staff payroll calculation with custom allowances and deductions',
      'Audit-ready payment logs categorized by transaction mode',
    ],
    metric: '94% on-time fee recovery rate achieved',
  },
  {
    id: 'parent',
    role: 'Parents & Guardians',
    icon: Users,
    badge: 'Parent Trust',
    quote: 'I receive instant notifications when my child enters school, can view homework assignments, and pay term invoices directly.',
    benefits: [
      'Live morning attendance notifications and gate check-in alerts',
      'Term examination grades, ranks, and printable report cards',
      'Direct contact desk to class teacher and school administration',
      'Transport bus route tracking with ETA broadcast updates',
    ],
    metric: '100% transparent school-to-home connection',
  },
  {
    id: 'transport',
    role: 'Transport & Safety Staff',
    icon: Truck,
    badge: 'Campus Security',
    quote: 'Managing bus route stops, student riders, and front-gate visitor passes has never been this organized.',
    benefits: [
      'Bus route stop rosters with morning/evening pickup times',
      'Digital visitor gate passes with badge numbers and host verification',
      'Driver license and vehicle fitness certification compliance logs',
      'Emergency broadcast alerts for bus breakdown or delay',
    ],
    metric: 'Zero unregistered visitors on campus',
  },
];

export default function RolePersonaView() {
  const [activePersona, setActivePersona] = useState('principal');

  const selected = personas.find((p) => p.id === activePersona) || personas[0];
  const Icon = selected.icon;

  return (
    <section id="personas" className="section" style={{ background: '#f8fafc' }}>
      <div className="container">
        <div className="section-header">
          <div className="badge badge-blue" style={{ marginBottom: 12 }}>
            <Users size={14} />
            <span>Role-Tailored Workflows</span>
          </div>
          <h2 className="section-title">Built for Everyone in the School Ecosystem</h2>
          <p className="section-subtitle">
            Every stakeholder gets a tailored, distraction-free interface designed for their specific daily responsibilities.
          </p>
        </div>

        {/* Persona Selectors */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 40,
          }}
        >
          {personas.map((p) => {
            const PIcon = p.icon;
            const isSelected = activePersona === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActivePersona(p.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 20px',
                  borderRadius: 14,
                  fontSize: 14,
                  fontWeight: 600,
                  transition: 'all 0.25s ease',
                  background: isSelected
                    ? 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)'
                    : '#f8fafc',
                  color: isSelected ? '#ffffff' : '#475569',
                  border: isSelected
                    ? '1px solid #1d4ed8'
                    : '1px solid #e2e8f0',
                  boxShadow: isSelected ? '0 4px 16px rgba(37, 99, 235, 0.3)' : 'none',
                }}
              >
                <PIcon size={16} style={{ color: isSelected ? '#fff' : '#2563eb' }} />
                <span>{p.role}</span>
              </button>
            );
          })}
        </div>

        {/* Active Persona Card */}
        <div
          className="glass-card"
          style={{
            padding: '40px',
            border: '1px solid #cbd5e1',
            background: 'linear-gradient(135deg, #f0f7ff 0%, #ffffff 100%)',
            boxShadow: '0 15px 40px rgba(15, 23, 42, 0.07)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 36,
              alignItems: 'center',
            }}
          >
            {/* Left Info */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                  }}
                >
                  <Icon size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    {selected.role}
                  </h3>
                  <span className="badge badge-blue" style={{ fontSize: 11, marginTop: 4 }}>
                    {selected.badge}
                  </span>
                </div>
              </div>

              <blockquote
                style={{
                  fontSize: 16,
                  fontStyle: 'italic',
                  color: '#334155',
                  lineHeight: 1.6,
                  borderLeft: '3px solid #2563eb',
                  paddingLeft: 16,
                  margin: '20px 0 24px 0',
                }}
              >
                "{selected.quote}"
              </blockquote>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: '#ecfdf5',
                  color: '#059669',
                  padding: '8px 16px',
                  borderRadius: 10,
                  fontSize: 13.5,
                  fontWeight: 700,
                  border: '1px solid #a7f3d0',
                }}
              >
                <TrendingUp size={16} />
                <span>Impact: {selected.metric}</span>
              </div>
            </div>

            {/* Right Checklist */}
            <div
              style={{
                background: '#ffffff',
                padding: '28px',
                borderRadius: 18,
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.04)',
              }}
            >
              <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>
                Core Capabilities for {selected.role}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {selected.benefits.map((b, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: '#eff6ff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#2563eb',
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                    >
                      <CheckCircle2 size={14} />
                    </div>
                    <span style={{ fontSize: 14, color: '#334155', lineHeight: 1.5 }}>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
