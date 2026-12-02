import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Sparkles,
  CreditCard,
  GraduationCap,
  CalendarCheck,
  DollarSign,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Zap,
  MousePointer,
  ChevronRight,
} from 'lucide-react';

const videoChapters = [
  {
    time: '00:00',
    title: 'Executive Dashboard & Metrics',
    module: 'Dashboard',
    icon: Sparkles,
    badge: 'Morning Pulse',
    preview: {
      title: 'Institutional Morning Command Center',
      tag: 'Live Real-time KPI Sync',
      cursorAction: 'Inspecting live attendance & fee recovery metrics',
      kpis: [
        { label: 'Active Students', val: '1,480', sub: '98.6% retention' },
        { label: 'Today Attendance', val: '96.8%', sub: 'SMS alerts triggered' },
        { label: 'Fee Realized', val: '₹48.60L', sub: '92.4% collected' },
      ],
      description: 'The morning pulse of the entire school: active student counts, absentee alerts, and daily collections in real-time.',
    },
  },
  {
    time: '00:45',
    title: 'Student 360° Profile & Roster',
    module: 'Student 360',
    icon: GraduationCap,
    badge: 'Master Record',
    preview: {
      title: 'Complete Lifecycle History & Medical Tags',
      tag: 'Zero Data Fragmentation',
      cursorAction: 'Pulling up Aarav Sharma (Grade 10-A) 360° history',
      kpis: [
        { label: 'Student ID', val: 'HIN-2026-081', sub: 'Grade 10 · Sec A' },
        { label: 'Parent Link', val: 'Dr. Rajesh', sub: '+91 98765 43210' },
        { label: 'Medical Alert', val: 'Asthmatic', sub: 'Emergency inhaler' },
      ],
      description: 'Single-pane student profile with attendance record, exam marks, fee dues, and guardian contact channels.',
    },
  },
  {
    time: '01:30',
    title: 'PVC ID Card Studio with Dynamic QR',
    module: 'ID Cards',
    icon: CreditCard,
    badge: 'CR80 Vector Print',
    preview: {
      title: 'Batch CR80 Printable Badge Designer',
      tag: 'Vector High-DPI Print',
      cursorAction: 'Exporting 44 high-res PVC student identity cards with live QR',
      kpis: [
        { label: 'Print Standard', val: 'CR80 PVC', sub: '85.6mm × 54mm' },
        { label: 'Dynamic QR', val: 'Instant Scan', sub: 'verify.hinok.school' },
        { label: 'Batch PDF', val: '1-Click Export', sub: 'Full class layout' },
      ],
      description: 'Instantly design and batch-print dual-sided PVC student and staff cards with auto-generated secure QR codes.',
    },
  },
  {
    time: '02:15',
    title: 'Daily Attendance & Instant SMS',
    module: 'Attendance',
    icon: CalendarCheck,
    badge: '30-Sec Roll Call',
    preview: {
      title: 'Class Register & Absentee Parent Broadcast',
      tag: '30-Second Roll Call',
      cursorAction: 'Triggering 3 automated SMS/WhatsApp alerts to absent parents',
      kpis: [
        { label: 'Present Today', val: '41 / 44', sub: 'Grade 10-A' },
        { label: 'Absent Students', val: '3 Absentees', sub: 'Parent notified' },
        { label: 'SMS Delivery', val: '100% Sent', sub: 'WhatsApp & SMS' },
      ],
      description: 'Teachers take morning attendance in 30 seconds. Absentee parents receive automatic SMS alerts immediately.',
    },
  },
  {
    time: '03:00',
    title: 'Counter Fee Collection & Receipts',
    module: 'Fee Billing',
    icon: DollarSign,
    badge: 'Zero Leakage',
    preview: {
      title: 'Multi-Mode Collection & Stamped Invoices',
      tag: 'Zero Revenue Leakage',
      cursorAction: 'Reconciling ₹33,000 Term 1 Tuition & generating formal tax receipt',
      kpis: [
        { label: 'Term Tuition', val: '₹24,000', sub: 'Tuition & Transport' },
        { label: 'Counter Mode', val: 'UPI / Cash', sub: 'Reconciled in real-time' },
        { label: 'Print Receipt', val: 'Official Tax', sub: 'Digital clearance' },
      ],
      description: 'Collect school fees via UPI, Cash, or Cheque with immediate digital receipt printing and automatic dues tracking.',
    },
  },
];

export default function ProductVideoTour({ onOpenDemo }) {
  const [currentChapter, setCurrentChapter] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Auto-advance video demo timeline
  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            setCurrentChapter((ch) => (ch + 1) % videoChapters.length);
            return 0;
          }
          return prev + (1.2 * playbackSpeed);
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed]);

  const active = videoChapters[currentChapter];
  const Icon = active.icon;

  const handleSelectChapter = (idx) => {
    setCurrentChapter(idx);
    setProgress(0);
    setIsPlaying(true);
  };

  const toggleSpeed = () => {
    setPlaybackSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1));
  };

  return (
    <section id="video-tour" className="section" style={{ background: '#ffffff', paddingTop: 80, paddingBottom: 100 }}>
      <div className="container">
        <div className="section-header">
          <div className="badge badge-blue" style={{ marginBottom: 12 }}>
            <Play size={14} style={{ fill: '#2563eb', stroke: '#2563eb' }} />
            <span>Interactive Video Tour</span>
          </div>
          <h2 className="section-title">See Hinok in Action</h2>
          <p className="section-subtitle">
            Experience our 3-minute video overview showcasing live student records, PVC ID printing, attendance alerts, and fee receipts.
          </p>
        </div>

        {/* Video Player Shell */}
        <div
          className="glass-card"
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            borderRadius: 24,
            border: '1px solid #cbd5e1',
            background: '#0f172a',
            overflow: 'hidden',
            boxShadow: '0 25px 60px rgba(15, 23, 42, 0.22)',
            position: 'relative',
          }}
        >
          {/* Top Video Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 20px',
              background: 'rgba(15, 23, 42, 0.95)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              color: '#fff',
              fontSize: 13,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: isPlaying ? '#10b981' : '#f59e0b',
                  boxShadow: isPlaying ? '0 0 10px #10b981' : 'none',
                }}
              />
              <span style={{ fontWeight: 700, color: '#f8fafc' }}>
                Hinok Product Overview · Chapter {currentChapter + 1} of {videoChapters.length}: {active.title}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  fontSize: 11,
                  background: 'rgba(37, 99, 235, 0.25)',
                  color: '#93c5fd',
                  padding: '3px 10px',
                  borderRadius: 20,
                  border: '1px solid rgba(59, 130, 246, 0.4)',
                  fontWeight: 600,
                }}
              >
                1080p 60FPS Video Simulation
              </span>
            </div>
          </div>

          {/* Main Video Viewport Screen */}
          <div
            style={{
              padding: '40px 36px',
              minHeight: '460px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #0b1329 0%, #060b18 100%)',
              color: '#ffffff',
              position: 'relative',
            }}
          >
            {/* Animated Glow behind screen */}
            <div
              className="ambient-glow glow-blue"
              style={{ top: '20%', left: '40%', width: '450px', height: '280px' }}
            />

            {/* Screen Content */}
            <div style={{ maxWidth: '860px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      boxShadow: '0 8px 20px rgba(37, 99, 235, 0.4)',
                    }}
                  >
                    <Icon size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: 12, color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {active.module} Module Demo
                    </span>
                    <h3 style={{ fontSize: 24, fontWeight: 800, color: '#ffffff', margin: 0 }}>
                      {active.preview.title}
                    </h3>
                  </div>
                </div>

                <div
                  style={{
                    background: 'rgba(37, 99, 235, 0.2)',
                    border: '1px solid rgba(56, 189, 248, 0.4)',
                    padding: '6px 14px',
                    borderRadius: 20,
                    fontSize: 12,
                    color: '#38bdf8',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <MousePointer size={13} />
                  <span>{active.preview.cursorAction}</span>
                </div>
              </div>

              <p style={{ fontSize: 15, color: '#94a3b8', lineHeight: 1.6, marginBottom: 28 }}>
                {active.preview.description}
              </p>

              {/* Interactive KPI Tiles simulating live software output */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 16,
                  marginBottom: 10,
                }}
              >
                {active.preview.kpis.map((k, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      padding: '18px 20px',
                      borderRadius: 14,
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>{k.label}</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#ffffff' }}>{k.val}</div>
                    <div style={{ fontSize: 11.5, color: '#38bdf8', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} />
                      <span>{k.sub}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Timeline & Controls Bar */}
          <div
            style={{
              padding: '16px 24px',
              background: '#0f172a',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            {/* Progress Bar */}
            <div
              style={{
                width: '100%',
                height: 6,
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: 4,
                marginBottom: 16,
                overflow: 'hidden',
                cursor: 'pointer',
              }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const pct = (clickX / rect.width) * 100;
                setProgress(pct);
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #38bdf8, #2563eb)',
                  borderRadius: 4,
                  transition: 'width 0.1s linear',
                }}
              />
            </div>

            {/* Bottom Controls & Chapter Buttons */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 16,
              }}
            >
              {/* Play / Pause / Reset */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: '#2563eb',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}
                </button>

                <button
                  onClick={() => {
                    setProgress(0);
                    setIsPlaying(true);
                  }}
                  style={{
                    background: 'transparent',
                    color: '#94a3b8',
                    padding: 8,
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}
                  title="Restart Chapter"
                >
                  <RotateCcw size={16} />
                </button>

                <span style={{ fontSize: 12.5, color: '#94a3b8', fontWeight: 600 }}>
                  {active.time} / 03:45
                </span>
              </div>

              {/* Chapter Jump Tabs */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {videoChapters.map((ch, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectChapter(idx)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: currentChapter === idx ? 'rgba(37, 99, 235, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                      color: currentChapter === idx ? '#38bdf8' : '#94a3b8',
                      border: currentChapter === idx ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid transparent',
                    }}
                  >
                    {ch.module}
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  onClick={toggleSpeed}
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: '#93c5fd',
                    padding: '4px 8px',
                    borderRadius: 6,
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  title="Playback Speed"
                >
                  {playbackSpeed}x
                </button>

                <button
                  onClick={() => setIsMuted(!isMuted)}
                  style={{ background: 'transparent', color: '#94a3b8', padding: 6, cursor: 'pointer' }}
                >
                  {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                </button>

                <button
                  onClick={onOpenDemo}
                  className="btn btn-primary"
                  style={{ padding: '8px 16px', fontSize: 13 }}
                >
                  <span>Book Live Tour</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
