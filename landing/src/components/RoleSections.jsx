import React from 'react';
import {
  Clock,
  CalendarCheck,
  BookOpen,
  FileCheck,
  Award,
  Calendar,
  Send,
  Users,
  Building2,
  Bell,
  Sparkles,
  UserPlus,
  Lock,
  BarChart3,
  DollarSign,
  CreditCard,
  Printer,
  FileText,
  Truck,
  MapPin,
  ShieldCheck,
  Hotel,
  Package,
  ArrowRight,
  UserCheck,
  Smartphone,
  MessageSquare,
  CheckCircle2,
  TrendingUp,
  RotateCcw,
  Layers,
  Search,
  Command,
  Download,
  QrCode,
  ShieldAlert,
} from 'lucide-react';
import idcardsImg from '../assets/idcards.jpg';
import classroomImg from '../assets/classroom.jpg';
import transportImg from '../assets/transport.jpg';
import parentImg from '../assets/parent.jpg';
import timetableImg from '../assets/timetable.jpg';

export default function RoleSections({ onOpenDemo }) {
  return (
    <div>
      {/* ========================================================================= */}
      {/* 1. STUDENT ACADEMIC WORKSPACE */}
      {/* ========================================================================= */}
      <section id="students" className="section" style={{ background: '#ffffff', padding: '90px 0', borderTop: '1px solid #e2e8f0' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 48,
              alignItems: 'center',
            }}
          >
            {/* Left: Eyebrow, Title, Subtitle, Photo Card */}
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#2563eb', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                ACADEMICS & ROSTER
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 38px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: 12 }}>
                Complete Student Academic Workspace
              </h2>
              <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.6, marginBottom: 24 }}>
                Everything teachers and students need in one intuitive platform.
              </p>

              <div
                style={{
                  borderRadius: 18,
                  overflow: 'hidden',
                  border: '1px solid #cbd5e1',
                  boxShadow: '0 12px 30px rgba(15, 23, 42, 0.08)',
                  background: '#f8fafc',
                }}
              >
                <img
                  src={timetableImg}
                  alt="Hinok Weekly Class Timetable Matrix"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
            </div>

            {/* Right: 6 Clean Square Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
              <div className="glass-card" style={{ padding: 18 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 10 }}>
                  <Clock size={18} />
                </div>
                <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Live Class Timetable</h3>
                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>View and manage live class schedules, period substitutions and room updates.</p>
              </div>

              <div className="glass-card" style={{ padding: 18 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 10 }}>
                  <CalendarCheck size={18} />
                </div>
                <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Digital Attendance</h3>
                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Track attendance in real-time with automatic absentee reports and analytics.</p>
              </div>

              <div className="glass-card" style={{ padding: 18 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 10 }}>
                  <BookOpen size={18} />
                </div>
                <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Learning Management</h3>
                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Share curriculum materials, daily assignments, and resources seamlessly.</p>
              </div>

              <div className="glass-card" style={{ padding: 18 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 10 }}>
                  <FileCheck size={18} />
                </div>
                <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Online Exams & Grades</h3>
                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Create, schedule and evaluate exams with automated grading rules.</p>
              </div>

              <div className="glass-card" style={{ padding: 18 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 10 }}>
                  <Award size={18} />
                </div>
                <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Official Certificates & TC</h3>
                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Apply and print Bonafide, Character, and Transfer Certificates with seal.</p>
              </div>

              <div className="glass-card" style={{ padding: 18 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 10 }}>
                  <Package size={18} />
                </div>
                <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Library & Media Center</h3>
                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Search books by ISBN/author, view available copies, and track due dates.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. TEACHERS & CLASSROOM OPERATIONS */}
      {/* ========================================================================= */}
      <section id="teachers" className="section" style={{ background: '#f8fafc', padding: '90px 0', borderTop: '1px solid #e2e8f0' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 48,
              alignItems: 'center',
            }}
          >
            {/* Left: Eyebrow, Title, Subtitle, 4 Cards, CTA */}
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#2563eb', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                TEACHERS & LEARNING
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 38px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: 12 }}>
                Classroom Operations & Grading Suite
              </h2>
              <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.6, marginBottom: 24 }}>
                Empower teachers with smart tools to manage classrooms and evaluate performance efficiently.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 24 }}>
                <div className="glass-card" style={{ padding: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <BarChart3 size={16} />
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>Gradebook & Reports</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Track assessment and generate detailed scorecards.</p>
                </div>

                <div className="glass-card" style={{ padding: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <BookOpen size={16} />
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>Assignment Manager</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Create, collect and review assignments online.</p>
                </div>

                <div className="glass-card" style={{ padding: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <Building2 size={16} />
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>Subject & Curriculum</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Plan lessons and track syllabus progress.</p>
                </div>

                <div className="glass-card" style={{ padding: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <MessageSquare size={16} />
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>Parent-Teacher Connect</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Communicate with parents and share feedback.</p>
                </div>
              </div>

              <button
                onClick={onOpenDemo}
                className="btn btn-primary"
                style={{ fontSize: 14, padding: '11px 22px', borderRadius: 8 }}
              >
                <span>View All Academic Features</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Right: Large Classroom Photo */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  borderRadius: 20,
                  overflow: 'hidden',
                  border: '1px solid #cbd5e1',
                  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.10)',
                  background: '#ffffff',
                }}
              >
                <img
                  src={classroomImg}
                  alt="Hinok Smart Classroom and Attendance"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>

              <div
                className="animate-float"
                style={{
                  position: 'absolute',
                  bottom: -15,
                  left: 20,
                  background: '#ffffff',
                  padding: '10px 16px',
                  borderRadius: 12,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#0f172a',
                }}
              >
                <Sparkles size={14} style={{ color: '#2563eb' }} />
                <span>Behavior & Remarks Tracking</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. ADMINISTRATION & LEADERSHIP */}
      {/* ========================================================================= */}
      <section id="leadership" className="section" style={{ background: '#ffffff', padding: '90px 0', borderTop: '1px solid #e2e8f0' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 48,
              alignItems: 'center',
            }}
          >
            {/* Left: Title, Subtitle & Analytical KPI Chart */}
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#2563eb', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                ADMINISTRATION & LEADERSHIP
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 38px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: 12 }}>
                Institutional Command & Analytics
              </h2>
              <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.6, marginBottom: 24 }}>
                Make data-driven decisions with powerful analytics and centralized institutional management.
              </p>

              <div
                className="glass-card"
                style={{
                  padding: 22,
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  boxShadow: '0 15px 35px rgba(15, 23, 42, 0.06)',
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                  <div style={{ background: '#ffffff', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Active Students</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '2px 0' }}>1,248</div>
                    <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>↑ +32 this month</div>
                  </div>

                  <div style={{ background: '#ffffff', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Today Attendance</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '2px 0' }}>98%</div>
                    <div style={{ fontSize: 11, color: '#2563eb', fontWeight: 600 }}>View Report →</div>
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0', marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Term Fees Realized</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>₹ 12,85,600</div>
                  </div>
                  <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 700, background: '#dcfce7', padding: '3px 8px', borderRadius: 6 }}>
                    +18% Collected
                  </span>
                </div>
              </div>
            </div>

            {/* Right: 5 Cards & Blue CTA Button */}
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 20 }}>
                <div className="glass-card" style={{ padding: 18 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <BarChart3 size={16} />
                  </div>
                  <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Dashboard & Key Metrics</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Real-time insights into academic and administrative data.</p>
                </div>

                <div className="glass-card" style={{ padding: 18 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <Users size={16} />
                  </div>
                  <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Student 360° View</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Unified profile with academics, fees, behavior & medical info.</p>
                </div>

                <div className="glass-card" style={{ padding: 18 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <UserPlus size={16} />
                  </div>
                  <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Admission & CRM</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Manage inquiries, admissions and student enrollments.</p>
                </div>

                <div className="glass-card" style={{ padding: 18 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <UserCheck size={16} />
                  </div>
                  <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>HR & Staff Management</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Manage staff records, roles, and faculty assignments.</p>
                </div>

                <div className="glass-card" style={{ padding: 18, gridColumn: 'span 2' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <Clock size={16} />
                  </div>
                  <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Timetable Management</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, margin: 0 }}>Auto-generate and manage institutional master timetables.</p>
                </div>
              </div>

              <button
                onClick={onOpenDemo}
                className="btn btn-primary"
                style={{ fontSize: 14, padding: '11px 22px', borderRadius: 8, width: '100%' }}
              >
                <span>Explore Admin Features</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. FINANCE & OPERATIONS */}
      {/* ========================================================================= */}
      <section id="finance" className="section" style={{ background: '#f8fafc', padding: '90px 0', borderTop: '1px solid #e2e8f0' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 48,
              alignItems: 'center',
            }}
          >
            {/* Left: Eyebrow, Title, Subtitle, 5 Cards & CTA */}
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#2563eb', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                FINANCE & OPERATIONS
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 38px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: 12 }}>
                Fee Billing, Invoicing & Counter Clearance
              </h2>
              <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.6, marginBottom: 24 }}>
                Automate your financial operations, fee receipts and staff payroll.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <DollarSign size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Fee Heads</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Tuition, transport & lab structures.</p>
                </div>

                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <FileText size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Invoicing</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Generate invoices with due dates.</p>
                </div>

                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <CreditCard size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>UPI & Online</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Instant gateway & QR collections.</p>
                </div>

                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <Printer size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>POS Counter</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Instant stamped receipts at desk.</p>
                </div>

                <div className="glass-card" style={{ padding: 14, gridColumn: 'span 2' }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <FileText size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Staff Payroll & Slips</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Monthly basic pay, allowances & salary slip export.</p>
                </div>
              </div>

              <button
                onClick={onOpenDemo}
                className="btn btn-primary"
                style={{ fontSize: 14, padding: '11px 22px', borderRadius: 8 }}
              >
                <span>Explore Finance Features</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Right: Smartphone Digital Receipt Frame */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: '280px',
                  background: '#ffffff',
                  borderRadius: 24,
                  border: '8px solid #0f172a',
                  padding: 20,
                  boxShadow: '0 25px 50px rgba(0, 0, 0, 0.15)',
                }}
              >
                <div style={{ textAlign: 'center', paddingTop: 10, paddingBottom: 20 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto' }}>
                    <CheckCircle2 size={26} />
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Payment Received</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>₹ 12,450</div>
                  <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 700 }}>● Transaction Success</div>
                </div>

                <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: 14, fontSize: 11.5, color: '#475569', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Student:</span>
                    <strong>Aarav Sharma</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Class:</span>
                    <strong>Grade 10 - A</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Mode:</span>
                    <strong>UPI QR Instant</strong>
                  </div>
                </div>

                <button className="btn btn-primary" style={{ width: '100%', fontSize: 12, padding: '8px 12px', marginTop: 20, borderRadius: 8 }}>
                  Print Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. CAMPUS MANAGEMENT & SAFETY */}
      {/* ========================================================================= */}
      <section id="transport" className="section" style={{ background: '#ffffff', padding: '90px 0', borderTop: '1px solid #e2e8f0' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 48,
              alignItems: 'center',
            }}
          >
            {/* Left: Title, Subtitle, 4 Cards & CTA */}
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#2563eb', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                CAMPUS MANAGEMENT
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 38px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: 12 }}>
                School Fleet, Hostel & Gate Pass
              </h2>
              <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.6, marginBottom: 24 }}>
                Manage campus facilities, fleet logistics, hostel blocks, and student safety with ease.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 24 }}>
                <div className="glass-card" style={{ padding: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <Truck size={16} />
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>Fleet Management</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Manage vehicles, fitness dates, routes, and drivers.</p>
                </div>

                <div className="glass-card" style={{ padding: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <Hotel size={16} />
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>Hostel Management</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Allocate rooms, AC/non-AC types, and wardens.</p>
                </div>

                <div className="glass-card" style={{ padding: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <MapPin size={16} />
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>Transport Tracking</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Pickup points, arrival timings, and rider allocation.</p>
                </div>

                <div className="glass-card" style={{ padding: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 8 }}>
                    <ShieldCheck size={16} />
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>Visitor Gate Desk</h3>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Track visitor check-ins, phone numbers & departure logs.</p>
                </div>
              </div>

              <button
                onClick={onOpenDemo}
                className="btn btn-primary"
                style={{ fontSize: 14, padding: '11px 22px', borderRadius: 8 }}
              >
                <span>Explore Campus Features</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Right: Bus Fleet Photo */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  borderRadius: 20,
                  overflow: 'hidden',
                  border: '1px solid #cbd5e1',
                  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.10)',
                  background: '#f8fafc',
                }}
              >
                <img
                  src={transportImg}
                  alt="School Fleet Transport and Security"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>

              <div
                className="animate-float"
                style={{
                  position: 'absolute',
                  bottom: -15,
                  left: 20,
                  background: '#ffffff',
                  padding: '10px 16px',
                  borderRadius: 12,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#0f172a',
                }}
              >
                <ShieldCheck size={14} style={{ color: '#2563eb' }} />
                <span>Dedicated Support & Gate Logs</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. COMMUNICATION & PARENTS */}
      {/* ========================================================================= */}
      <section id="parents" className="section" style={{ background: '#f8fafc', padding: '90px 0', borderTop: '1px solid #e2e8f0' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 48,
              alignItems: 'center',
            }}
          >
            {/* Left: Eyebrow, Title, Subtitle, 6 Cards & CTA */}
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#2563eb', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                COMMUNICATION & PARENTS
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 38px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: 12 }}>
                Real-Time Parent Notifications & Fee Payments
              </h2>
              <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.6, marginBottom: 24 }}>
                Keep parents informed and engaged through instant communication.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <Bell size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Instant Notifications</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Attendance, fees, events & more.</p>
                </div>

                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <CreditCard size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Fee Reminders</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Automated alerts for upcoming dues.</p>
                </div>

                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <Send size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Announcements</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Broadcast news to parents.</p>
                </div>

                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <Users size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Direct Parent Portal</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Track academic progress.</p>
                </div>

                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <FileCheck size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Progress Reports</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Real-time marks & feedback.</p>
                </div>

                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: 6 }}>
                    <Smartphone size={14} />
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Access on Mobile</h3>
                  <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.3, margin: 0 }}>Mobile portal for parents & staff.</p>
                </div>
              </div>

              <button
                onClick={onOpenDemo}
                className="btn btn-primary"
                style={{ fontSize: 14, padding: '11px 22px', borderRadius: 8 }}
              >
                <span>Explore Communication Features</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Right: Parent Family Photo */}
            <div
              style={{
                borderRadius: 20,
                overflow: 'hidden',
                border: '1px solid #cbd5e1',
                boxShadow: '0 20px 45px rgba(15, 23, 42, 0.10)',
                background: '#ffffff',
              }}
            >
              <img
                src={parentImg}
                alt="Hinok Parent Experience"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. ALL-IN-ONE 24+ MODULE INSTITUTIONAL ECOSYSTEM DIRECTORY */}
      {/* ========================================================================= */}
      <section id="all-modules" className="section" style={{ background: '#ffffff', padding: '90px 0', borderTop: '1px solid #e2e8f0' }}>
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#2563eb', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
              FULL PLATFORM MATRIX
            </div>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: 12 }}>
              All 24+ Institutional Modules in One Place
            </h2>
            <p style={{ fontSize: 15.5, color: '#64748b', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
              Hinok replaces 5+ disconnected tools with a unified architecture.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 20,
              marginBottom: 40,
            }}
          >
            {[
              { icon: Users, title: 'Student 360 Directory', desc: 'Roster, roll numbers, class sections, medical tags & guardian links.', tag: 'People' },
              { icon: UserPlus, title: 'Admissions CRM', desc: 'Enquiry pipeline, document verification & enrollment funnel.', tag: 'CRM' },
              { icon: CalendarCheck, title: '30-Sec Daily Attendance', desc: 'Instant roll call register with automated absentee SMS triggers.', tag: 'Academics' },
              { icon: Clock, title: 'Class Timetable Matrix', desc: 'Period allocations, room mapping, and teacher conflict engine.', tag: 'Academics' },
              { icon: FileCheck, title: 'Examinations & Grades', desc: 'Term date sheets, marks entry, pass/fail checks & report cards.', tag: 'Academics' },
              { icon: BookOpen, title: 'Homework & LMS', desc: 'Subject assignments, due dates, instructions & submission logs.', tag: 'Academics' },
              { icon: CreditCard, title: 'Fee Invoicing & Dues', desc: 'Tuition, transport, lab fee heads & overdue tracking.', tag: 'Finance' },
              { icon: Printer, title: 'Counter POS & Receipts', desc: 'UPI QR code, cash counter reconciliation & stamped tax receipts.', tag: 'Finance' },
              { icon: FileText, title: 'Staff HR & Payroll', desc: 'Employee records, monthly allowances, EPF deductions & pay slips.', tag: 'Finance' },
              { icon: Truck, title: 'Fleet & Route Tracking', desc: 'Bus registrations, driver contacts, pickup stops & student riders.', tag: 'Campus' },
              { icon: ShieldCheck, title: 'Visitor Gate Pass Desk', desc: 'Campus security desk, visitor phone, host teacher & exit logs.', tag: 'Safety' },
              { icon: Hotel, title: 'Hostel & Boarding', desc: 'Hostel blocks, AC/non-AC rooms, bed capacities & warden logs.', tag: 'Campus' },
              { icon: Package, title: 'Library & Media Center', desc: 'ISBN book catalog, copy counts, 1-click issue & return fines.', tag: 'Campus' },
              { icon: Package, title: 'Stores & Inventory', desc: 'Lab equipment, classroom supplies & low-stock threshold alerts.', tag: 'Campus' },
              { icon: Award, title: 'Certificates & TC', desc: 'Official Bonafide, Character, and Transfer Certificates with seal.', tag: 'Registry' },
              { icon: Bell, title: 'Notice Board Circulars', desc: 'Targeted announcements for School, Staff, Students & Parents.', tag: 'Comms' },
              { icon: Calendar, title: 'Institutional Calendar', desc: 'Term dates, gazetted holidays, sports days & examination schedules.', tag: 'Comms' },
              { icon: MessageSquare, title: 'Messages & SMS Broadcasts', desc: 'Direct parent-teacher communication & bulk SMS notifications.', tag: 'Comms' },
              { icon: ShieldAlert, title: 'Discipline Incident Log', desc: 'Student conduct logs, severity levels & parent meeting notes.', tag: 'Safety' },
              { icon: CalendarCheck, title: 'Leave Management', desc: 'Staff and student leave applications with approval workflows.', tag: 'HR' },
              { icon: BarChart3, title: 'Reports & BI Analytics', desc: 'Attendance trends, fee recovery aging & grade distributions.', tag: 'Analytics' },
              { icon: Lock, title: 'Multi-Tenant Console', desc: 'Multi-branch isolation, data encryption & RBAC permissions.', tag: 'Platform' },
              { icon: Command, title: 'Command Palette (Ctrl+K)', desc: 'Instant desktop-grade keyboard search across all modules.', tag: 'Platform' },
              { icon: Download, title: 'Bulk CSV Import / Export', desc: 'High-speed data migration with automated relational validation.', tag: 'Platform' },
            ].map((m, i) => {
              const Icon = m.icon;
              return (
                <div key={i} className="glass-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                        <Icon size={16} />
                      </div>
                      <span style={{ fontSize: 10.5, fontWeight: 700, background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: 6 }}>
                        {m.tag}
                      </span>
                    </div>
                    <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                      {m.title}
                    </h3>
                    <p style={{ fontSize: 12.5, color: '#64748b', lineHeight: 1.4, margin: 0 }}>
                      {m.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: 'center' }}>
            <button
              onClick={onOpenDemo}
              className="btn btn-primary"
              style={{ fontSize: 14, padding: '12px 28px', borderRadius: 10 }}
            >
              <span>Book a Live Walkthrough for Your School</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
