import React, { useState } from 'react';
import {
  GraduationCap,
  Users,
  UserCheck,
  UserPlus,
  CreditCard,
  CalendarCheck,
  Clock,
  FileCheck,
  BookOpen,
  Building2,
  DollarSign,
  ShieldCheck,
  Truck,
  Hotel,
  Package,
  Bell,
  Calendar,
  MessageSquare,
  Award,
  ShieldAlert,
  Sparkles,
  Command,
  Check,
  ArrowRight,
  Layers,
} from 'lucide-react';

const categories = [
  { id: 'people', label: 'People & Admissions', icon: Users },
  { id: 'academics', label: 'Academics & Grading', icon: BookOpen },
  { id: 'finance', label: 'Finance & Payroll', icon: DollarSign },
  { id: 'campus', label: 'Campus & Safety', icon: ShieldCheck },
  { id: 'comms', label: 'Community & Compliance', icon: Bell },
  { id: 'platform', label: 'Platform & Super Admin', icon: Sparkles },
];

const featuresData = {
  people: [
    {
      icon: GraduationCap,
      title: 'Student 360° Register',
      tag: 'Core Registry',
      desc: 'Complete academic, attendance, guardian, fee dues, and disciplinary profile history in a single centralized screen.',
      highlights: ['Batch CSV/Excel Import & Export', 'Instant Password Reset for Student Portal', 'Status Lifecycle (Active, Alumni, Withdrawn)'],
    },
    {
      icon: Users,
      title: 'Parents & Guardians Directory',
      tag: 'Class Breakdown',
      desc: 'Organized directory of parents linked directly to students, classes, and sections with login activation status.',
      highlights: ['Class-wise Guardian Filtering', 'Direct Portal Login IDs', 'Contact & Emergency Channels'],
    },
    {
      icon: UserCheck,
      title: 'Staff & Teachers Management',
      tag: 'HR & Workload',
      desc: 'Manage teaching faculty and non-teaching staff, department workloads, salary allocations, and homeroom teachers.',
      highlights: ['Role-based Permissions Matrix', 'Homeroom Class Teacher Allotments', 'Staff Credential Management'],
    },
    {
      icon: UserPlus,
      title: 'Admissions CRM Pipeline',
      tag: 'Lead Conversion',
      desc: 'Track prospective student inquiries from initial contact to entrance exam, fee deposit, and 1-click official enrollment.',
      highlights: ['Kanban Stage Workflow', 'Enquiry Source Analytics', 'Zero-friction Student Auto-admit'],
    },
    {
      icon: CreditCard,
      title: 'ID Card Studio (CR80 & QR)',
      tag: 'PVC Ready',
      desc: 'Generate printable dual-sided institutional ID cards with high-density photo placement, barcode, and dynamic QR verification.',
      highlights: ['Batch CR80 Printable PDF Layout', 'Emergency Medical & Blood Group Tags', 'Dynamic Online Verification QR'],
    },
  ],
  academics: [
    {
      icon: CalendarCheck,
      title: 'Daily Attendance & SMS Alerts',
      tag: 'Real-time Matrix',
      desc: 'Morning class attendance with Present, Absent, Late, and Half-day statuses with instant automated alerts to parents.',
      highlights: ['1-Click SMS / WhatsApp Absentee Alerts', 'Monthly % Analytics & Defaulters', 'Teacher Homeroom Quick Roster'],
    },
    {
      icon: Clock,
      title: 'Class Timetable Matrix',
      tag: 'Conflict Engine',
      desc: 'Visual schedule builder across periods, weekdays, subject allocations, classrooms, and teacher availability.',
      highlights: ['Teacher Overlap Conflict Detection', 'Printable Class & Teacher Schedules', 'Room & Lab Space Optimization'],
    },
    {
      icon: FileCheck,
      title: 'Exams & Term Report Cards',
      tag: 'Auto-Grading',
      desc: 'Set up examination schedules, define grade scales (CBSE/ICSE/IB), enter marks with instant GPA and printable report sheets.',
      highlights: ['Term-wise Subject Score Sheets', 'Automatic Rank & Grade Calculations', 'Ready-to-Print Digital Report Cards'],
    },
    {
      icon: BookOpen,
      title: 'Homework & Assignment Desk',
      tag: 'LMS Lite',
      desc: 'Publish homework assignments with submission deadlines, instructions, and target class attachments.',
      highlights: ['Class & Subject Specific Targeting', 'Submission Status Tracking', 'Parent Visibility on Student Portal'],
    },
    {
      icon: Building2,
      title: 'Classes & Subject Master',
      tag: 'Curriculum Core',
      desc: 'Configure grade levels, section capacities, core/elective subjects, and assign qualified teachers.',
      highlights: ['Dynamic Section Capacity Enforcement', 'Elective & Core Categorization', 'Academic Year Syllabus Structure'],
    },
  ],
  finance: [
    {
      icon: CreditCard,
      title: 'Fees & Invoicing Master',
      tag: 'Multi-Head Billing',
      desc: 'Generate student invoices across Tuition, Transport, Lab, Hostel, and Annual charges with customizable due dates.',
      highlights: ['Automatic Due Date Reminders', 'Partial Payment Installments', 'Real-time Defaulters Tracking'],
    },
    {
      icon: DollarSign,
      title: 'Point-of-Sale Fee Collection',
      tag: 'Instant Receipts',
      desc: 'Collect fees at the desk via Cash, UPI, Net Banking, Card, or Cheque with immediate digital receipt printing.',
      highlights: ['Printable Formal Fee Receipts', 'Payment Mode Audit Reconciliation', 'Zero Balance Clearance Slips'],
    },
    {
      icon: DollarSign,
      title: 'Staff Payroll & Payslips',
      tag: 'HR Finance',
      desc: 'Automated salary register calculating base earnings, allowances, deductions, and downloadable PDF payslips.',
      highlights: ['One-click Monthly Disbursement', 'Detailed Deduction Breakdowns', 'Annual Staff Compensation Logs'],
    },
  ],
  campus: [
    {
      icon: ShieldCheck,
      title: 'Visitor Gate Desk',
      tag: 'Front Gate Security',
      desc: 'Digital check-in log for visitors, parents, and contractors with photo badge numbers and host verification.',
      highlights: ['Real-time Check-in / Check-out Clock', 'Badge Number & Purpose Log', 'Security Audit Trail'],
    },
    {
      icon: Truck,
      title: 'School Transportation Fleet',
      tag: 'Routes & Stops',
      desc: 'Manage school buses, drivers, route stops with morning/evening timings, and student rider assignments.',
      highlights: ['Route Capacity Monitoring', 'Driver & Vehicle License Compliance', 'Broadcast ETA / Delay Alerts'],
    },
    {
      icon: Hotel,
      title: 'Hostel & Boarding Rooms',
      tag: 'Dormitory Master',
      desc: 'Manage hostel buildings, room categories (AC/Non-AC), bed capacities, and student allocations.',
      highlights: ['Real-time Room Occupancy Ratio', 'Student Bed Allotment History', 'Warden & Resident Communication'],
    },
    {
      icon: BookOpen,
      title: 'Library & Media Catalog',
      tag: 'ISBN Tracking',
      desc: 'Catalog thousands of books by ISBN, author, and rack location with an automated issue, return, and overdue fines counter.',
      highlights: ['Instant Barcode / Title Search', 'Automated Overdue Fines Calculation', 'Student Borrowing History'],
    },
    {
      icon: Package,
      title: 'Stores & Asset Inventory',
      tag: 'Supply Control',
      desc: 'Track school assets, uniforms, stationery, sports goods, and lab equipment with low-stock alerts.',
      highlights: ['Low-Stock Reorder Notifications', 'Category & Department Allotment', 'Vendor & Procurement Pricing'],
    },
  ],
  comms: [
    {
      icon: Bell,
      title: 'Digital Notice Board',
      tag: 'Announcements',
      desc: 'Broadcast targeted circulars to All, Staff, Students, or Parents with pinned priority banners.',
      highlights: ['Audience-Specific Targeting', 'Pinned Urgent Alerts', 'Real-time Student & Parent Feed'],
    },
    {
      icon: Calendar,
      title: 'Institutional Academic Calendar',
      tag: 'Year Planner',
      desc: 'Synchronized calendar for term holidays, examination dates, cultural fests, and parent-teacher meetings.',
      highlights: ['Color-Coded Event Categories', 'Multi-day Event Spans', 'Staff & Parent Calendar Sync'],
    },
    {
      icon: MessageSquare,
      title: 'SMS & WhatsApp Broadcasts',
      tag: 'Direct Messaging',
      desc: 'Send personalized notifications, rain holiday alerts, or fee reminders directly to entire classes or guardians.',
      highlights: ['Emergency Weather / Holiday Broadcasts', 'Fee Defaulter Specific SMS', 'Direct Parent-Staff Inquiry Desk'],
    },
    {
      icon: Award,
      title: 'Certificates & Transfer TC',
      tag: 'Document Studio',
      desc: 'Generate official Transfer Certificates (TC), Bonafide Certificates, and Merit Awards with one click.',
      highlights: ['Customizable Institutional Templates', 'Official Verification Numbering', 'Instant Print-ready PDF'],
    },
    {
      icon: ShieldAlert,
      title: 'Discipline & Incident Log',
      tag: 'Counseling & Records',
      desc: 'Record and track student behavioral incidents, severity levels, counseling notes, and parent remediation.',
      highlights: ['Confidential Incident Records', 'Action & Follow-up Tracking', 'Administrative Oversight'],
    },
  ],
  platform: [
    {
      icon: Sparkles,
      title: 'Multi-Tenant Platform Console',
      tag: 'Super Admin',
      desc: 'Manage multiple school branches, subscription tiers, and global system metrics from a unified SaaS console.',
      highlights: ['Isolated Tenant Data Partitioning', 'Branch Onboarding in Seconds', 'Global System Health Telemetry'],
    },
    {
      icon: Command,
      title: 'Global Command Palette (Ctrl+K)',
      tag: 'Blazing Fast',
      desc: 'Desktop-grade keyboard shortcuts to search any student, navigate registers, or trigger quick actions in milliseconds.',
      highlights: ['Keyboard-First Navigation', 'Instant Global Search', 'Fast Context Switching'],
    },
  ],
};

export default function FeatureExplorer({ onOpenDemo }) {
  const [activeTab, setActiveTab] = useState('people');

  return (
    <section id="features" className="section" style={{ background: '#f8fafc' }}>
      <div className="container">
        <div className="section-header">
          <div className="badge badge-blue" style={{ marginBottom: 12 }}>
            <Layers size={14} />
            <span>Complete Platform Capabilities</span>
          </div>
          <h2 className="section-title">Every Tool Your School Needs. None of the Bloat.</h2>
          <p className="section-subtitle">
            Hinok replaces disconnected spreadsheets, separate ID card tools, third-party SMS software, and legacy ERPs into one cohesive, modern system.
          </p>
        </div>

        {/* Category Pill Switcher */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 48,
          }}
        >
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeTab === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 20px',
                  borderRadius: 12,
                  fontSize: 14,
                  fontWeight: 600,
                  transition: 'all 0.25s ease',
                  background: isActive
                    ? 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)'
                    : '#f8fafc',
                  color: isActive ? '#ffffff' : '#475569',
                  border: isActive
                    ? '1px solid #1d4ed8'
                    : '1px solid #e2e8f0',
                  boxShadow: isActive ? '0 4px 16px rgba(37, 99, 235, 0.3)' : 'none',
                }}
              >
                <Icon size={16} style={{ color: isActive ? '#fff' : '#2563eb' }} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feature Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: 24,
            marginBottom: 60,
          }}
        >
          {featuresData[activeTab].map((item, idx) => {
            const ItemIcon = item.icon;
            return (
              <div
                key={idx}
                className="glass-card"
                style={{
                  padding: '30px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 12,
                        background: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#2563eb',
                      }}
                    >
                      <ItemIcon size={22} />
                    </div>
                    <span className="badge badge-blue" style={{ fontSize: 11.5, padding: '3px 10px' }}>
                      {item.tag}
                    </span>
                  </div>

                  <h3 style={{ fontSize: 19, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>
                    {item.title}
                  </h3>

                  <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.6, marginBottom: 20 }}>
                    {item.desc}
                  </p>
                </div>

                <div
                  style={{
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  {item.highlights.map((h, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#334155' }}>
                      <Check size={14} style={{ color: '#2563eb', flexShrink: 0 }} />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA Banner inside Features */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
            borderRadius: 20,
            padding: '36px 40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 20,
            boxShadow: '0 15px 40px rgba(30, 58, 138, 0.25)',
          }}
        >
          <div>
            <h3 style={{ fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 6 }}>
              Want to see Hinok configured for your specific curriculum?
            </h3>
            <p style={{ fontSize: 14.5, color: '#bfdbfe', margin: 0 }}>
              Schedule a 15-minute live preview tailored to your school's grading system and student size.
            </p>
          </div>
          <button onClick={onOpenDemo} className="btn" style={{ background: '#ffffff', color: '#1e40af', fontWeight: 700, padding: '12px 24px' }}>
            <span>Request Demo Access</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
