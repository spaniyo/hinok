import { Fragment, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { PageHeader, Field } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  Clock,
  Plus,
  Edit2,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  UserCheck,
  AlertTriangle,
  RotateCw,
  Trash2,
  Users,
  Bell,
  ArrowRight,
  Printer,
  Coffee,
  Utensils,
  Share2,
  Copy,
} from 'lucide-react';

function formatClassLabel(name = '') {
  if (!name) return '';
  const trimmed = String(name).trim();
  if (/^(nursery|lkg|ukg|pre-kg|kg)/i.test(trimmed)) return trimmed;
  if (/^([0-9]+|[IVXLCDM]+)$/i.test(trimmed)) return `Grade ${trimmed}`;
  return trimmed.startsWith('Grade') || trimmed.startsWith('Class') ? trimmed : `Grade ${trimmed}`;
}

const SUBJECT_PALETTES = {
  Mathematics: { bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8', chipBg: '#dbeafe', chipText: '#1e40af', accent: '#3b82f6' },
  Physics: { bg: '#ecfeff', border: '#a5f3fc', text: '#0e7490', chipBg: '#cffafe', chipText: '#155e75', accent: '#06b6d4' },
  Chemistry: { bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d', chipBg: '#dcfce7', chipText: '#166534', accent: '#22c55e' },
  Biology: { bg: '#f0fdfa', border: '#99f6e4', text: '#0f766e', chipBg: '#ccfbf1', chipText: '#115e59', accent: '#14b8a6' },
  Science: { bg: '#f0fdf4', border: '#86efac', text: '#166534', chipBg: '#dcfce7', chipText: '#14532d', accent: '#10b981' },
  English: { bg: '#fffbeb', border: '#fde68a', text: '#b45309', chipBg: '#fef3c7', chipText: '#92400e', accent: '#f59e0b' },
  Hindi: { bg: '#fff1f2', border: '#fecdd3', text: '#be123c', chipBg: '#ffe4e6', chipText: '#9f1239', accent: '#f43f5e' },
  'Social Science': { bg: '#faf5ff', border: '#e9d5ff', text: '#6b21a8', chipBg: '#f3e8ff', chipText: '#581c87', accent: '#a855f7' },
  'Computer Science': { bg: '#eef2ff', border: '#c7d2fe', text: '#4338ca', chipBg: '#e0e7ff', chipText: '#3730a3', accent: '#6366f1' },
  'Physical Education': { bg: '#f7fee7', border: '#d9f99d', text: '#4d7c0f', chipBg: '#ecfccb', chipText: '#3f6212', accent: '#84cc16' },
  Art: { bg: '#fdf4ff', border: '#f5d0fe', text: '#a21caf', chipBg: '#fae8ff', chipText: '#86198f', accent: '#d946ef' },
};

const FALLBACK_PALETTES = [
  { bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8', chipBg: '#dbeafe', chipText: '#1e40af', accent: '#3b82f6' },
  { bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d', chipBg: '#dcfce7', chipText: '#166534', accent: '#22c55e' },
  { bg: '#fffbeb', border: '#fde68a', text: '#b45309', chipBg: '#fef3c7', chipText: '#92400e', accent: '#f59e0b' },
  { bg: '#faf5ff', border: '#e9d5ff', text: '#6b21a8', chipBg: '#f3e8ff', chipText: '#581c87', accent: '#a855f7' },
  { bg: '#fff1f2', border: '#fecdd3', text: '#be123c', chipBg: '#ffe4e6', chipText: '#9f1239', accent: '#f43f5e' },
  { bg: '#ecfeff', border: '#a5f3fc', text: '#0e7490', chipBg: '#cffafe', chipText: '#155e75', accent: '#06b6d4' },
];

function getSubjectPalette(name = '') {
  if (SUBJECT_PALETTES[name]) return SUBJECT_PALETTES[name];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const idx = Math.abs(hash) % FALLBACK_PALETTES.length;
  return FALLBACK_PALETTES[idx];
}

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export default function Timetable() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('grid'); // 'grid' | 'substitutions'
  const [meta, setMeta] = useState({ classes: [], sections: [] });
  const [periods, setPeriods] = useState([]);
  const [slots, setSlots] = useState([]);
  const [classId, setClassId] = useState(params.get('class_id') || '');
  const [sectionId, setSectionId] = useState(params.get('section_id') || '');
  const [generating, setGenerating] = useState(false);

  // Substitution state
  const todayStr = new Date().toISOString().slice(0, 10);
  const [subDate, setSubDate] = useState(todayStr);
  const [workbench, setWorkbench] = useState({
    date: todayStr,
    day_of_week: 1,
    absent_staff: [],
    affected_slots: [],
    all_teachers: [],
    active_substitutions: [],
  });
  const [loadingWorkbench, setLoadingWorkbench] = useState(false);
  const [subAssignments, setSubAssignments] = useState({}); // slotId -> { substitute_teacher_id, notes }
  const [mySubs, setMySubs] = useState([]);

  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const canManage = isAdmin;
  const canViewProxyDesk = ['admin', 'teacher'].includes(user?.role);

  // Load initial metadata
  useEffect(() => {
    Promise.all([
      api('/academics/classes'),
      api('/timetable/periods'),
      user?.role === 'teacher' ? api('/staff/me').catch(() => null) : Promise.resolve(null),
    ]).then(([m, p, me]) => {
      setMeta(m);
      setPeriods(p);
    });

    api('/timetable/substitutions/my').then(setMySubs).catch(() => {});
  }, []);

  // Smart URL parameter resolver (supports class_id/section_id, class/section, grade/sec)
  useEffect(() => {
    if (!meta.classes.length) return;

    const qClassId = params.get('class_id');
    const qSecId = params.get('section_id');
    const qClassName = params.get('class') || params.get('grade');
    const qSecName = params.get('section') || params.get('sec');

    let matchedClass = null;
    if (qClassId) {
      matchedClass = meta.classes.find((c) => String(c.id) === String(qClassId));
    }
    if (!matchedClass && qClassName) {
      const cleanQ = qClassName.replace(/^(grade|class)\s*/i, '').trim().toLowerCase();
      matchedClass = meta.classes.find(
        (c) => c.name.toLowerCase() === cleanQ || String(c.id) === cleanQ || c.name.toLowerCase() === qClassName.trim().toLowerCase()
      );
    }
    if (!matchedClass) {
      matchedClass = meta.classes[0];
    }

    const availableSections = meta.sections.filter((s) => String(s.class_id) === String(matchedClass?.id));
    let matchedSec = null;
    if (qSecId) {
      matchedSec = availableSections.find((s) => String(s.id) === String(qSecId));
    }
    if (!matchedSec && qSecName) {
      const cleanSec = qSecName.replace(/^section\s*/i, '').trim().toLowerCase();
      matchedSec = availableSections.find(
        (s) => s.name.toLowerCase() === cleanSec || String(s.id) === cleanSec
      );
    }
    if (!matchedSec && availableSections.length > 0) {
      matchedSec = availableSections[0];
    }

    const nextCId = matchedClass ? String(matchedClass.id) : '';
    const nextSId = matchedSec ? String(matchedSec.id) : '';

    if (nextCId && nextCId !== classId) {
      setClassId(nextCId);
    }
    if (nextSId && nextSId !== sectionId) {
      setSectionId(nextSId);
    }

    // Keep URL synchronized
    if (nextCId && nextSId && (params.get('class_id') !== nextCId || params.get('section_id') !== nextSId)) {
      setParams({ class_id: nextCId, section_id: nextSId }, { replace: true });
    }
  }, [params, meta]);

  const loadSlots = () => {
    if (!classId || !sectionId) return;
    api(`/timetable?class_id=${classId}&section_id=${sectionId}`).then(setSlots);
  };

  useEffect(() => {
    loadSlots();
  }, [classId, sectionId]);

  const handleSelectClass = (newClassId) => {
    const firstSec = meta.sections.find((s) => String(s.class_id) === String(newClassId));
    const nextSecId = firstSec ? String(firstSec.id) : '';
    setClassId(String(newClassId));
    setSectionId(nextSecId);
    setParams({ class_id: newClassId, section_id: nextSecId }, { replace: true });
  };

  const handleSelectSection = (newSecId) => {
    setSectionId(String(newSecId));
    setParams({ class_id: classId, section_id: newSecId }, { replace: true });
  };

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('Shareable timetable link copied to clipboard!');
  };

  const handleDeleteSlot = async (slotId) => {
    if (!window.confirm('Delete this scheduled period slot?')) return;
    try {
      await api(`/timetable/${slotId}`, { method: 'DELETE' });
      toast.success('Slot removed from timetable');
      loadSlots();
    } catch (err) {
      toast.error(err.message || 'Failed to delete slot');
    }
  };

  const loadWorkbench = (dt = subDate) => {
    setLoadingWorkbench(true);
    api(`/timetable/substitutions/workbench?date=${dt}`)
      .then((data) => {
        setWorkbench(data);
        // Initialize assignments map
        const initial = {};
        (data.affected_slots || []).forEach((slot) => {
          if (slot.existing_substitution) {
            initial[slot.id] = {
              substitute_teacher_id: String(slot.existing_substitution.substitute_teacher_id),
              notes: slot.existing_substitution.notes || '',
            };
          } else if (slot.free_teachers && slot.free_teachers.length > 0) {
            initial[slot.id] = {
              substitute_teacher_id: String(slot.free_teachers[0].id),
              notes: '',
            };
          }
        });
        setSubAssignments(initial);
      })
      .catch((err) => toast.error(err.message || 'Failed to load substitutions'))
      .finally(() => setLoadingWorkbench(false));
  };

  useEffect(() => {
    if (activeTab === 'substitutions') {
      loadWorkbench(subDate);
    }
  }, [activeTab, subDate]);



  const handleAutoGenerate = async () => {
    if (!classId || !sectionId) return;
    setGenerating(true);
    try {
      await api('/timetable/generate', {
        method: 'POST',
        body: { class_id: Number(classId), section_id: Number(sectionId) },
      });
      toast.success('Generated 5-day master schedule for this grade!');
      loadSlots();
    } catch (err) {
      toast.error(err.message || 'Failed to generate timetable');
    } finally {
      setGenerating(false);
    }
  };

  const handleAssignProxy = async (slot) => {
    const assignment = subAssignments[slot.id];
    if (!assignment?.substitute_teacher_id) {
      toast.error('Please select a substitute teacher');
      return;
    }

    try {
      await api('/timetable/substitutions', {
        method: 'POST',
        body: {
          date: subDate,
          period_id: slot.period_id,
          original_teacher_id: slot.teacher_id,
          substitute_teacher_id: Number(assignment.substitute_teacher_id),
          class_id: slot.class_id,
          section_id: slot.section_id,
          subject_id: slot.subject_id,
          notes: assignment.notes || 'Period proxy coverage',
        },
      });
      toast.success('Substitute teacher assigned successfully!');
      loadWorkbench(subDate);
      api('/timetable/substitutions/my').then(setMySubs).catch(() => {});
    } catch (err) {
      toast.error(err.message || 'Failed to assign substitute');
    }
  };

  const handleCancelSub = async (subId) => {
    if (!window.confirm('Cancel this substitution?')) return;
    try {
      await api(`/timetable/substitutions/${subId}`, { method: 'DELETE' });
      toast.success('Substitution cancelled');
      loadWorkbench(subDate);
      api('/timetable/substitutions/my').then(setMySubs).catch(() => {});
    } catch (err) {
      toast.error(err.message || 'Failed to cancel substitution');
    }
  };

  const grid = {};
  for (const s of slots) {
    grid[`${s.day_of_week}-${s.period_id}`] = s;
  }

  const teaching = periods.filter((p) => p.name.startsWith('Period') || !['Break', 'Lunch', 'Homeroom'].includes(p.name));
  const currentClass = meta.classes.find((c) => String(c.id) === String(classId));
  const currentSection = meta.sections.find((s) => String(s.id) === String(sectionId));

  const distinctSubjects = Array.from(new Set(slots.map((s) => s.subject_name).filter(Boolean)));

  const coveredSlotsCount = (workbench.affected_slots || []).filter((s) => s.existing_substitution).length;
  const pendingSlotsCount = (workbench.affected_slots || []).length - coveredSlotsCount;

  return (
    <div>
      <PageHeader
        kicker="Academics · Scheduling & Operations"
        title="Timetable & Teacher Substitution"
        description="Classroom master schedules, bell period allotments, teacher mapping, and daily teacher proxy substitution."
        chip={currentClass ? `Grade ${currentClass.name} - Section ${currentSection?.name || 'A'}` : 'Timetable'}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {canManage && <ImportExport resource="timetable" onImported={() => window.location.reload()} />}
            {canManage && activeTab === 'grid' && slots.length === 0 ? (
              <button className="btn ghost small" onClick={handleAutoGenerate} disabled={generating}>
                <Sparkles size={14} />
                <span>{generating ? 'Generating…' : 'Auto-Generate Schedule'}</span>
              </button>
            ) : null}
            {canManage && (
              <Link className="btn small" to={`/timetable/new?class_id=${classId}&section_id=${sectionId}`}>
                <Plus size={14} />
                <span>Schedule Slot</span>
              </Link>
            )}
          </div>
        }
      />

      {/* Teacher Alert for Assigned Proxy Classes */}
      {mySubs.length > 0 && (
        <div
          style={{
            background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            border: '1px solid #bfdbfe',
            borderRadius: 'var(--radius-md)',
            padding: '12px 18px',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={18} style={{ color: '#1d4ed8' }} />
            <div>
              <b style={{ color: '#1e40af', fontSize: 13.5 }}>
                Proxy Alert: You have {mySubs.length} substitute period{mySubs.length > 1 ? 's' : ''} assigned!
              </b>
              <div style={{ fontSize: 12, color: '#1e3a8a', marginTop: 2 }}>
                {mySubs.map((s, idx) => (
                  <span key={s.id}>
                    {idx > 0 && ' · '}
                    <b>{s.period_name}</b> ({s.class_name} - {s.subject_name}) covering for {s.original_teacher_name} on {s.date}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <button
            className="btn small"
            style={{ background: '#1d4ed8', color: '#fff', borderColor: '#1d4ed8', fontSize: 12 }}
            onClick={() => setActiveTab('substitutions')}
          >
            View Proxy Desk
          </button>
        </div>
      )}

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
        <button
          className={`btn ${activeTab === 'grid' ? 'primary' : 'ghost'} small`}
          onClick={() => setActiveTab('grid')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Calendar size={15} />
          <span>Master Weekly Grid</span>
        </button>
        {canViewProxyDesk && (
          <button
            className={`btn ${activeTab === 'substitutions' ? 'primary' : 'ghost'} small`}
            onClick={() => setActiveTab('substitutions')}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <UserCheck size={15} />
            <span>Daily Proxy / Substitution Desk</span>
            {pendingSlotsCount > 0 && (
              <span className="badge" style={{ marginLeft: 4, background: '#fef2f2', color: '#991b1b' }}>
                {pendingSlotsCount} Uncovered
              </span>
            )}
          </button>
        )}
      </div>

      {/* =========================================================================
          TAB 1: MASTER TIMETABLE GRID
         ========================================================================= */}
      {activeTab === 'grid' && (
        <>
          {/* Subject Color Legend Bar */}
          {distinctSubjects.length > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                padding: '10px 14px',
                background: 'var(--card-bg)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginRight: 4 }}>
                Curriculum Legend:
              </span>
              {distinctSubjects.map((subName) => {
                const p = getSubjectPalette(subName);
                return (
                  <span
                    key={subName}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 11.5,
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: 6,
                      background: p.bg,
                      color: p.text,
                      border: `1px solid ${p.border}`,
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.accent }} />
                    {subName}
                  </span>
                );
              })}
            </div>
          )}

          {/* Grade and Section Picker Bar */}
          <div className="card" style={{ padding: '16px 20px', marginBottom: 20 }}>
            {/* Active Classroom Title & Share URL */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--primary-light)', color: 'var(--primary)', display: 'grid', placeItems: 'center' }}>
                  <Calendar size={20} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                      {formatClassLabel(currentClass?.name)} · Section {currentSection?.name || 'A'}
                    </h3>
                    <span className="badge admitted" style={{ fontSize: 11 }}>Active Schedule</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>URL: <code style={{ background: 'var(--bg-subtle)', padding: '1px 6px', borderRadius: 4, border: '1px solid var(--line)' }}>?class_id={classId}&section_id={sectionId}</code></span>
                    <button
                      onClick={handleCopyLink}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 600 }}
                      title="Copy shareable link"
                    >
                      <Share2 size={11} /> Copy Link
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button className="btn small ghost" onClick={() => window.print()} title="Print this weekly schedule">
                  <Printer size={14} />
                  <span>Print Schedule</span>
                </button>
                <span className="chip" style={{ fontSize: 12, fontWeight: 600 }}>
                  {slots.length} Scheduled Slots
                </span>
              </div>
            </div>

            {/* Quick Class / Grade Pills Bar */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                Select Classroom / Grade:
              </div>
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 6 }}>
                {meta.classes.map((c) => {
                  const isActive = String(c.id) === String(classId);
                  return (
                    <button
                      key={c.id}
                      onClick={() => handleSelectClass(c.id)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 20,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        border: isActive ? '1.5px solid var(--primary)' : '1px solid var(--line)',
                        background: isActive ? 'var(--primary)' : 'var(--bg-card)',
                        color: isActive ? '#ffffff' : 'var(--ink)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {formatClassLabel(c.name)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Section Pills + Secondary Dropdowns */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Section:</span>
                {meta.sections
                  .filter((s) => String(s.class_id) === String(classId))
                  .map((s) => {
                    const isActive = String(s.id) === String(sectionId);
                    return (
                      <button
                        key={s.id}
                        onClick={() => handleSelectSection(s.id)}
                        style={{
                          padding: '4px 12px',
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: isActive ? '1.5px solid var(--primary)' : '1px solid var(--line)',
                          background: isActive ? 'var(--primary-light)' : 'transparent',
                          color: isActive ? 'var(--primary-dark)' : 'var(--muted)',
                        }}
                      >
                        Section {s.name}
                      </button>
                    );
                  })}
              </div>

              {/* Direct Dropdown select fallback */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <span style={{ color: 'var(--muted)' }}>Direct Select:</span>
                <select value={classId} onChange={(e) => handleSelectClass(e.target.value)} style={{ padding: '4px 8px', fontSize: 12, minWidth: 130 }}>
                  {meta.classes.map((c) => (
                    <option key={c.id} value={c.id}>{formatClassLabel(c.name)}</option>
                  ))}
                </select>
                <select value={sectionId} onChange={(e) => handleSelectSection(e.target.value)} style={{ padding: '4px 8px', fontSize: 12, minWidth: 100 }}>
                  {meta.sections
                    .filter((s) => String(s.class_id) === String(classId))
                    .map((s) => (
                      <option key={s.id} value={s.id}>Section {s.name}</option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          {/* Timetable Master Grid Container */}
          <div className="timetable-container card">
            <div className="timetable-grid">
              <div className="timetable-cell-header">
                <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--ink)' }}>Period / Time</span>
              </div>
              {days.map((d, i) => (
                <div className="timetable-cell-header" key={d}>
                  <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--ink)' }}>{d}</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2, display: 'block', fontWeight: 500 }}>Day {i + 1}</span>
                </div>
              ))}
              {periods.map((p) => {
                const isBreak = p.name.toLowerCase().includes('break');
                const isLunch = p.name.toLowerCase().includes('lunch');

                return (
                  <Fragment key={p.id}>
                    <div className="timetable-cell-time">
                      <b style={{ color: 'var(--ink)', fontSize: 13 }}>{p.name}</b>
                      <span style={{ color: 'var(--muted)', fontSize: 11, marginTop: 2, fontFamily: 'monospace' }}>
                        {p.start_time.slice(0, 5)} - {p.end_time.slice(0, 5)}
                      </span>
                    </div>

                    {isBreak ? (
                      <div className="timetable-break-span">
                        <Coffee size={15} />
                        <span>Morning Recess Break · {p.start_time.slice(0, 5)} - {p.end_time.slice(0, 5)}</span>
                      </div>
                    ) : isLunch ? (
                      <div className="timetable-lunch-span">
                        <Utensils size={15} />
                        <span>Midday Lunch Interval · {p.start_time.slice(0, 5)} - {p.end_time.slice(0, 5)}</span>
                      </div>
                    ) : (
                      days.map((_, i) => {
                        const slot = grid[`${i + 1}-${p.id}`];
                        const palette = slot ? getSubjectPalette(slot.subject_name) : null;
                        return slot ? (
                          <div
                            className="timetable-slot-cell"
                            key={`${p.id}-${i}`}
                            style={{
                              background: palette.bg,
                              border: `1.5px solid ${palette.border}`,
                              borderLeft: `4px solid ${palette.accent}`,
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 4 }}>
                                <b style={{ color: palette.text, fontSize: 13.5, lineHeight: 1.25, fontWeight: 700 }}>
                                  {slot.subject_name}
                                </b>
                                {canManage && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Link
                                      className="btn-icon"
                                      title={`Edit ${slot.subject_name}`}
                                      to={`/timetable/${slot.id}/edit`}
                                      style={{
                                        width: 20,
                                        height: 20,
                                        minWidth: 20,
                                        borderRadius: 4,
                                        background: palette.chipBg,
                                        color: palette.chipText,
                                        border: `1px solid ${palette.border}`,
                                      }}
                                    >
                                      <Edit2 size={10} />
                                    </Link>
                                    <button
                                      className="btn-icon danger"
                                      title="Remove slot"
                                      onClick={() => handleDeleteSlot(slot.id)}
                                      style={{
                                        width: 20,
                                        height: 20,
                                        minWidth: 20,
                                        borderRadius: 4,
                                        opacity: 0.7,
                                      }}
                                    >
                                      <Trash2 size={10} />
                                    </button>
                                  </div>
                                )}
                              </div>
                              <div style={{ fontSize: 11.5, color: 'var(--ink)', opacity: 0.8, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Users size={11} style={{ opacity: 0.6 }} />
                                <span>{slot.teacher_name || 'TBA'}</span>
                              </div>
                            </div>
                            <div style={{ marginTop: 8 }}>
                              <span
                                className="chip"
                                style={{
                                  padding: '2px 7px',
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  background: palette.chipBg,
                                  color: palette.chipText,
                                  borderColor: palette.border,
                                }}
                              >
                                {slot.room || 'Classroom'}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="timetable-empty-cell" key={`${p.id}-${i}`}>
                            <Link
                              className="btn-icon"
                              title={`Schedule Period on ${days[i]}`}
                              to={`/timetable/new?class_id=${classId}&section_id=${sectionId}&day_of_week=${i + 1}&period_id=${p.id}`}
                              style={{ width: 28, height: 28, opacity: 0.5 }}
                            >
                              <Plus size={13} />
                            </Link>
                          </div>
                        );
                      })
                    )}
                  </Fragment>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* =========================================================================
          TAB 2: DAILY PROXY & SUBSTITUTION DESK
         ========================================================================= */}
      {activeTab === 'substitutions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Header Controls & Date Picker */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <UserCheck size={20} style={{ color: 'var(--primary)' }} />
                  <span>Daily Faculty Substitution Workbench</span>
                </h3>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Automatically detects teachers on approved leave or marked absent, identifies orphaned periods, and suggests free faculty for instant proxy assignment.
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>Date:</span>
                <input
                  type="date"
                  value={subDate}
                  onChange={(e) => setSubDate(e.target.value)}
                  style={{ padding: '6px 10px', fontSize: 13 }}
                />
                <button className="btn ghost small" onClick={() => loadWorkbench(subDate)} title="Refresh">
                  <RotateCw size={14} className={loadingWorkbench ? 'spin' : ''} />
                </button>
              </div>
            </div>

            {/* Metrics Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 18 }}>
              <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Absent Faculty</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--ink)', marginTop: 2 }}>
                  {workbench.absent_staff?.length || 0}
                </div>
              </div>
              <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Affected Periods</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#d97706', marginTop: 2 }}>
                  {workbench.affected_slots?.length || 0}
                </div>
              </div>
              <div style={{ background: '#ecfdf5', padding: '12px 16px', borderRadius: 8, border: '1px solid #bbf7d0' }}>
                <div style={{ fontSize: 12, color: '#065f46' }}>Proxy Assigned</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#047857', marginTop: 2 }}>
                  {coveredSlotsCount}
                </div>
              </div>
              <div
                style={{
                  background: pendingSlotsCount > 0 ? '#fef2f2' : '#f8fafc',
                  padding: '12px 16px',
                  borderRadius: 8,
                  border: pendingSlotsCount > 0 ? '1px solid #fecaca' : '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: 12, color: pendingSlotsCount > 0 ? '#991b1b' : 'var(--muted)' }}>
                  Uncovered Periods
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: pendingSlotsCount > 0 ? '#b91c1c' : 'var(--ink)', marginTop: 2 }}>
                  {pendingSlotsCount}
                </div>
              </div>
            </div>
          </div>

          {/* Absent Teachers List */}
          {workbench.absent_staff?.length > 0 && (
            <div className="card" style={{ padding: '14px 18px' }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase' }}>
                Absent Faculty on {subDate}:
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {workbench.absent_staff.map((s) => (
                  <span
                    key={s.id}
                    className="chip"
                    style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', fontSize: 12, padding: '4px 10px' }}
                  >
                    <b>{s.name}</b> ({s.department}) — <span style={{ opacity: 0.85 }}>{s.reason}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Affected Slots Table */}
          <div className="card table-wrap">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={18} style={{ color: 'var(--primary)' }} />
                <span>Periods Needing Substitution ({workbench.affected_slots?.length || 0})</span>
              </h3>
            </div>

            {loadingWorkbench ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                <RotateCw className="spin" size={24} style={{ margin: '0 auto 10px' }} />
                <div>Scanning timetable slots and finding free teachers...</div>
              </div>
            ) : workbench.affected_slots?.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                <CheckCircle2 size={36} style={{ color: '#16a34a', margin: '0 auto 10px' }} />
                <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--ink)' }}>All Classes Covered!</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  No teachers are absent or on approved leave for this date, or all scheduled periods are clear.
                </div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Period & Time</th>
                    <th>Classroom</th>
                    <th>Subject</th>
                    <th>Absent Teacher</th>
                    <th>Recommended Free Substitute</th>
                    <th>Instructions / Notes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {workbench.affected_slots.map((slot) => {
                    const existing = slot.existing_substitution;
                    const assignment = subAssignments[slot.id] || {};

                    return (
                      <tr key={slot.id} style={{ background: existing ? '#f0fdf4' : 'inherit' }}>
                        <td>
                          <b>{slot.period_name}</b>
                          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                            {slot.start_time?.slice(0, 5)} - {slot.end_time?.slice(0, 5)}
                          </div>
                        </td>
                        <td>
                          <b>Grade {slot.class_name}</b>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>Section {slot.section_name}</div>
                        </td>
                        <td>
                          <span className="chip" style={{ fontSize: 12, padding: '2px 8px' }}>
                            {slot.subject_name}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{slot.teacher_name}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{slot.department}</div>
                        </td>
                        <td>
                          {existing ? (
                            <div>
                              <span className="chip" style={{ background: '#ecfdf5', color: '#065f46', fontWeight: 600 }}>
                                ✓ {existing.substitute_teacher_name}
                              </span>
                            </div>
                          ) : (
                            <select
                              value={assignment.substitute_teacher_id || ''}
                              onChange={(e) =>
                                setSubAssignments((prev) => ({
                                  ...prev,
                                  [slot.id]: {
                                    ...prev[slot.id],
                                    substitute_teacher_id: e.target.value,
                                  },
                                }))
                              }
                              style={{ padding: '6px 10px', fontSize: 13, minWidth: 200 }}
                            >
                              <option value="">Select Free Faculty</option>
                              {(slot.free_teachers || []).map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name} {t.is_same_department ? '★ (Same Dept)' : `(${t.department || 'Staff'})`}
                                </option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td>
                          {existing ? (
                            <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{existing.notes || '—'}</span>
                          ) : (
                            <input
                              value={assignment.notes || ''}
                              onChange={(e) =>
                                setSubAssignments((prev) => ({
                                  ...prev,
                                  [slot.id]: {
                                    ...prev[slot.id],
                                    notes: e.target.value,
                                  },
                                }))
                              }
                              placeholder="e.g. Chapter 4 study"
                              style={{ padding: '4px 8px', fontSize: 12.5, width: '100%' }}
                            />
                          )}
                        </td>
                        <td>
                          {existing ? (
                            <button
                              className="btn-icon"
                              title="Cancel Proxy"
                              onClick={() => handleCancelSub(existing.id)}
                              style={{ color: '#ef4444' }}
                            >
                              <Trash2 size={15} />
                            </button>
                          ) : (
                            <button
                              className="btn primary small"
                              onClick={() => handleAssignProxy(slot)}
                              style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}
                            >
                              <UserCheck size={13} />
                              <span>Assign Proxy</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Active Substitutions Log */}
          {workbench.active_substitutions?.length > 0 && (
            <div className="card table-wrap">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={18} style={{ color: '#16a34a' }} />
                  <span>Confirmed Substitutions for {subDate} ({workbench.active_substitutions.length})</span>
                </h3>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Classroom</th>
                    <th>Subject</th>
                    <th>Regular Faculty</th>
                    <th>Assigned Substitute</th>
                    <th>Notes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {workbench.active_substitutions.map((sub) => (
                    <tr key={sub.id}>
                      <td>
                        <b>{sub.period_name}</b> ({sub.start_time?.slice(0, 5)} - {sub.end_time?.slice(0, 5)})
                      </td>
                      <td>Grade {sub.class_name} - {sub.section_name}</td>
                      <td>{sub.subject_name}</td>
                      <td>{sub.original_teacher_name}</td>
                      <td>
                        <span className="chip" style={{ background: '#ecfdf5', color: '#065f46', fontWeight: 600 }}>
                          {sub.substitute_teacher_name}
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5 }}>{sub.notes || '—'}</td>
                      <td>
                        <button
                          className="btn-icon"
                          title="Cancel Substitution"
                          onClick={() => handleCancelSub(sub.id)}
                          style={{ color: '#ef4444' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
