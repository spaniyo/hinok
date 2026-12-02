import React, { useState } from 'react';
import {
  Calculator,
  ArrowRight,
} from 'lucide-react';

export default function RoiCalculator({ onOpenDemo }) {
  const [students, setStudents] = useState(1200);
  const [branches, setBranches] = useState(1);

  // Dynamic calculations based on scale
  const hoursSavedMonthly = Math.round((students * 0.18 + branches * 25));
  const printCostSavedYearly = Math.round(students * 350); // in Rupees
  const feeRecoveryDaysReduced = Math.min(28, Math.max(12, Math.round(14 + (students / 400))));

  return (
    <section id="calculator" className="section" style={{ background: '#f8fafc' }}>
      <div className="container">
        <div className="section-header">
          <div className="badge badge-blue" style={{ marginBottom: 12 }}>
            <Calculator size={14} />
            <span>Interactive Institutional Scale</span>
          </div>
          <h2 className="section-title">Calculate Your School's Operational ROI</h2>
          <p className="section-subtitle">
            Estimate how many administrative hours and print costs Hinok saves your school every term.
          </p>
        </div>

        <div
          className="glass-card"
          style={{
            maxWidth: '1000px',
            margin: '0 auto',
            padding: '40px',
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.08)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 40,
              alignItems: 'center',
            }}
          >
            {/* Controls */}
            <div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 24 }}>
                Select Your Institution Size
              </h3>

              {/* Slider 1: Students */}
              <div style={{ marginBottom: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
                  <span style={{ color: '#64748b', fontWeight: 600 }}>Total Enrolled Students:</span>
                  <strong style={{ color: '#2563eb', fontSize: 16 }}>{students.toLocaleString()} Students</strong>
                </div>
                <input
                  type="range"
                  min="200"
                  max="5000"
                  step="50"
                  value={students}
                  onChange={(e) => setStudents(Number(e.target.value))}
                  style={{
                    width: '100%',
                    height: 8,
                    borderRadius: 4,
                    accentColor: '#2563eb',
                    cursor: 'pointer',
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#94a3b8', marginTop: 4, fontWeight: 600 }}>
                  <span>200 (Single Wing)</span>
                  <span>5,000+ (Multi-Campus)</span>
                </div>
              </div>

              {/* Slider 2: Branches */}
              <div style={{ marginBottom: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
                  <span style={{ color: '#64748b', fontWeight: 600 }}>School Branches / Wings:</span>
                  <strong style={{ color: '#2563eb', fontSize: 16 }}>{branches} {branches === 1 ? 'Branch' : 'Branches'}</strong>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={branches}
                  onChange={(e) => setBranches(Number(e.target.value))}
                  style={{
                    width: '100%',
                    height: 8,
                    borderRadius: 4,
                    accentColor: '#2563eb',
                    cursor: 'pointer',
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#94a3b8', marginTop: 4, fontWeight: 600 }}>
                  <span>1 Campus</span>
                  <span>10 Multi-Tenancy Campuses</span>
                </div>
              </div>

              <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.5, background: '#f8fafc', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                Includes all 24+ core modules, ID card designer, gate desk, and unlimited parent/student portal accounts.
              </div>
            </div>

            {/* Calculated Metrics Display */}
            <div
              style={{
                background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
                padding: '32px',
                borderRadius: 20,
                color: '#ffffff',
                boxShadow: '0 10px 30px rgba(30, 58, 138, 0.25)',
              }}
            >
              <div style={{ fontSize: 13, color: '#bfdbfe', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16 }}>
                Estimated Annual Impact
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 24 }}>
                <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.15)', paddingBottom: 12 }}>
                  <div style={{ fontSize: 13, color: '#bfdbfe' }}>Admin & Teacher Time Saved:</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#ffffff', marginTop: 2 }}>
                    ~{hoursSavedMonthly} hrs <span style={{ fontSize: 14, color: '#86efac', fontWeight: 600 }}>/ month</span>
                  </div>
                </div>

                <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.15)', paddingBottom: 12 }}>
                  <div style={{ fontSize: 13, color: '#bfdbfe' }}>Paper, Registers & PVC Outsource Saved:</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#ffffff', marginTop: 2 }}>
                    ₹{printCostSavedYearly.toLocaleString()} <span style={{ fontSize: 14, color: '#93c5fd', fontWeight: 600 }}>/ year</span>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 13, color: '#bfdbfe' }}>Faster Fee Realization:</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#ffffff', marginTop: 2 }}>
                    {feeRecoveryDaysReduced} days faster <span style={{ fontSize: 13, color: '#e0f2fe', fontWeight: 400 }}>(via automated dues alerts)</span>
                  </div>
                </div>
              </div>

              <button
                onClick={onOpenDemo}
                className="btn"
                style={{ width: '100%', padding: '14px', fontSize: 14.5, background: '#ffffff', color: '#1e40af', fontWeight: 700 }}
              >
                <span>Lock In Scale Pricing · Book Demo</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
