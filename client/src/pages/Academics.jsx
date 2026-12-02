import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { PageHeader, Field, ValidatedForm } from '../components/Ui.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  Building2,
  BookOpen,
  Edit2,
  Plus,
  X,
  Save,
  GraduationCap,
  Layers,
  ArrowRight,
  Calendar,
  CheckCircle,
  AlertTriangle,
  RotateCw,
  Clock,
  UserCheck,
  Award,
  Search,
  Check,
  Eye,
} from 'lucide-react';

export default function Academics() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isTeacher = user?.role === 'teacher';
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'sections'; // 'sections' | 'promotions' | 'years'
  const setTab = (t) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (t === 'sections') next.delete('tab');
      else next.set('tab', t);
      return next;
    });
  };

  const initialSub = searchParams.get('sub') || (isTeacher ? 'allotments' : 'allotments');
  const [subTab, setSubTabState] = useState(initialSub); // 'allotments' | 'sections' | 'split'
  const setSubTab = (st) => {
    setSubTabState(st);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (st === 'allotments') next.delete('sub');
      else next.set('sub', st);
      return next;
    });
  };

  useEffect(() => {
    const s = searchParams.get('sub');
    if (s && ['sections', 'allotments', 'split'].includes(s)) {
      setSubTabState(s);
    }
  }, [searchParams]);

  // Filters for Subject Allotments
  const [allotmentGrade, setAllotmentGrade] = useState('');
  const [allotmentFaculty, setAllotmentFaculty] = useState('');
  const [allotmentSearch, setAllotmentSearch] = useState('');
  const [onlyMySubjects, setOnlyMySubjects] = useState(false);

  // Filters for Class Sections
  const [sectionGradeFilter, setSectionGradeFilter] = useState('');
  const [onlyMyHomeroom, setOnlyMyHomeroom] = useState(false);
  const [classes, setClasses] = useState({ classes: [], sections: [] });
  const [subjects, setSubjects] = useState({ subjects: [], map: [] });
  const [staff, setStaff] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);

  // Modals
  const [showClassModal, setShowClassModal] = useState(false);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showNewSubjectModal, setShowNewSubjectModal] = useState(false);
  const [showYearModal, setShowYearModal] = useState(false);

  // Forms
  const [classForm, setClassForm] = useState({ name: '', grade_level: '', sort_order: '' });
  const [sectionForm, setSectionForm] = useState({ class_id: '', name: '', capacity: 40, class_teacher_id: '' });
  const [subjectForm, setSubjectForm] = useState({ class_id: '', subject_id: '', teacher_id: '' });
  const [newSubjectForm, setNewSubjectForm] = useState({ name: '', code: '', kind: 'core' });
  const [savingNewSubject, setSavingNewSubject] = useState(false);
  const [yearForm, setYearForm] = useState({ name: '', start_date: '', end_date: '', is_current: false });

  // Promotion State
  const [promoFromClass, setPromoFromClass] = useState('');
  const [promoFromSection, setPromoFromSection] = useState('');
  const [promoToYear, setPromoToYear] = useState('');
  const [promoToClass, setPromoToClass] = useState('');
  const [promoToSection, setPromoToSection] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [executingPromo, setExecutingPromo] = useState(false);
  const [promoHistory, setPromoHistory] = useState([]);

  const loadData = () => {
    api('/academics/classes').then(setClasses);
    api('/academics/subjects').then(setSubjects);
    api('/staff').then(setStaff);
    api('/academics/academic-years').then((years) => {
      setAcademicYears(years);
      const active = years.find((y) => y.is_current);
      if (active && !promoToYear) {
        setPromoToYear(String(active.id));
      }
    });
    api('/academics/promotions/history').then(setPromoHistory).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  // Fetch promotion candidates when source class or section changes
  useEffect(() => {
    if (!promoFromClass) {
      setCandidates([]);
      return;
    }
    setLoadingCandidates(true);
    let url = `/academics/promotions/candidates?class_id=${promoFromClass}`;
    if (promoFromSection) url += `&section_id=${promoFromSection}`;
    api(url)
      .then((data) => {
        // Pre-populate candidate promotion defaults
        setCandidates(
          data.map((c, idx) => ({
            ...c,
            selected: true,
            action: 'promoted',
            to_class_id: promoToClass || '',
            to_section_id: promoToSection || '',
            new_roll_no: String(idx + 1),
            notes: '',
          }))
        );
      })
      .catch((err) => toast.error(err.message || 'Failed to load candidates'))
      .finally(() => setLoadingCandidates(false));
  }, [promoFromClass, promoFromSection]);

  // Bulk update candidate target class or section when changed in master controls
  const handleBulkTargetClassChange = (newClassId) => {
    setPromoToClass(newClassId);
    setCandidates((prev) =>
      prev.map((c) => ({
        ...c,
        to_class_id: c.action === 'promoted' ? newClassId : c.to_class_id,
      }))
    );
  };

  const handleBulkTargetSectionChange = (newSecId) => {
    setPromoToSection(newSecId);
    setCandidates((prev) =>
      prev.map((c) => ({
        ...c,
        to_section_id: c.action === 'promoted' ? newSecId : c.to_section_id,
      }))
    );
  };

  // Handlers
  async function handleAddClass(e) {
    e.preventDefault();
    try {
      await api('/academics/classes', {
        method: 'POST',
        body: {
          name: classForm.name,
          grade_level: Number(classForm.grade_level) || 1,
          sort_order: Number(classForm.sort_order) || Number(classForm.grade_level) || 1,
        },
      });
      toast.success(`Grade class ${classForm.name} created!`);
      setShowClassModal(false);
      setClassForm({ name: '', grade_level: '', sort_order: '' });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to create class');
    }
  }

  async function handleAddSection(e) {
    e.preventDefault();
    try {
      await api('/academics/sections', {
        method: 'POST',
        body: sectionForm,
      });
      toast.success(`Section ${sectionForm.name} added!`);
      setShowSectionModal(false);
      setSectionForm({ class_id: '', name: '', capacity: 40, class_teacher_id: '' });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to create section');
    }
  }

  async function handleAddSubjectMap(e) {
    e.preventDefault();
    try {
      await api('/academics/allotments', {
        method: 'POST',
        body: {
          class_id: Number(subjectForm.class_id),
          subject_id: Number(subjectForm.subject_id),
          teacher_id: subjectForm.teacher_id ? Number(subjectForm.teacher_id) : null,
        },
      });
      toast.success('Subject mapped to class successfully!');
      setShowSubjectModal(false);
      setSubjectForm({ class_id: '', subject_id: '', teacher_id: '' });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to assign subject');
    }
  }

  async function handleCreateNewSubject(e) {
    e.preventDefault();
    if (!newSubjectForm.name.trim()) {
      toast.error('Subject name is required');
      return;
    }
    setSavingNewSubject(true);
    try {
      const res = await api('/academics/subjects', {
        method: 'POST',
        body: newSubjectForm,
      });
      toast.success(`Subject "${res.name}" added to curriculum catalog!`);
      setShowNewSubjectModal(false);
      setNewSubjectForm({ name: '', code: '', kind: 'core' });
      // If Map Subject modal is open or about to be used, select it
      if (res && res.id) {
        setSubjectForm((prev) => ({ ...prev, subject_id: String(res.id) }));
      }
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to create subject');
    } finally {
      setSavingNewSubject(false);
    }
  }

  async function handleAddYear(e) {
    e.preventDefault();
    try {
      await api('/academics/academic-years', {
        method: 'POST',
        body: yearForm,
      });
      toast.success(`Academic Year ${yearForm.name} created!`);
      setShowYearModal(false);
      setYearForm({ name: '', start_date: '', end_date: '', is_current: false });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to create academic year');
    }
  }

  async function handleSetActiveYear(id, name) {
    if (!window.confirm(`Set "${name}" as the active academic year for the school?`)) return;
    try {
      await api(`/academics/academic-years/${id}/set-current`, { method: 'PUT' });
      toast.success(`Active academic year changed to ${name}`);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to set active year');
    }
  }

  async function handleExecutePromotion() {
    const selected = candidates.filter((c) => c.selected);
    if (selected.length === 0) {
      toast.error('Please select at least one student to promote');
      return;
    }

    if (!promoToYear) {
      toast.error('Please select the Target Academic Year');
      return;
    }

    const currentYear = academicYears.find((y) => y.is_current)?.id || 1;

    setExecutingPromo(true);
    try {
      const res = await api('/academics/promotions/execute', {
        method: 'POST',
        body: {
          from_academic_year_id: currentYear,
          to_academic_year_id: Number(promoToYear),
          from_class_id: Number(promoFromClass),
          from_section_id: promoFromSection ? Number(promoFromSection) : null,
          to_class_id: promoToClass ? Number(promoToClass) : null,
          to_section_id: promoToSection ? Number(promoToSection) : null,
          candidates: selected.map((c) => ({
            student_id: c.id,
            action: c.action,
            to_class_id: c.action === 'promoted' ? Number(c.to_class_id || promoToClass) : null,
            to_section_id: c.action === 'promoted' || c.action === 'detained' ? Number(c.to_section_id || promoToSection) : null,
            previous_roll_no: c.roll_no ? String(c.roll_no) : null,
            new_roll_no: c.new_roll_no || null,
            notes: c.notes || `Promoted to next grade session`,
          })),
        },
      });

      toast.success(res.message || 'Students successfully promoted!');
      // Reset candidates list and reload history
      setCandidates([]);
      setPromoFromClass('');
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to execute student promotion');
    } finally {
      setExecutingPromo(false);
    }
  }

  // Filtered Subject Allotments
  const filteredAllotments = (subjects.map || []).filter((s) => {
    if (allotmentGrade && String(s.class_id) !== String(allotmentGrade)) return false;
    if (allotmentFaculty && (!s.teacher_name || !s.teacher_name.toLowerCase().includes(allotmentFaculty.toLowerCase()))) return false;
    if (onlyMySubjects && user?.name && (!s.teacher_name || s.teacher_name.toLowerCase() !== user.name.toLowerCase())) return false;
    if (allotmentSearch) {
      const q = allotmentSearch.toLowerCase();
      const match = (s.subject_name || '').toLowerCase().includes(q) ||
                    (s.class_name || '').toLowerCase().includes(q) ||
                    (s.subject_code || '').toLowerCase().includes(q) ||
                    (s.teacher_name || '').toLowerCase().includes(q) ||
                    (s.department || '').toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const mySubjectsCount = (subjects.map || []).filter(
    (s) => user?.name && s.teacher_name && s.teacher_name.toLowerCase() === user.name.toLowerCase()
  ).length;

  // Filtered Sections
  const filteredSections = (classes.sections || []).filter((sec) => {
    if (sectionGradeFilter && String(sec.class_id) !== String(sectionGradeFilter)) return false;
    if (onlyMyHomeroom && user?.name && (!sec.teacher_name || sec.teacher_name.toLowerCase() !== user.name.toLowerCase())) return false;
    return true;
  });

  const myHomeroomCount = (classes.sections || []).filter(
    (sec) => user?.name && sec.teacher_name && sec.teacher_name.toLowerCase() === user.name.toLowerCase()
  ).length;

  const activeYearObj = academicYears.find((y) => y.is_current);

  return (
    <div>
      <PageHeader
        kicker="Academics · Curriculum & Operations"
        title="Academics & Curriculum Allotments"
        description="Grades Nursery through XII, section allocations, subject definitions, faculty mapping, and student promotion engine."
        actions={
          isAdmin ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <ImportExport resource="academics" onImported={() => window.location.reload()} />
              <button className="btn ghost small" onClick={() => setShowClassModal(true)}>
                <Plus size={14} />
                <span>Add Grade Class</span>
              </button>
              <button className="btn small" onClick={() => setShowSectionModal(true)}>
                <Plus size={14} />
                <span>Add Section</span>
              </button>
              <button className="btn ghost small" onClick={() => setShowNewSubjectModal(true)}>
                <Plus size={14} />
                <span>New Subject</span>
              </button>
              <button className="btn small primary" onClick={() => setShowSubjectModal(true)}>
                <Plus size={14} />
                <span>Map Subject to Class</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="chip" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 600 }}>
                🎓 Faculty View · {user?.name}
              </span>
            </div>
          )
        }
      />

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
        <button
          className={`btn ${tab === 'sections' ? 'primary' : 'ghost'} small`}
          onClick={() => setTab('sections')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Building2 size={15} />
          <span>Classes & Allotments</span>
        </button>
        <button
          className={`btn ${tab === 'promotions' ? 'primary' : 'ghost'} small`}
          onClick={() => setTab('promotions')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <GraduationCap size={15} />
          <span>Batch Promotion & Rollover</span>
          <span className="badge" style={{ marginLeft: 4, background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
            New
          </span>
        </button>
        <button
          className={`btn ${tab === 'years' ? 'primary' : 'ghost'} small`}
          onClick={() => setTab('years')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Calendar size={15} />
          <span>Academic Sessions</span>
          {activeYearObj && (
            <span className="chip" style={{ fontSize: 11, padding: '2px 6px', background: '#ecfdf5', color: '#065f46' }}>
              {activeYearObj.name}
            </span>
          )}
        </button>
      </div>

      {/* =========================================================================
          TAB 1: CLASSES & ALLOTMENTS (RESPONSIVE FULL-WIDTH & ROLE-AWARE)
         ========================================================================= */}
      {tab === 'sections' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Sub-navigation Switcher between Subject Allotments and Class Sections */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`btn small ${subTab === 'allotments' ? '' : 'ghost'}`}
                onClick={() => setSubTab('allotments')}
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <BookOpen size={15} />
                <span>Subject Allotment Map ({subjects.map?.length || 0})</span>
              </button>
              <button
                type="button"
                className={`btn small ${subTab === 'sections' ? '' : 'ghost'}`}
                onClick={() => setSubTab('sections')}
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Building2 size={15} />
                <span>Class Sections & Homerooms ({classes.sections?.length || 0})</span>
              </button>
              <button
                type="button"
                className={`btn small ${subTab === 'split' ? '' : 'ghost'}`}
                onClick={() => setSubTab('split')}
                title="View side-by-side"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Layers size={15} />
                <span>Split View</span>
              </button>
            </div>

            {isAdmin && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn small ghost" onClick={() => setShowSectionModal(true)}>
                  <Plus size={13} />
                  <span>New Section</span>
                </button>
                <button className="btn small" onClick={() => setShowSubjectModal(true)}>
                  <Plus size={13} />
                  <span>Map Subject</span>
                </button>
              </div>
            )}
          </div>

          {/* VIEW 1: SUBJECT ALLOTMENTS (FULL WIDTH OR SPLIT) */}
          {(subTab === 'allotments' || subTab === 'split') && (
            <div className="card table-wrap" style={{ margin: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--line)', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <BookOpen size={20} style={{ color: 'var(--primary)' }} />
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16 }}>Subject Faculty Allotment Map</h3>
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>
                      Curriculum subject distribution, faculty assignments, and department mappings.
                    </p>
                  </div>
                </div>
                {isAdmin && (
                  <button className="btn small ghost" onClick={() => setShowSubjectModal(true)}>
                    <Plus size={13} />
                    <span>Map Subject</span>
                  </button>
                )}
              </div>

              {/* Toolbar & Filters */}
              <div className="toolbar" style={{ padding: '12px 18px', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--line)', margin: 0 }}>
                <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                  <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                  <input
                    style={{ paddingLeft: 34, width: '100%' }}
                    placeholder="Search subject, code, or faculty..."
                    value={allotmentSearch}
                    onChange={(e) => setAllotmentSearch(e.target.value)}
                  />
                </div>

                <select value={allotmentGrade} onChange={(e) => setAllotmentGrade(e.target.value)}>
                  <option value="">All Academic Grades</option>
                  {classes.classes?.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>

                <select value={allotmentFaculty} onChange={(e) => setAllotmentFaculty(e.target.value)}>
                  <option value="">All Teaching Faculty</option>
                  {staff.filter((st) => st.role === 'teacher').map((st) => (
                    <option key={st.id} value={st.name}>
                      {st.name} {st.department ? `(${st.department})` : ''}
                    </option>
                  ))}
                </select>

                {isTeacher && (
                  <button
                    type="button"
                    className="chip"
                    onClick={() => setOnlyMySubjects(!onlyMySubjects)}
                    style={{
                      cursor: 'pointer',
                      background: onlyMySubjects ? 'var(--primary-light)' : 'var(--bg-card)',
                      borderColor: onlyMySubjects ? 'var(--primary)' : 'var(--line)',
                      color: onlyMySubjects ? 'var(--primary)' : 'var(--ink)',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    🌟 My Allotments ({mySubjectsCount})
                  </button>
                )}
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', minWidth: subTab === 'split' ? 520 : 720 }}>
                  <thead>
                    <tr>
                      <th>Grade</th>
                      <th>Subject</th>
                      <th>Code</th>
                      <th>Category</th>
                      <th>Assigned Faculty</th>
                      <th>Department</th>
                      <th>Status</th>
                      {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAllotments.length === 0 ? (
                      <tr>
                        <td colSpan={isAdmin ? 8 : 7} style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--muted)' }}>
                          No subject allotments match the selected criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredAllotments.map((s) => {
                        const isMyAssignment = user?.name && s.teacher_name && s.teacher_name.toLowerCase() === user.name.toLowerCase();
                        return (
                          <tr key={s.id} style={{ background: isMyAssignment ? 'var(--primary-light)' : undefined }}>
                            <td>
                              <b>Grade {s.class_name}</b>
                            </td>
                            <td>
                              <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{s.subject_name}</div>
                            </td>
                            <td>
                              <span className="chip" style={{ fontSize: 11, fontFamily: 'monospace' }}>
                                {s.subject_code || '—'}
                              </span>
                            </td>
                            <td>
                              <span style={{ fontSize: 11.5, textTransform: 'capitalize', color: 'var(--muted)' }}>
                                {s.subject_kind || 'Core'}
                              </span>
                            </td>
                            <td>
                              {s.teacher_name ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontWeight: 600 }}>{s.teacher_name}</span>
                                  {isMyAssignment && (
                                    <span className="chip" style={{ fontSize: 10, padding: '1px 6px', background: '#ecfdf5', color: '#065f46', fontWeight: 700 }}>
                                      ✓ You
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span style={{ color: 'var(--danger)', fontSize: 12, fontWeight: 500 }}>Unassigned Faculty</span>
                              )}
                            </td>
                            <td>
                              <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                                {s.department || 'General'}
                              </span>
                            </td>
                            <td>
                              <span style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '3px 8px',
                                borderRadius: 999,
                                background: s.teacher_name ? 'var(--ok-light)' : 'var(--danger-light)',
                                color: s.teacher_name ? 'var(--ok)' : 'var(--danger)',
                              }}>
                                {s.teacher_name ? 'Assigned' : 'Vacant'}
                              </span>
                            </td>
                            {isAdmin && (
                              <td style={{ textAlign: 'right' }}>
                                <Link className="btn-icon" title="Edit Subject Faculty Allotment" to={`/academics/allotments/${s.id}/edit`}>
                                  <Edit2 size={15} />
                                </Link>
                              </td>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 2: CLASS SECTIONS & HOMEROOMS (FULL WIDTH OR SPLIT) */}
          {(subTab === 'sections' || subTab === 'split') && (
            <div className="card table-wrap" style={{ margin: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--line)', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Building2 size={20} style={{ color: 'var(--primary)' }} />
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16 }}>Class Sections & Homerooms</h3>
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>
                      Section allotments, classroom homeroom faculty in-charge, and seating capacities.
                    </p>
                  </div>
                </div>
                {isAdmin && (
                  <button className="btn small ghost" onClick={() => setShowSectionModal(true)}>
                    <Plus size={13} />
                    <span>New Section</span>
                  </button>
                )}
              </div>

              {/* Sections Toolbar */}
              <div className="toolbar" style={{ padding: '12px 18px', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--line)', margin: 0 }}>
                <select value={sectionGradeFilter} onChange={(e) => setSectionGradeFilter(e.target.value)}>
                  <option value="">All Academic Grades</option>
                  {classes.classes?.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>

                {isTeacher && (
                  <button
                    type="button"
                    className="chip"
                    onClick={() => setOnlyMyHomeroom(!onlyMyHomeroom)}
                    style={{
                      cursor: 'pointer',
                      background: onlyMyHomeroom ? 'var(--primary-light)' : 'var(--bg-card)',
                      borderColor: onlyMyHomeroom ? 'var(--primary)' : 'var(--line)',
                      color: onlyMyHomeroom ? 'var(--primary)' : 'var(--ink)',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    🌟 My Homeroom ({myHomeroomCount})
                  </button>
                )}
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', minWidth: subTab === 'split' ? 480 : 680 }}>
                  <thead>
                    <tr>
                      <th>Grade</th>
                      <th>Section</th>
                      <th>Class Teacher (Homeroom)</th>
                      <th>Capacity</th>
                      {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSections.length === 0 ? (
                      <tr>
                        <td colSpan={isAdmin ? 5 : 4} style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--muted)' }}>
                          No class sections match the selected grade.
                        </td>
                      </tr>
                    ) : (
                      filteredSections.map((s) => {
                        const isMyHomeroom = user?.name && s.teacher_name && s.teacher_name.toLowerCase() === user.name.toLowerCase();
                        return (
                          <tr key={s.id} style={{ background: isMyHomeroom ? 'var(--primary-light)' : undefined }}>
                            <td>
                              <b>Grade {s.class_name}</b>
                            </td>
                            <td>Section {s.name}</td>
                            <td>
                              {s.teacher_name ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontWeight: 600 }}>{s.teacher_name}</span>
                                  {isMyHomeroom && (
                                    <span className="chip" style={{ fontSize: 10, padding: '1px 6px', background: '#ecfdf5', color: '#065f46', fontWeight: 700 }}>
                                      ✓ Your Homeroom
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span style={{ color: 'var(--muted)', fontSize: 12 }}>Unassigned</span>
                              )}
                            </td>
                            <td>
                              <span className="chip" style={{ padding: '2px 8px', fontSize: 11.5 }}>
                                {s.capacity} seats
                              </span>
                            </td>
                            {isAdmin && (
                              <td style={{ textAlign: 'right' }}>
                                <Link className="btn-icon" title="Edit Section" to={`/academics/sections/${s.id}/edit`}>
                                  <Edit2 size={15} />
                                </Link>
                              </td>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 2: BATCH PROMOTION & YEAR-END ROLLOVER (ENTERPRISE SIS FEATURE)
         ========================================================================= */}
      {tab === 'promotions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Header Card with Explanatory Workflow */}
          <div className="card" style={{ padding: 20, background: 'var(--card-bg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h3 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <GraduationCap style={{ color: 'var(--primary)' }} size={22} />
                  <span>Student Batch Promotion & Academic Rollover</span>
                </h3>
                <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13.5 }}>
                  Promote students from one academic session to the next in bulk. Supports grade advancement, detention/repeat, graduation to alumni, and automated roll-numbering.
                </p>
              </div>
              {activeYearObj && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f8fafc', padding: '8px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <Calendar size={16} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontSize: 13 }}>Current Academic Session: <b>{activeYearObj.name}</b></span>
                </div>
              )}
            </div>

            {/* Selection Controls Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 20 }}>
              <Field label="1. Source Grade Class">
                <select
                  value={promoFromClass}
                  onChange={(e) => {
                    setPromoFromClass(e.target.value);
                    setPromoFromSection('');
                  }}
                  required
                >
                  <option value="">Select Current Class</option>
                  {classes.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Source Section (Optional)">
                <select
                  value={promoFromSection}
                  onChange={(e) => setPromoFromSection(e.target.value)}
                  disabled={!promoFromClass}
                >
                  <option value="">All Sections</option>
                  {classes.sections
                    .filter((s) => String(s.class_id) === String(promoFromClass))
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        Section {s.name}
                      </option>
                    ))}
                </select>
              </Field>

              <Field label="2. Target Academic Year">
                <select
                  value={promoToYear}
                  onChange={(e) => setPromoToYear(e.target.value)}
                  required
                >
                  <option value="">Select Target Session</option>
                  {academicYears.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.name} {y.is_current ? '(Current)' : ''}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="3. Target Next Class">
                <select
                  value={promoToClass}
                  onChange={(e) => handleBulkTargetClassChange(e.target.value)}
                  required
                >
                  <option value="">Select Target Class</option>
                  {classes.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Target Section">
                <select
                  value={promoToSection}
                  onChange={(e) => handleBulkTargetSectionChange(e.target.value)}
                  disabled={!promoToClass}
                >
                  <option value="">Select Section</option>
                  {classes.sections
                    .filter((s) => String(s.class_id) === String(promoToClass))
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        Section {s.name}
                      </option>
                    ))}
                </select>
              </Field>
            </div>
          </div>

          {/* Candidate Students Table */}
          {loadingCandidates ? (
            <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
              <RotateCw className="spin" size={24} style={{ margin: '0 auto 10px' }} />
              <div>Loading students and computing academic performance...</div>
            </div>
          ) : candidates.length > 0 ? (
            <div className="card table-wrap">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h3 style={{ margin: 0 }}>
                    Promotion Candidates ({candidates.filter((c) => c.selected).length} of {candidates.length} selected)
                  </h3>
                  <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    Verify each student's action, target class, and new roll number before executing.
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <button
                    className="btn ghost small"
                    onClick={() => {
                      const allSelected = candidates.every((c) => c.selected);
                      setCandidates((prev) => prev.map((c) => ({ ...c, selected: !allSelected })));
                    }}
                  >
                    {candidates.every((c) => c.selected) ? 'Deselect All' : 'Select All'}
                  </button>

                  <button
                    className="btn primary small"
                    disabled={executingPromo || candidates.filter((c) => c.selected).length === 0}
                    onClick={handleExecutePromotion}
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    {executingPromo ? <RotateCw className="spin" size={15} /> : <CheckCircle size={15} />}
                    <span>Execute Promotion ({candidates.filter((c) => c.selected).length})</span>
                  </button>
                </div>
              </div>

              <table>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>
                      <input
                        type="checkbox"
                        checked={candidates.length > 0 && candidates.every((c) => c.selected)}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setCandidates((prev) => prev.map((c) => ({ ...c, selected: val })));
                        }}
                      />
                    </th>
                    <th>Student</th>
                    <th>Current Roll</th>
                    <th>Attendance</th>
                    <th>Avg Score</th>
                    <th>Promotion Action</th>
                    <th>Target Next Class</th>
                    <th>Target Section</th>
                    <th>New Roll No</th>
                  </tr>
                </thead>
                <tbody>
                  {candidates.map((c) => (
                    <tr key={c.id} style={{ opacity: c.selected ? 1 : 0.5 }}>
                      <td>
                        <input
                          type="checkbox"
                          checked={c.selected}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setCandidates((prev) =>
                              prev.map((item) => (item.id === c.id ? { ...item, selected: val } : item))
                            );
                          }}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {c.admission_no} · Grade {c.class_name} {c.section_name ? `(${c.section_name})` : ''}
                        </div>
                      </td>
                      <td>{c.roll_no || '—'}</td>
                      <td>
                        {c.attendance_pct != null ? (
                          <span
                            className="chip"
                            style={{
                              fontSize: 11,
                              padding: '2px 8px',
                              background: c.attendance_pct >= 75 ? '#ecfdf5' : '#fef2f2',
                              color: c.attendance_pct >= 75 ? '#065f46' : '#991b1b',
                            }}
                          >
                            {c.attendance_pct}%
                          </span>
                        ) : (
                          <span style={{ color: 'var(--muted)', fontSize: 12 }}>N/A</span>
                        )}
                      </td>
                      <td>
                        {c.avg_marks_pct != null ? (
                          <span
                            className="chip"
                            style={{
                              fontSize: 11,
                              padding: '2px 8px',
                              background: c.avg_marks_pct >= 60 ? '#eff6ff' : '#fef2f2',
                              color: c.avg_marks_pct >= 60 ? '#1e40af' : '#991b1b',
                            }}
                          >
                            {c.avg_marks_pct}%
                          </span>
                        ) : (
                          <span style={{ color: 'var(--muted)', fontSize: 12 }}>N/A</span>
                        )}
                      </td>
                      <td>
                        <select
                          value={c.action}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCandidates((prev) =>
                              prev.map((item) =>
                                item.id === c.id
                                  ? {
                                      ...item,
                                      action: val,
                                      to_class_id: val === 'promoted' ? (item.to_class_id || promoToClass) : null,
                                    }
                                  : item
                              )
                            );
                          }}
                          style={{ padding: '4px 8px', fontSize: 13 }}
                        >
                          <option value="promoted">Promote to Next Grade</option>
                          <option value="detained">Detain / Repeat Grade</option>
                          <option value="graduated">Graduate as Alumni</option>
                          <option value="transferred">Transferred Out (TC)</option>
                        </select>
                      </td>
                      <td>
                        {c.action === 'promoted' ? (
                          <select
                            value={c.to_class_id || promoToClass}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCandidates((prev) =>
                                prev.map((item) => (item.id === c.id ? { ...item, to_class_id: val } : item))
                              );
                            }}
                            style={{ padding: '4px 8px', fontSize: 13 }}
                          >
                            <option value="">Select Class</option>
                            {classes.classes.map((cls) => (
                              <option key={cls.id} value={cls.id}>
                                Grade {cls.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span style={{ color: 'var(--muted)', fontSize: 12 }}>
                            {c.action === 'detained' ? `Grade ${c.class_name} (Repeat)` : '—'}
                          </span>
                        )}
                      </td>
                      <td>
                        {c.action === 'promoted' || c.action === 'detained' ? (
                          <select
                            value={c.to_section_id || promoToSection}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCandidates((prev) =>
                                prev.map((item) => (item.id === c.id ? { ...item, to_section_id: val } : item))
                              );
                            }}
                            style={{ padding: '4px 8px', fontSize: 13 }}
                          >
                            <option value="">Section</option>
                            {classes.sections
                              .filter((s) => String(s.class_id) === String(c.to_class_id || promoToClass))
                              .map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name}
                                </option>
                              ))}
                          </select>
                        ) : (
                          <span style={{ color: 'var(--muted)', fontSize: 12 }}>—</span>
                        )}
                      </td>
                      <td>
                        <input
                          value={c.new_roll_no}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCandidates((prev) =>
                              prev.map((item) => (item.id === c.id ? { ...item, new_roll_no: val } : item))
                            );
                          }}
                          style={{ width: 80, padding: '4px 8px', fontSize: 13 }}
                          placeholder="Roll No"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : promoFromClass ? (
            <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
              <UserCheck size={32} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
              <div>No active students found in the selected class and section.</div>
            </div>
          ) : (
            <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
              <GraduationCap size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <div style={{ fontSize: 15, fontWeight: 500 }}>Select a Source Grade Class above to begin</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>
                Review attendance, marks, assign target sections, and execute batch promotion.
              </div>
            </div>
          )}

          {/* Promotion Audit Log History */}
          <div className="card table-wrap" style={{ marginTop: 10 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={18} style={{ color: 'var(--primary)' }} />
                <span>Recent Promotion & Rollover History</span>
              </h3>
            </div>
            {promoHistory.length === 0 ? (
              <div style={{ padding: 30, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
                No promotion records recorded yet. Executed batch rollovers will be logged here.
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Student</th>
                    <th>From Grade</th>
                    <th>To Grade</th>
                    <th>Target Session</th>
                    <th>Action</th>
                    <th>New Roll</th>
                  </tr>
                </thead>
                <tbody>
                  {promoHistory.map((h) => (
                    <tr key={h.id}>
                      <td style={{ fontSize: 12.5 }}>{h.promoted_at ? h.promoted_at.slice(0, 16) : '—'}</td>
                      <td>
                        <b>{h.student_name}</b>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{h.admission_no}</div>
                      </td>
                      <td>Grade {h.from_class_name} {h.from_section_name ? `(${h.from_section_name})` : ''}</td>
                      <td>
                        {h.to_class_name ? (
                          <span>Grade {h.to_class_name} {h.to_section_name ? `(${h.to_section_name})` : ''}</span>
                        ) : (
                          <span style={{ color: 'var(--muted)' }}>Alumni / Transferred</span>
                        )}
                      </td>
                      <td>{h.to_year_name || '—'}</td>
                      <td>
                        <span
                          className="chip"
                          style={{
                            fontSize: 11,
                            padding: '2px 8px',
                            background:
                              h.action === 'promoted' ? '#ecfdf5' : h.action === 'detained' ? '#fef2f2' : '#f8fafc',
                            color:
                              h.action === 'promoted' ? '#065f46' : h.action === 'detained' ? '#991b1b' : '#334155',
                          }}
                        >
                          {h.action.toUpperCase()}
                        </span>
                      </td>
                      <td>{h.new_roll_no || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: ACADEMIC SESSIONS & CALENDAR
         ========================================================================= */}
      {tab === 'years' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card table-wrap">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <div>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={18} style={{ color: 'var(--primary)' }} />
                  <span>Academic Sessions & Terms</span>
                </h3>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                  Manage institutional academic sessions. The active session determines the default academic year across attendance, exams, fees, and report cards.
                </div>
              </div>
              <button className="btn small" onClick={() => setShowYearModal(true)}>
                <Plus size={14} />
                <span>Add Academic Session</span>
              </button>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Session Name</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {academicYears.map((y) => (
                  <tr key={y.id}>
                    <td>
                      <b>{y.name}</b>
                    </td>
                    <td>{y.start_date}</td>
                    <td>{y.end_date}</td>
                    <td>
                      {y.is_current ? (
                        <span className="chip" style={{ background: '#ecfdf5', color: '#065f46', fontWeight: 600 }}>
                          ✓ Current Active Session
                        </span>
                      ) : (
                        <span className="chip" style={{ background: '#f8fafc', color: '#64748b' }}>
                          Inactive
                        </span>
                      )}
                    </td>
                    <td>
                      {!y.is_current && (
                        <button
                          className="btn ghost small"
                          onClick={() => handleSetActiveYear(y.id, y.name)}
                          style={{ fontSize: 12 }}
                        >
                          Set as Current
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD GRADE CLASS
         ========================================================================= */}
      {showClassModal && (
        <div className="cmd-backdrop" onClick={() => setShowClassModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Layers size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Add New Grade Class</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowClassModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleAddClass}>
              <Field label="Class Name (e.g. Nursery, I, X, XII)">
                <input
                  value={classForm.name}
                  onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                  placeholder="e.g. XI"
                  required
                />
              </Field>
              <Field label="Grade Level (Numeric)">
                <input
                  type="number"
                  value={classForm.grade_level}
                  onChange={(e) => setClassForm({ ...classForm, grade_level: e.target.value })}
                  placeholder="e.g. 11"
                  required
                />
              </Field>
              <Field label="Display Sort Order">
                <input
                  type="number"
                  value={classForm.sort_order}
                  onChange={(e) => setClassForm({ ...classForm, sort_order: e.target.value })}
                  placeholder="e.g. 11"
                />
              </Field>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowClassModal(false)}>
                  Cancel
                </button>
                <button className="btn">
                  <Save size={15} />
                  <span>Create Class</span>
                </button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD SECTION
         ========================================================================= */}
      {showSectionModal && (
        <div className="cmd-backdrop" onClick={() => setShowSectionModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Building2 size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Add Class Section</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowSectionModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleAddSection}>
              <Field label="Grade Class">
                <select
                  value={sectionForm.class_id}
                  onChange={(e) => setSectionForm({ ...sectionForm, class_id: e.target.value })}
                  required
                >
                  <option value="">Select Grade Class</option>
                  {classes.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Section Name (e.g. A, B, Ruby)">
                <input
                  value={sectionForm.name}
                  onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })}
                  placeholder="e.g. A"
                  required
                />
              </Field>
              <Field label="Classroom Seating Capacity">
                <input
                  type="number"
                  value={sectionForm.capacity}
                  onChange={(e) => setSectionForm({ ...sectionForm, capacity: e.target.value })}
                  required
                />
              </Field>
              <Field label="Assigned Class Teacher">
                <select
                  value={sectionForm.class_teacher_id}
                  onChange={(e) => setSectionForm({ ...sectionForm, class_teacher_id: e.target.value })}
                >
                  <option value="">Select Faculty (Optional)</option>
                  {staff.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.department})
                    </option>
                  ))}
                </select>
              </Field>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowSectionModal(false)}>
                  Cancel
                </button>
                <button className="btn">
                  <Save size={15} />
                  <span>Create Section</span>
                </button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: MAP SUBJECT
         ========================================================================= */}
      {showSubjectModal && (
        <div className="cmd-backdrop" onClick={() => setShowSubjectModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BookOpen size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Map Subject to Class</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowSubjectModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleAddSubjectMap}>
              <Field label="Grade Class">
                <select
                  value={subjectForm.class_id}
                  onChange={(e) => setSubjectForm({ ...subjectForm, class_id: e.target.value })}
                  required
                >
                  <option value="">Select Grade Class</option>
                  {classes.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Subject Course">
                <div style={{ display: 'flex', gap: 6 }}>
                  <select
                    style={{ flex: 1 }}
                    value={subjectForm.subject_id}
                    onChange={(e) => setSubjectForm({ ...subjectForm, subject_id: e.target.value })}
                    required
                  >
                    <option value="">Select Subject</option>
                    {subjects.subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} {s.code ? `(${s.code})` : ''} · {s.kind || 'core'}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn small ghost"
                    style={{ whiteSpace: 'nowrap', fontSize: 12 }}
                    onClick={() => setShowNewSubjectModal(true)}
                    title="Define a brand new subject in the curriculum"
                  >
                    <Plus size={13} />
                    <span>New Subject</span>
                  </button>
                </div>
              </Field>
              <Field label="Assigned Subject Teacher">
                <select
                  value={subjectForm.teacher_id}
                  onChange={(e) => setSubjectForm({ ...subjectForm, teacher_id: e.target.value })}
                >
                  <option value="">Select Faculty (Optional)</option>
                  {staff.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.department})
                    </option>
                  ))}
                </select>
              </Field>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowSubjectModal(false)}>
                  Cancel
                </button>
                <button className="btn">
                  <Save size={15} />
                  <span>Save Subject Map</span>
                </button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD NEW SUBJECT TO CATALOG
         ========================================================================= */}
      {showNewSubjectModal && (
        <div className="cmd-backdrop" onClick={() => setShowNewSubjectModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BookOpen size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Create New Subject Course</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowNewSubjectModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleCreateNewSubject}>
              <Field label="Subject Name (e.g. Artificial Intelligence, Robotics, Psychology)">
                <input
                  type="text"
                  placeholder="e.g. Artificial Intelligence"
                  value={newSubjectForm.name}
                  onChange={(e) => setNewSubjectForm({ ...newSubjectForm, name: e.target.value })}
                  required
                />
              </Field>
              <Field label="Subject Code (Optional - e.g. AI-101, ROB-01)">
                <input
                  type="text"
                  placeholder="e.g. AI-101"
                  value={newSubjectForm.code}
                  onChange={(e) => setNewSubjectForm({ ...newSubjectForm, code: e.target.value })}
                />
              </Field>
              <Field label="Subject Category">
                <select
                  value={newSubjectForm.kind}
                  onChange={(e) => setNewSubjectForm({ ...newSubjectForm, kind: e.target.value })}
                >
                  <option value="core">Core / Compulsory Subject</option>
                  <option value="elective">Elective Subject</option>
                  <option value="language">Language Course</option>
                </select>
              </Field>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowNewSubjectModal(false)}>
                  Cancel
                </button>
                <button className="btn" disabled={savingNewSubject}>
                  <Save size={15} />
                  <span>{savingNewSubject ? 'Saving...' : 'Create Subject'}</span>
                </button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD ACADEMIC YEAR
         ========================================================================= */}
      {showYearModal && (
        <div className="cmd-backdrop" onClick={() => setShowYearModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Calendar size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Create Academic Session</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowYearModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleAddYear}>
              <Field label="Session Name (e.g. 2027-28)">
                <input
                  value={yearForm.name}
                  onChange={(e) => setYearForm({ ...yearForm, name: e.target.value })}
                  placeholder="e.g. 2027-28"
                  required
                />
              </Field>
              <Field label="Session Start Date">
                <input
                  type="date"
                  value={yearForm.start_date}
                  onChange={(e) => setYearForm({ ...yearForm, start_date: e.target.value })}
                  required
                />
              </Field>
              <Field label="Session End Date">
                <input
                  type="date"
                  value={yearForm.end_date}
                  onChange={(e) => setYearForm({ ...yearForm, end_date: e.target.value })}
                  required
                />
              </Field>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <input
                  type="checkbox"
                  id="chkCurrentYear"
                  checked={yearForm.is_current}
                  onChange={(e) => setYearForm({ ...yearForm, is_current: e.target.checked })}
                />
                <label htmlFor="chkCurrentYear" style={{ fontSize: 13.5, cursor: 'pointer' }}>
                  Set as current active academic session immediately
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowYearModal(false)}>
                  Cancel
                </button>
                <button className="btn">
                  <Save size={15} />
                  <span>Create Session</span>
                </button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}
    </div>
  );
}
