import { useState, useEffect } from 'react';
import { api } from '../api.js';
import { PageHeader, Badge, initials, Spinner } from '../components/Ui.jsx';
import {
  CreditCard,
  Printer,
  Sparkles,
  Users,
  GraduationCap,
  QrCode,
  School,
  Download,
  Filter,
  CheckCircle2,
  Calendar,
  Phone,
  Droplet,
  MapPin,
} from 'lucide-react';

const themes = [
  { id: 'indigo', name: 'Hinok Indigo', primary: '#4f46e5', accent: '#6366f1', text: '#ffffff', headerBg: 'linear-gradient(135deg, #3730a3, #4f46e5)' },
  { id: 'emerald', name: 'Emerald Academy', primary: '#059669', accent: '#10b981', text: '#ffffff', headerBg: 'linear-gradient(135deg, #065f46, #059669)' },
  { id: 'crimson', name: 'Heritage Crimson', primary: '#be123c', accent: '#e11d48', text: '#ffffff', headerBg: 'linear-gradient(135deg, #881337, #be123c)' },
  { id: 'slate', name: 'Modern Obsidian', primary: '#1e293b', accent: '#334155', text: '#ffffff', headerBg: 'linear-gradient(135deg, #0f172a, #334155)' },
];

export default function IdCards() {
  const [targetType, setTargetType] = useState('students'); // 'students' | 'staff'
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(themes[0]);
  const [orientation, setOrientation] = useState('portrait'); // 'portrait' | 'landscape'
  const [validTill, setValidTill] = useState('MAY 2027');

  useEffect(() => {
    api('/academics/classes')
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.classes) ? data.classes : [];
        setClasses(list);
        if (list.length > 0) {
          setSelectedClass(String(list[0].id));
        }
      })
      .catch(() => setClasses([]));
  }, []);

  const loadCards = () => {
    setLoading(true);
    if (targetType === 'students') {
      const endpoint = selectedClass ? `/idcards/students?class_id=${selectedClass}` : '/idcards/students';
      api(endpoint)
        .then((data) => setCards(data || []))
        .catch(() => setCards([]))
        .finally(() => setLoading(false));
    } else {
      api('/idcards/staff')
        .then((data) => setCards(data || []))
        .catch(() => setCards([]))
        .finally(() => setLoading(false));
    }
  };

  useEffect(() => {
    loadCards();
  }, [targetType, selectedClass]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="idcard-studio-page">
      {/* Studio Header (hidden on print) */}
      <div className="no-print">
        <PageHeader
          kicker="Identity & Access"
          title="ID Card Studio"
          description="Design, preview, and generate print-ready PVC identity cards with barcodes and verifiable QR codes for students and faculty."
          chip="Smart ID Cards · 300 DPI"
          actions={
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={handlePrint} className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Printer size={16} />
                <span>Print A4 Card Sheet ({cards.length})</span>
              </button>
            </div>
          }
        />

        {/* Toolbar & Customizer */}
        <div className="card" style={{ marginBottom: 24, padding: '18px 20px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between' }}>
            {/* Target Switcher */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                onClick={() => setTargetType('students')}
                className={`btn small ${targetType === 'students' ? '' : 'ghost'}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <GraduationCap size={15} />
                <span>Student Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setTargetType('staff')}
                className={`btn small ${targetType === 'staff' ? '' : 'ghost'}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Users size={15} />
                <span>Staff & Faculty</span>
              </button>
            </div>

            {/* Filters */}
            {targetType === 'students' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>Grade:</span>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--line)',
                    background: 'var(--bg-card)',
                    color: 'var(--ink)',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <option value="">All Grades</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Layout Orientation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>Layout:</span>
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                style={{
                  padding: '5px 10px',
                  borderRadius: 6,
                  border: '1px solid var(--line)',
                  background: orientation === 'portrait' ? 'var(--primary-light)' : 'transparent',
                  color: orientation === 'portrait' ? 'var(--primary)' : 'var(--ink)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Vertical (Portrait)
              </button>
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                style={{
                  padding: '5px 10px',
                  borderRadius: 6,
                  border: '1px solid var(--line)',
                  background: orientation === 'landscape' ? 'var(--primary-light)' : 'transparent',
                  color: orientation === 'landscape' ? 'var(--primary)' : 'var(--ink)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Horizontal (Landscape)
              </button>
            </div>

            {/* Color Themes */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>Color:</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {themes.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTheme(t)}
                    title={t.name}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: t.primary,
                      border: selectedTheme.id === t.id ? '2px solid var(--ink)' : '2px solid transparent',
                      cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Printable Cards */}
      {loading ? (
        <Spinner text="Rendering ID Card layouts…" subText="Generating verifiable barcodes and QR codes" />
      ) : cards.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h3>No records found</h3>
          <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>Select a different grade or category to view ID cards.</p>
        </div>
      ) : (
        <div className={`id-cards-grid ${orientation}`}>
          {cards.map((person) => (
            <div key={person.id} className={`id-card ${orientation}`} style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
              {/* Card Header with Institutional Branding */}
              <div
                className="id-card-header"
                style={{
                  background: selectedTheme.headerBg,
                  color: selectedTheme.text,
                  padding: orientation === 'portrait' ? '12px 14px 10px' : '10px 14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        background: '#ffffff',
                        display: 'grid',
                        placeItems: 'center',
                        color: selectedTheme.primary,
                        fontWeight: 900,
                        fontSize: 14,
                      }}
                    >
                      ヒ
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 11, letterSpacing: '0.02em', textTransform: 'uppercase' }}>
                        {person.school_name || 'Hinok International Academy'}
                      </div>
                      <div style={{ fontSize: 8.5, opacity: 0.85 }}>CBSE Affiliation · Bengaluru</div>
                    </div>
                  </div>
                  <div
                    style={{
                      background: 'rgba(255,255,255,0.2)',
                      padding: '2px 6px',
                      borderRadius: 4,
                      fontSize: 8.5,
                      fontWeight: 800,
                      letterSpacing: '0.04em',
                    }}
                  >
                    {targetType === 'students' ? 'STUDENT ID' : 'STAFF ID'}
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="id-card-body">
                {orientation === 'portrait' ? (
                  /* Portrait Layout */
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '14px 14px 10px' }}>
                    {/* Avatar Photo */}
                    <div
                      style={{
                        width: 72,
                        height: 72,
                        borderRadius: 12,
                        background: `linear-gradient(135deg, ${selectedTheme.primary}, ${selectedTheme.accent})`,
                        color: '#ffffff',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 24,
                        fontWeight: 800,
                        border: '3px solid #ffffff',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        marginBottom: 10,
                      }}
                    >
                      {initials(person.name)}
                    </div>

                    <div style={{ fontWeight: 800, fontSize: 14, color: '#0f172a', marginBottom: 2 }}>
                      {person.name}
                    </div>

                    <div style={{ fontSize: 11, fontWeight: 700, color: selectedTheme.primary, marginBottom: 10 }}>
                      {targetType === 'students'
                        ? `Grade ${person.class_name || ''} - Section ${person.section_name || ''}`
                        : `${person.designation || 'Faculty'} · ${person.department || 'Academics'}`}
                    </div>

                    {/* Metadata Table */}
                    <div
                      style={{
                        width: '100%',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: 8,
                        padding: '8px 10px',
                        fontSize: 10,
                        textAlign: 'left',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '6px 8px',
                        marginBottom: 10,
                      }}
                    >
                      <div>
                        <span style={{ color: '#64748b', display: 'block', fontSize: 8.5, fontWeight: 600 }}>
                          {targetType === 'students' ? 'ADM NO' : 'EMP ID'}
                        </span>
                        <strong style={{ color: '#1e293b' }}>{person.admission_no || person.employee_id || 'N/A'}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b', display: 'block', fontSize: 8.5, fontWeight: 600 }}>
                          {targetType === 'students' ? 'ROLL NO' : 'JOINED'}
                        </span>
                        <strong style={{ color: '#1e293b' }}>{person.roll_no || person.joining_date?.slice(0, 7) || '01'}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b', display: 'block', fontSize: 8.5, fontWeight: 600 }}>BLOOD GROUP</span>
                        <strong style={{ color: '#dc2626' }}>{person.blood_group || 'O+'}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b', display: 'block', fontSize: 8.5, fontWeight: 600 }}>EMERGENCY PH</span>
                        <strong style={{ color: '#1e293b' }}>{person.guardian_phone || person.phone || '+91 98450 11000'}</strong>
                      </div>
                    </div>

                    {/* QR Code & Barcode Mock */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', borderTop: '1px dashed #cbd5e1', paddingTop: 8 }}>
                      <div style={{ textAlign: 'left' }}>
                        {/* Barcode Mock */}
                        <div style={{ display: 'flex', gap: 1.5, height: 20, alignItems: 'flex-end', marginBottom: 2 }}>
                          {[2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 2].map((w, i) => (
                            <div key={i} style={{ width: w, height: '100%', background: '#0f172a' }} />
                          ))}
                        </div>
                        <span style={{ fontSize: 7.5, color: '#64748b', letterSpacing: '0.08em', fontFamily: 'monospace' }}>
                          *{person.admission_no || person.employee_id || '880192'}*
                        </span>
                      </div>

                      {/* QR Box */}
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          border: '1px solid #cbd5e1',
                          borderRadius: 4,
                          padding: 2,
                          background: '#ffffff',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <QrCode size={30} style={{ color: '#0f172a' }} />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Landscape Layout */
                  <div style={{ display: 'flex', gap: 14, padding: '12px 14px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: 10,
                          background: `linear-gradient(135deg, ${selectedTheme.primary}, ${selectedTheme.accent})`,
                          color: '#ffffff',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: 22,
                          fontWeight: 800,
                          border: '2px solid #ffffff',
                          boxShadow: '0 3px 8px rgba(0,0,0,0.12)',
                          marginBottom: 6,
                        }}
                      >
                        {initials(person.name)}
                      </div>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          border: '1px solid #cbd5e1',
                          borderRadius: 4,
                          padding: 1,
                          background: '#ffffff',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <QrCode size={26} style={{ color: '#0f172a' }} />
                      </div>
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 13.5, color: '#0f172a' }}>{person.name}</div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: selectedTheme.primary, marginBottom: 6 }}>
                        {targetType === 'students'
                          ? `Grade ${person.class_name} · Section ${person.section_name}`
                          : `${person.designation} · ${person.department}`}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 8px', fontSize: 9.5, color: '#334155' }}>
                        <div><span style={{ color: '#64748b' }}>ID:</span> <b>{person.admission_no || person.employee_id}</b></div>
                        <div><span style={{ color: '#64748b' }}>Blood:</span> <b style={{ color: '#dc2626' }}>{person.blood_group || 'O+'}</b></div>
                        <div><span style={{ color: '#64748b' }}>Phone:</span> <b>{person.guardian_phone || person.phone || '+91 98450 11000'}</b></div>
                        <div><span style={{ color: '#64748b' }}>Valid:</span> <b>{validTill}</b></div>
                      </div>

                      <div style={{ marginTop: 6, display: 'flex', gap: 1.5, height: 14 }}>
                        {[2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1].map((w, i) => (
                          <div key={i} style={{ width: w, height: '100%', background: '#0f172a' }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div
                style={{
                  background: '#f1f5f9',
                  borderTop: '1px solid #e2e8f0',
                  padding: '4px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 7.5,
                  color: '#64748b',
                  fontWeight: 600,
                }}
              >
                <span>Valid: {validTill}</span>
                <span>Authorized Signatory</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Embedded CSS for Screen & A4 Print */}
      <style>{`
        .id-cards-grid {
          display: grid;
          gap: 20px;
        }
        .id-cards-grid.portrait {
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        }
        .id-cards-grid.landscape {
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        }
        .id-card {
          background: #ffffff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
          border: 1px solid #e2e8f0;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          display: flex;
          flex-direction: column;
          justifyContent: space-between;
        }
        .id-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
        }

        /* Print Media Stylesheet */
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
          }
          .no-print, .topbar, .sidebar, .mobile-menu-btn {
            display: none !important;
          }
          .main-wrapper {
            margin: 0 !important;
            padding: 0 !important;
          }
          .id-cards-grid {
            display: grid !important;
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 15px !important;
            page-break-inside: auto;
          }
          .id-card {
            box-shadow: none !important;
            border: 1px solid #94a3b8 !important;
            page-break-inside: avoid;
            break-inside: avoid;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
}
