import React from 'react';
import {
  Check,
  X,
  Sparkles,
  Zap,
} from 'lucide-react';

const comparisonData = [
  {
    feature: 'Student 360° Profile & Lifecycle Registry',
    hinok: 'Comprehensive (Built-in)',
    competitors: 'Standard / Limited History',
    winner: true,
  },
  {
    feature: 'PVC ID Card Studio with Dynamic QR Verification',
    hinok: 'Native CR80 Print Desk',
    competitors: 'Third-party Plugin / Extra Cost',
    winner: true,
  },
  {
    feature: 'Instant Command Palette (Ctrl + K)',
    hinok: 'Desktop-grade Instant Nav',
    competitors: 'None (Menu Clicking)',
    winner: true,
  },
  {
    feature: 'Visitor Gate Pass & Campus Security Desk',
    hinok: 'Included Natively',
    competitors: 'Separate Security Module',
    winner: true,
  },
  {
    feature: 'Daily Attendance + 1-Click Parent SMS Broadcasts',
    hinok: 'Real-time Matrix + Direct Alerts',
    competitors: 'SMS Add-on or Delayed Sync',
    winner: true,
  },
  {
    feature: 'Class Timetable Engine with Conflict Checking',
    hinok: 'Visual Drag & Overlap Engine',
    competitors: 'Basic Matrix / Add-on',
    winner: true,
  },
  {
    feature: 'Examinations, Multi-Curriculum Grading & TC',
    hinok: 'CBSE / ICSE / IB Automated',
    competitors: 'Complex Manual Setup',
    winner: true,
  },
  {
    feature: 'Multi-Tenant Platform Console (Multi-Branch)',
    hinok: 'Built-in Super Admin Switcher',
    competitors: 'Enterprise Custom Pricing',
    winner: true,
  },
  {
    feature: 'UI Speed & Performance Experience',
    hinok: '<100ms Transitions (Zero Bloat)',
    competitors: 'Slow Legacy ERP Interfaces',
    winner: true,
  },
];

export default function CompetitorComparison() {
  return (
    <section id="compare" className="section" style={{ background: '#ffffff' }}>
      <div className="container">
        <div className="section-header">
          <div className="badge badge-blue" style={{ marginBottom: 12 }}>
            <Zap size={14} />
            <span>Why Schools Choose Hinok</span>
          </div>
          <h2 className="section-title">Hinok vs Traditional School ERPs</h2>
          <p className="section-subtitle">
            See how Hinok eliminates fragmented plugins and hidden charges compared to legacy vendors.
          </p>
        </div>

        {/* Comparison Table */}
        <div
          className="glass-card"
          style={{
            overflowX: 'auto',
            border: '1px solid #cbd5e1',
            borderRadius: 20,
            background: '#ffffff',
            boxShadow: '0 15px 35px rgba(15, 23, 42, 0.06)',
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              minWidth: 700,
            }}
          >
            <thead>
              <tr
                style={{
                  background: '#f1f5f9',
                  borderBottom: '1px solid #e2e8f0',
                }}
              >
                <th style={{ padding: '18px 24px', fontSize: 14, color: '#475569', fontWeight: 700, width: '40%' }}>
                  Platform Capability
                </th>
                <th
                  style={{
                    padding: '18px 24px',
                    fontSize: 16,
                    color: '#1e40af',
                    fontWeight: 800,
                    background: '#eff6ff',
                    borderLeft: '2px solid #bfdbfe',
                    borderRight: '2px solid #bfdbfe',
                    width: '32%',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sparkles size={18} style={{ color: '#2563eb' }} />
                    <span>Hinok</span>
                  </div>
                </th>
                <th style={{ padding: '18px 24px', fontSize: 14, color: '#475569', fontWeight: 700, width: '28%' }}>
                  Traditional ERPs (Fedena, PowerSchool, etc.)
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonData.map((row, idx) => (
                <tr
                  key={idx}
                  style={{
                    borderBottom: '1px solid #f1f5f9',
                    background: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                  }}
                >
                  <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 600, color: '#0f172a' }}>
                    {row.feature}
                  </td>
                  <td
                    style={{
                      padding: '16px 24px',
                      background: '#eff6ff',
                      borderLeft: '2px solid #bfdbfe',
                      borderRight: '2px solid #bfdbfe',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1e40af', fontWeight: 700, fontSize: 13.5 }}>
                      <Check size={16} style={{ color: '#16a34a', flexShrink: 0 }} />
                      <span>{row.hinok}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: 13, color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <X size={15} style={{ color: '#ef4444', flexShrink: 0 }} />
                      <span>{row.competitors}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
