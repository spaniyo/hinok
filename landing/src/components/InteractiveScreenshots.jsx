import React, { useState } from 'react';
import {
  CreditCard,
  GraduationCap,
  CalendarCheck,
  DollarSign,
  Clock,
  Printer,
  Users,
  Phone,
  Mail,
  Download,
  Send,
  Eye,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import idcardsImg from '../assets/idcards.jpg';
import classroomImg from '../assets/classroom.jpg';
import transportImg from '../assets/transport.jpg';

const screenshotDemos = [
  {
    id: 'idcards',
    title: 'PVC ID Card Studio',
    icon: CreditCard,
    badge: 'Dual-Sided CR80',
    description: 'Vector-grade student identity badges with dynamic QR verification, medical emergency notes, and transport route tags.',
  },
  {
    id: 'student360',
    title: 'Student 360° Profile',
    icon: GraduationCap,
    badge: 'Full History',
    description: 'Unified record combining academics, attendance percentage, fee clearance, guardian contact, and discipline records.',
  },
  {
    id: 'attendance',
    title: 'Smart Classroom & Attendance',
    icon: CalendarCheck,
    badge: '1-Click SMS Alerts',
    description: 'Instant morning roll call register with color-coded statuses and automatic broadcast alerts to absent student parents.',
  },
  {
    id: 'fees',
    title: 'Fee Billing & Receipts',
    icon: DollarSign,
    badge: 'Multi-Mode Payments',
    description: 'Instant fee invoice generation, partial installment tracking, and printed clearance receipts with UPI/Cash logs.',
  },
  {
    id: 'transport',
    title: 'Campus Transport & Security',
    icon: Clock,
    badge: 'Gate & Fleet Sync',
    description: 'Vehicle fleet management, driver route allocations, and visitor check-in security at campus gates.',
  },
];

export default function InteractiveScreenshots() {
  const [activeDemo, setActiveDemo] = useState('idcards');

  return (
    <section id="previews" className="section" style={{ background: '#ffffff' }}>
      <div className="container">
        <div className="section-header">
          <div className="badge badge-blue" style={{ marginBottom: 12 }}>
            <Eye size={14} />
            <span>Interactive Software Previews</span>
          </div>
          <h2 className="section-title">Experience the Real Hinok UI in Action</h2>
          <p className="section-subtitle">
            Explore live UI representations and real-world assets of our signature modules crafted for clarity, speed, and precision.
          </p>
        </div>

        {/* Tab Selection */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 40,
          }}
        >
          {screenshotDemos.map((demo) => {
            const Icon = demo.icon;
            const isSelected = activeDemo === demo.id;
            return (
              <button
                key={demo.id}
                onClick={() => setActiveDemo(demo.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 18px',
                  borderRadius: 12,
                  fontSize: 13.5,
                  fontWeight: 600,
                  transition: 'all 0.25s ease',
                  background: isSelected
                    ? 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)'
                    : '#ffffff',
                  color: isSelected ? '#ffffff' : '#475569',
                  border: isSelected
                    ? '1px solid #1d4ed8'
                    : '1px solid #e2e8f0',
                  boxShadow: isSelected ? '0 4px 18px rgba(37, 99, 235, 0.35)' : '0 2px 6px rgba(0,0,0,0.03)',
                }}
              >
                <Icon size={16} style={{ color: isSelected ? '#ffffff' : '#2563eb' }} />
                <span>{demo.title}</span>
                <span
                  style={{
                    fontSize: 10.5,
                    padding: '2px 6px',
                    borderRadius: 6,
                    background: isSelected ? 'rgba(255, 255, 255, 0.2)' : '#eff6ff',
                    color: isSelected ? '#fff' : '#2563eb',
                    fontWeight: 700,
                  }}
                >
                  {demo.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Screenshot Viewport Container */}
        <div
          className="glass-card"
          style={{
            padding: '28px',
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.08)',
          }}
        >
          {/* Header Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 18,
              borderBottom: '1px solid #e2e8f0',
              marginBottom: 24,
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                  }}
                />
                <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  {screenshotDemos.find((d) => d.id === activeDemo)?.title}
                </h3>
                <span className="badge badge-blue" style={{ fontSize: 11, padding: '2px 8px' }}>
                  Live Module Preview
                </span>
              </div>
              <p style={{ fontSize: 13.5, color: '#64748b', margin: '4px 0 0 20px' }}>
                {screenshotDemos.find((d) => d.id === activeDemo)?.description}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  background: '#f1f5f9',
                  padding: '6px 12px',
                  borderRadius: 8,
                  fontSize: 12,
                  color: '#475569',
                  fontWeight: 600,
                  border: '1px solid #e2e8f0',
                }}
              >
                100% Vector Print & Production Ready
              </div>
            </div>
          </div>

          {/* Dynamic Content Based on Active Demo */}

          {/* 1. ID CARD STUDIO PREVIEW WITH REAL MOCKUP */}
          {activeDemo === 'idcards' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, alignItems: 'center' }}>
              {/* Photorealistic ID Card Mockup Image */}
              <div
                style={{
                  borderRadius: 18,
                  overflow: 'hidden',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 12px 30px rgba(0,0,0,0.08)',
                  background: '#f8fafc',
                }}
              >
                <img
                  src={idcardsImg}
                  alt="Hinok PVC ID Card Studio Real Mockup"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>

              {/* Controls & Studio Details */}
              <div
                style={{
                  background: '#f8fafc',
                  borderRadius: 18,
                  padding: 24,
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '300px',
                }}
              >
                <div>
                  <h4 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>
                    Studio Customization & Print Desk
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, color: '#334155' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#ffffff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                      <span>CR80 Card Standard:</span>
                      <strong style={{ color: '#2563eb' }}>85.6mm × 54mm (PVC Gloss)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#ffffff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                      <span>QR Scan Destination:</span>
                      <strong style={{ color: '#2563eb' }}>verify.hinok.school/student/...</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#ffffff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                      <span>Emergency Medical Flag:</span>
                      <strong style={{ color: '#16a34a' }}>Active (Severe Asthmatic)</strong>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                  <button className="btn btn-primary" style={{ flex: 1, fontSize: 13, padding: '10px 14px' }}>
                    <Printer size={15} />
                    <span>Batch Print PDF</span>
                  </button>
                  <button className="btn btn-secondary" style={{ fontSize: 13, padding: '10px 14px' }}>
                    <Download size={15} />
                    <span>Download SVG</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. STUDENT 360 HUB */}
          {activeDemo === 'student360' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
              <div style={{ background: '#f8fafc', padding: 22, borderRadius: 16, border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20, fontWeight: 700 }}>
                    P
                  </div>
                  <div>
                    <h4 style={{ fontSize: 17, fontWeight: 800, color: '#0f172a', margin: 0 }}>Priya Venkatesh</h4>
                    <div style={{ fontSize: 12, color: '#64748b' }}>HIN-2026-082 · Grade 8 B (Roll 07)</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                    <span>Attendance Rate:</span>
                    <strong style={{ color: '#16a34a' }}>98.2% (Present)</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                    <span>Fee Clearance:</span>
                    <strong style={{ color: '#2563eb' }}>Paid (No Dues)</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                    <span>Term GPA / Rank:</span>
                    <strong style={{ color: '#d97706' }}>A1 (Rank 2 / 42)</strong>
                  </div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: 22, borderRadius: 16, border: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>
                  Guardian & Portal Login
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, color: '#334155' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Users size={15} style={{ color: '#2563eb' }} />
                    <span><strong>Mother:</strong> Dr. Lakshmi Venkatesh</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Phone size={15} style={{ color: '#2563eb' }} />
                    <span>+91 98450 99124</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Mail size={15} style={{ color: '#2563eb' }} />
                    <span>parent.lakshmi@gmail.com</span>
                  </div>
                </div>
                <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: '#16a34a', fontWeight: 600 }}>● Portal Verified Active</span>
                  <button className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 12px' }}>
                    Reset Password
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. ATTENDANCE & SMART CLASSROOM */}
          {activeDemo === 'attendance' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, alignItems: 'center' }}>
              <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 12px 30px rgba(0,0,0,0.08)' }}>
                <img
                  src={classroomImg}
                  alt="Modern Classroom & Smart Attendance"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>

              <div style={{ background: '#f8fafc', padding: 22, borderRadius: 18, border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h4 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>Grade 10-A Morning Roll Call</h4>
                  <span className="badge badge-blue" style={{ fontSize: 11 }}>30-Sec Workflow</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: 12.5, marginBottom: 16 }}>
                  {[
                    { roll: '01', name: 'Aarav Sharma', status: 'Present', color: '#15803d', bg: '#dcfce7' },
                    { roll: '02', name: 'Ananya Iyer', status: 'Present', color: '#15803d', bg: '#dcfce7' },
                    { roll: '03', name: 'Devendra Rao', status: 'Absent', color: '#b91c1c', bg: '#fee2e2' },
                    { roll: '04', name: 'Ishita Roy', status: 'Late', color: '#b45309', bg: '#fef3c7' },
                  ].map((s, i) => (
                    <div key={i} style={{ background: '#ffffff', padding: 10, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                      <div style={{ color: '#64748b', fontSize: 10.5 }}>Roll {s.roll}</div>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{s.name}</div>
                      <span style={{ display: 'inline-block', marginTop: 4, padding: '1px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700, color: s.color, background: s.bg }}>
                        {s.status}
                      </span>
                    </div>
                  ))}
                </div>
                <button className="btn btn-primary" style={{ width: '100%', fontSize: 13, padding: '10px 14px' }}>
                  <Send size={15} />
                  <span>Broadcast Absent SMS to 3 Parents</span>
                </button>
              </div>
            </div>
          )}

          {/* 4. FEE BILLING */}
          {activeDemo === 'fees' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
              <div style={{ background: '#f8fafc', padding: 22, borderRadius: 16, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 12, color: '#2563eb', fontWeight: 800 }}>TAX INVOICE #INV-2026-0428</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: '4px 0 10px 0' }}>Term 1 Tuition & Transport</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569', marginBottom: 6 }}>
                  <span>Tuition + Lab Fee:</span>
                  <strong>₹26,500</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569', marginBottom: 10 }}>
                  <span>Bus Route #4:</span>
                  <strong>₹6,500</strong>
                </div>
                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
                  <span>Total Collected:</span>
                  <span style={{ color: '#2563eb' }}>₹33,000 (Paid)</span>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: 22, borderRadius: 16, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Point-of-Sale Counter Mode</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    <span className="badge badge-blue" style={{ fontSize: 11 }}>UPI Instant</span>
                    <span className="badge badge-cyan" style={{ fontSize: 11 }}>Cash Counter</span>
                    <span className="badge badge-blue" style={{ fontSize: 11 }}>NEFT Bank</span>
                  </div>
                </div>
                <button className="btn btn-primary" style={{ width: '100%', fontSize: 13, padding: '10px 14px', marginTop: 16 }}>
                  <Printer size={15} />
                  <span>Print Stamped Official Receipt</span>
                </button>
              </div>
            </div>
          )}

          {/* 5. CAMPUS TRANSPORT & SAFETY */}
          {activeDemo === 'transport' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, alignItems: 'center' }}>
              <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 12px 30px rgba(0,0,0,0.08)' }}>
                <img
                  src={transportImg}
                  alt="School Fleet Transport & Campus Safety"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>

              <div style={{ background: '#f8fafc', padding: 22, borderRadius: 18, border: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>
                  Fleet Route & Gate Check-in
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, color: '#334155' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#ffffff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                    <span>Active Vehicle Fleet:</span>
                    <strong style={{ color: '#2563eb' }}>12 Buses & Vans</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#ffffff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                    <span>Live Gate Logs:</span>
                    <strong style={{ color: '#16a34a' }}>All Visitors Logged</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#ffffff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                    <span>Student Rider Sync:</span>
                    <strong style={{ color: '#2563eb' }}>480 Daily Commuters</strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
