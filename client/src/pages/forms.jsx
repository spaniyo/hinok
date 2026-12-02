import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { Field, PageForm, ValidatedForm, money, useForm } from '../components/Ui.jsx';
import { useToast } from '../toast.jsx';
import {
  Save,
  Plus,
  Check,
  Trash2,
  Printer,
  BookOpen,
  CreditCard,
  Calendar,
  Clock,
  Award,
  Bell,
  Package,
  Truck,
  Hotel,
  ShieldAlert,
  FileCheck,
  ArrowLeft,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Search,
  Users,
  Sparkles,
  ExternalLink,
  QrCode,
  Phone,
  ShieldCheck,
  MapPin,
} from 'lucide-react';

export function AdmitStudent() {
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const enquiryId = searchParams.get('enquiry_id');

  const [meta, setMeta] = useState({ classes: [], sections: [] });
  const [enquiry, setEnquiry] = useState(null);
  const [loadingEnquiry, setLoadingEnquiry] = useState(false);
  const [successResult, setSuccessResult] = useState(null);

  const REQUIRED_DOCS = [
    { id: 'birth_certificate', label: 'Birth Certificate', sub: 'Municipal Corporation / Govt Issued' },
    { id: 'transfer_certificate', label: 'Transfer Certificate (TC)', sub: 'Original Countersigned TC' },
    { id: 'previous_marksheet', label: 'Previous School Marksheet', sub: 'Last Annual Report Card' },
    { id: 'aadhaar', label: 'Student & Parent Aadhaar Proof', sub: 'National Identity Verification' },
    { id: 'address_proof', label: 'Residential Address Proof', sub: 'Utility Bill or Rental Lease' },
    { id: 'medical_record', label: 'Medical & Immunization Record', sub: 'Doctor Fitness Certificate' },
    { id: 'photographs', label: 'Passport Color Photos (4x)', sub: 'Recent Studio Prints' },
  ];

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: 'hinok123',
    admission_no: `ADM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    roll_no: '',
    class_id: '',
    section_id: '',
    gender: 'female',
    dob: '2014-06-12',
    blood_group: 'O+',
    category: 'General',
    phone: '',
    address: '',
    city: 'Bengaluru',
    father_name: '',
    father_phone: '',
    father_email: '',
    father_occupation: 'Professional',
    mother_name: '',
    mother_phone: '',
    mother_email: '',
    mother_occupation: 'Professional',
    guardian_name: '',
    guardian_relation: 'Father',
    guardian_email: '',
    guardian_phone: '',
    guardian_password: 'hinok123',
    guardian_occupation: 'Professional',
    previous_school: '',
    previous_class: '',
    tc_number: '',
    tc_date: '',
    documents_submitted: ['birth_certificate', 'aadhaar', 'photographs'],
    create_fee_invoice: true,
    invoice_amount: '25000',
    invoice_due_date: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
    admission_enquiry_id: enquiryId || '',
  });

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));
  const setCheck = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.checked }));

  const toggleDoc = (docId) => {
    setForm((prev) => {
      const exists = prev.documents_submitted.includes(docId);
      return {
        ...prev,
        documents_submitted: exists
          ? prev.documents_submitted.filter((d) => d !== docId)
          : [...prev.documents_submitted, docId],
      };
    });
  };

  const checkAllDocs = () => {
    setForm((prev) => ({
      ...prev,
      documents_submitted: REQUIRED_DOCS.map((d) => d.id),
    }));
  };

  useEffect(() => {
    api('/academics/classes').then((data) => {
      setMeta(data);
      if (data.classes?.length && !form.class_id && !enquiryId) {
        const firstClass = data.classes[0];
        const firstSec = data.sections?.find((s) => String(s.class_id) === String(firstClass.id));
        setForm((prev) => ({
          ...prev,
          class_id: firstClass.id,
          section_id: firstSec ? firstSec.id : '',
        }));
      }
    });
  }, []);

  // Fetch enquiry if enquiry_id parameter is present
  useEffect(() => {
    if (enquiryId) {
      setLoadingEnquiry(true);
      api(`/admissions/${enquiryId}`)
        .then((enq) => {
          setEnquiry(enq);
          const randomSuffix = Math.floor(1000 + Math.random() * 9000);
          const cleanName = (enq.child_name || 'student').toLowerCase().replace(/[^a-z0-9]/g, '');
          const cleanParent = (enq.parent_name || 'parent').toLowerCase().replace(/[^a-z0-9]/g, '');

          setForm((prev) => {
            let matchedClassId = prev.class_id;
            let matchedSecId = prev.section_id;

            if (meta.classes?.length && enq.applying_class) {
              const matched = meta.classes.find(
                (c) =>
                  c.name.toLowerCase() === enq.applying_class.toLowerCase() ||
                  c.name.toLowerCase().includes(enq.applying_class.toLowerCase())
              );
              if (matched) {
                matchedClassId = matched.id;
                const sec = meta.sections?.find((s) => String(s.class_id) === String(matched.id));
                if (sec) matchedSecId = sec.id;
              }
            }

            return {
              ...prev,
              name: enq.child_name || prev.name,
              dob: enq.dob ? enq.dob.slice(0, 10) : prev.dob,
              gender: enq.gender || prev.gender,
              class_id: matchedClassId,
              section_id: matchedSecId,
              phone: enq.phone || prev.phone,
              email: `${cleanName}.${randomSuffix}@hinok.school`,
              father_name: enq.parent_name || prev.father_name,
              father_phone: enq.phone || prev.father_phone,
              father_email: enq.email || `${cleanParent}.${randomSuffix}@gmail.com`,
              guardian_name: enq.parent_name || prev.guardian_name,
              guardian_phone: enq.phone || prev.guardian_phone,
              guardian_email: enq.email || `${cleanParent}.${randomSuffix}@gmail.com`,
              previous_school: enq.previous_school || '',
              admission_enquiry_id: enq.id,
            };
          });
        })
        .catch(console.error)
        .finally(() => setLoadingEnquiry(false));
    }
  }, [enquiryId, meta.classes]);

  const handleClassChange = (e) => {
    const cid = e.target.value;
    const matchingSec = meta.sections?.find((s) => String(s.class_id) === String(cid));
    setForm((prev) => ({
      ...prev,
      class_id: cid,
      section_id: matchingSec ? matchingSec.id : '',
    }));
  };

  const copyFatherToPrimary = () => {
    setForm((prev) => ({
      ...prev,
      guardian_name: prev.father_name,
      guardian_phone: prev.father_phone,
      guardian_email: prev.father_email,
      guardian_relation: 'Father',
      guardian_occupation: prev.father_occupation,
    }));
    toast.info('Set Father as Primary Contact & Portal Login');
  };

  const copyMotherToPrimary = () => {
    setForm((prev) => ({
      ...prev,
      guardian_name: prev.mother_name,
      guardian_phone: prev.mother_phone,
      guardian_email: prev.mother_email,
      guardian_relation: 'Mother',
      guardian_occupation: prev.mother_occupation,
    }));
    toast.info('Set Mother as Primary Contact & Portal Login');
  };

  const fillDemoData = () => {
    const randomId = Math.floor(1000 + Math.random() * 9000);
    const demoClass = meta.classes[0] || { id: 1 };
    const matchingSec = meta.sections?.find((s) => String(s.class_id) === String(demoClass.id));
    setForm({
      name: 'Ananya Deshmukh',
      email: `ananya.${randomId}@hinok.school`,
      password: 'hinok123',
      admission_no: `ADM-2026-${randomId}`,
      roll_no: '18',
      class_id: demoClass.id,
      section_id: matchingSec ? matchingSec.id : '',
      gender: 'female',
      dob: '2014-08-20',
      blood_group: 'B+',
      category: 'General',
      phone: '+91 98450 12345',
      address: '42 Orchid Residency, Koramangala 4th Block',
      city: 'Bengaluru',
      father_name: 'Siddharth Deshmukh',
      father_phone: '+91 98450 67890',
      father_email: `siddharth.${randomId}@gmail.com`,
      father_occupation: 'Director of Engineering',
      mother_name: 'Dr. Priya Deshmukh',
      mother_phone: '+91 98450 67891',
      mother_email: `priya.${randomId}@gmail.com`,
      mother_occupation: 'Cardiologist',
      guardian_name: 'Siddharth Deshmukh',
      guardian_relation: 'Father',
      guardian_email: `siddharth.${randomId}@gmail.com`,
      guardian_phone: '+91 98450 67890',
      guardian_password: 'hinok123',
      guardian_occupation: 'Director of Engineering',
      previous_school: 'Delhi Public International School',
      previous_class: 'Grade 3',
      tc_number: 'TC-DPIS-2026-049',
      tc_date: '2026-05-10',
      documents_submitted: REQUIRED_DOCS.map((d) => d.id),
      create_fee_invoice: true,
      invoice_amount: '35000',
      invoice_due_date: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      admission_enquiry_id: enquiryId || '',
    });
    toast.info('Loaded comprehensive institutional admission demo details');
  };

  async function create(e) {
    e.preventDefault();
    try {
      const res = await api('/students', { method: 'POST', body: form });
      const studentId = res.id;
      const assignedClass = meta.classes.find((c) => String(c.id) === String(form.class_id))?.name || 'Class';
      const assignedSec = meta.sections.find((s) => String(s.id) === String(form.section_id))?.name || 'A';

      toast.success(`Enrolled student ${form.name} with Admission No ${form.admission_no}!`);

      setSuccessResult({
        studentId,
        admissionNo: form.admission_no,
        name: form.name,
        className: assignedClass,
        sectionName: assignedSec,
      });
    } catch (err) {
      toast.error(err.message || 'Failed to admit student');
    }
  }

  // If enrollment succeeded, show the Official Admission Confirmation Box
  if (successResult) {
    return (
      <div style={{ maxWidth: 760, margin: '40px auto', padding: '0 16px' }}>
        <div className="card" style={{ padding: '36px 32px', textAlign: 'center', boxShadow: 'var(--shadow-xl)', border: '2px solid var(--primary-border)' }}>
          <div style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: 'var(--ok-light)',
            color: 'var(--ok)',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 16px',
          }}>
            <CheckCircle2 size={36} />
          </div>

          <span className="chip" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 800, fontSize: 12, marginBottom: 8 }}>
            ADMISSION CONFIRMED · AY 2026-27
          </span>

          <h2 style={{ fontSize: 26, fontWeight: 900, color: 'var(--ink)', margin: '8px 0 6px' }}>
            {successResult.name} Successfully Enrolled!
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 24px' }}>
            Permanent student record created, portal access active, and statutory documents verified.
          </p>

          <div style={{
            background: 'var(--bg-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: '16px 20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 12,
            textAlign: 'left',
            marginBottom: 24,
            border: '1px solid var(--line)',
          }}>
            <div>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Admission No</span>
              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--primary)', fontFamily: 'monospace' }}>{successResult.admissionNo}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Allotted Section</span>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)' }}>Grade {successResult.className} - {successResult.sectionName}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Portal Password</span>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)', fontFamily: 'monospace' }}>hinok123</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={`/students/${successResult.studentId}/admission-slip`} className="btn" style={{ padding: '10px 20px', fontSize: 14 }}>
              <Printer size={16} />
              <span>Print Official Admission Confirmation Slip</span>
            </Link>
            <Link to={`/students/${successResult.studentId}`} className="btn ghost" style={{ padding: '10px 20px', fontSize: 14 }}>
              <Users size={16} />
              <span>View 360° Student Profile</span>
            </Link>
            <button
              onClick={() => {
                setSuccessResult(null);
                setForm((prev) => ({
                  ...prev,
                  name: '',
                  email: '',
                  admission_no: `ADM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                  admission_enquiry_id: '',
                }));
              }}
              className="btn ghost"
              style={{ padding: '10px 18px', fontSize: 14 }}
            >
              <Plus size={16} />
              <span>Admit Another Student</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1320, margin: '0 auto', paddingBottom: 40 }}>
      {/* Enquiry Conversion Banner if linked */}
      {enquiry && (
        <div style={{
          background: 'linear-gradient(135deg, #ecfdf5, #f0fdf4)',
          border: '1px solid #a7f3d0',
          borderRadius: 'var(--radius-lg)',
          padding: '12px 18px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#10b981', color: '#fff', display: 'grid', placeItems: 'center' }}>
              <Sparkles size={18} />
            </div>
            <div>
              <b style={{ color: '#065f46', fontSize: 13.5 }}>Converting Inquiry: {enquiry.enquiry_no || `ENQ-#${enquiry.id}`}</b>
              <div style={{ fontSize: 12, color: '#047857' }}>
                Candidate: <b>{enquiry.child_name}</b> · Parent: <b>{enquiry.parent_name}</b> ({enquiry.phone}) · Applying for Grade {enquiry.applying_class}
              </div>
            </div>
          </div>
          <span className="chip" style={{ background: '#d1fae5', color: '#065f46', borderColor: '#a7f3d0', fontWeight: 700 }}>
            CRM Synchronized
          </span>
        </div>
      )}

      {/* Top Header Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        flexWrap: 'wrap',
        gap: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/students" className="icon-btn" title="Back to students" aria-label="Back">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 21, fontWeight: 900, color: 'var(--ink)' }}>
                Institutional Student Admission & Onboarding
              </h2>
              <span className="chip" style={{ fontSize: 11, background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 800 }}>
                AY 2026-27 Intake
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>
              Complete bio-demographics, family records, document verification, and initial fee invoicing.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn ghost small"
            onClick={fillDemoData}
            style={{ fontSize: 12, padding: '6px 12px' }}
          >
            ✨ Fill Demo Details
          </button>
          <button
            type="button"
            className="btn small"
            onClick={create}
            style={{ fontSize: 12.5, padding: '6px 16px', background: 'var(--primary)' }}
          >
            <Save size={14} />
            <span>Confirm Admission & Enroll</span>
          </button>
        </div>
      </div>

      <ValidatedForm onSubmit={create}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 16 }}>
          {/* Section 1: Student Identity & Portal Credentials */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-lg)',
            padding: '18px 20px',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, paddingBottom: 8, borderBottom: '1px solid var(--line)' }}>
              <div style={{
                width: 26,
                height: 26,
                borderRadius: 6,
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: 12,
              }}>
                1
              </div>
              <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: 'var(--ink)' }}>
                Student Identity & Allotment
              </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 14px' }}>
              <Field label="Full Name *">
                <input
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.name}
                  onChange={set('name')}
                  placeholder="e.g. Aarav Sharma"
                  required
                />
              </Field>

              <Field label="Student Portal Email (Login ID) *">
                <input
                  type="email"
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.email}
                  onChange={set('email')}
                  placeholder="student@hinok.school"
                  required
                />
              </Field>

              <Field label="Admission Number *">
                <input
                  style={{ padding: '6px 10px', fontSize: 13, fontFamily: 'monospace', fontWeight: 700 }}
                  value={form.admission_no}
                  onChange={set('admission_no')}
                  required
                />
              </Field>

              <Field label="Portal Password">
                <input
                  type="password"
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Default: hinok123"
                />
              </Field>

              <Field label="Academic Grade *">
                <select
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.class_id}
                  onChange={handleClassChange}
                  required
                >
                  <option value="">Select Grade</option>
                  {meta.classes?.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Class Section">
                <select
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.section_id}
                  onChange={set('section_id')}
                >
                  <option value="">Select Section</option>
                  {meta.sections
                    ?.filter((s) => !form.class_id || String(s.class_id) === String(form.class_id))
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        Section {s.name}
                      </option>
                    ))}
                </select>
              </Field>

              <Field label="Class Roll Number">
                <input
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.roll_no}
                  onChange={set('roll_no')}
                  placeholder="e.g. 14"
                />
              </Field>

              <Field label="Date of Birth">
                <input
                  type="date"
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.dob}
                  onChange={set('dob')}
                />
              </Field>

              <Field label="Gender">
                <select
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.gender}
                  onChange={set('gender')}
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </Field>

              <Field label="Blood Group">
                <select
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.blood_group}
                  onChange={set('blood_group')}
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </Field>

              <Field label="Student Contact Phone">
                <input
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.phone}
                  onChange={set('phone')}
                  placeholder="+91 98450 12345"
                />
              </Field>

              <Field label="Social Category">
                <select
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.category}
                  onChange={set('category')}
                >
                  <option value="General">General / Open</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                </select>
              </Field>

              <Field label="Residential Address" style={{ gridColumn: '1 / -1' }}>
                <input
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.address}
                  onChange={set('address')}
                  placeholder="House / Flat No, Street, Locality"
                />
              </Field>
            </div>
          </div>

          {/* Section 2: Family & Parents Information */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-lg)',
            padding: '18px 20px',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  background: 'rgba(16, 185, 129, 0.15)',
                  color: 'var(--ok)',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800,
                  fontSize: 12,
                }}>
                  2
                </div>
                <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: 'var(--ink)' }}>
                  Family & Parents Particulars
                </h3>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" onClick={copyFatherToPrimary} className="btn ghost small" style={{ fontSize: 11, padding: '3px 8px' }}>
                  Use Father as Login
                </button>
                <button type="button" onClick={copyMotherToPrimary} className="btn ghost small" style={{ fontSize: 11, padding: '3px 8px' }}>
                  Use Mother as Login
                </button>
              </div>
            </div>

            {/* Father's Details */}
            <div style={{ background: 'var(--bg-subtle)', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--line)' }}>
              <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--ink)', display: 'block', marginBottom: 6 }}>Father's Profile</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 10px' }}>
                <input placeholder="Father's Full Name" style={{ padding: '5px 8px', fontSize: 12.5 }} value={form.father_name} onChange={set('father_name')} />
                <input placeholder="Father's Phone" style={{ padding: '5px 8px', fontSize: 12.5 }} value={form.father_phone} onChange={set('father_phone')} />
                <input placeholder="Father's Email" style={{ padding: '5px 8px', fontSize: 12.5 }} value={form.father_email} onChange={set('father_email')} />
                <input placeholder="Occupation / Designation" style={{ padding: '5px 8px', fontSize: 12.5 }} value={form.father_occupation} onChange={set('father_occupation')} />
              </div>
            </div>

            {/* Mother's Details */}
            <div style={{ background: 'var(--bg-subtle)', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--line)' }}>
              <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--ink)', display: 'block', marginBottom: 6 }}>Mother's Profile</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 10px' }}>
                <input placeholder="Mother's Full Name" style={{ padding: '5px 8px', fontSize: 12.5 }} value={form.mother_name} onChange={set('mother_name')} />
                <input placeholder="Mother's Phone" style={{ padding: '5px 8px', fontSize: 12.5 }} value={form.mother_phone} onChange={set('mother_phone')} />
                <input placeholder="Mother's Email" style={{ padding: '5px 8px', fontSize: 12.5 }} value={form.mother_email} onChange={set('mother_email')} />
                <input placeholder="Occupation / Designation" style={{ padding: '5px 8px', fontSize: 12.5 }} value={form.mother_occupation} onChange={set('mother_occupation')} />
              </div>
            </div>

            {/* Primary Portal Login (Designated Guardian) */}
            <div style={{ borderTop: '1px dashed var(--line)', paddingTop: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--primary)', display: 'block', marginBottom: 6 }}>
                Designated Parent Portal Account (Primary Login)
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '8px 10px' }}>
                <input placeholder="Primary Parent Name" style={{ padding: '6px 8px', fontSize: 12.5 }} value={form.guardian_name} onChange={set('guardian_name')} required />
                <select style={{ padding: '6px 8px', fontSize: 12.5 }} value={form.guardian_relation} onChange={set('guardian_relation')}>
                  <option value="Father">Relation: Father</option>
                  <option value="Mother">Relation: Mother</option>
                  <option value="Guardian">Relation: Legal Guardian</option>
                </select>
                <input placeholder="Parent Login Email" type="email" style={{ padding: '6px 8px', fontSize: 12.5 }} value={form.guardian_email} onChange={set('guardian_email')} />
                <input placeholder="Parent Portal Password" type="password" style={{ padding: '6px 8px', fontSize: 12.5 }} value={form.guardian_password} onChange={set('guardian_password')} />
              </div>
            </div>
          </div>
        </div>

        {/* Second Row: Previous Academic History & TC + Document Checklist + Fee Invoice */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 16, marginTop: 16 }}>
          {/* Card 3: Previous Academic History & TC */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-lg)',
            padding: '18px 20px',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, paddingBottom: 8, borderBottom: '1px solid var(--line)' }}>
              <div style={{
                width: 26,
                height: 26,
                borderRadius: 6,
                background: 'rgba(245, 158, 11, 0.15)',
                color: '#d97706',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: 12,
              }}>
                3
              </div>
              <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: 'var(--ink)' }}>
                Previous Schooling & Transfer Certificate (TC)
              </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 12px' }}>
              <Field label="Previous School / Academy Name" style={{ gridColumn: '1 / -1' }}>
                <input
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.previous_school}
                  onChange={set('previous_school')}
                  placeholder="e.g. St. Josephs Boys High School, Bangalore"
                />
              </Field>

              <Field label="Last Class / Grade Completed">
                <input
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.previous_class}
                  onChange={set('previous_class')}
                  placeholder="e.g. Grade 4 (Passed)"
                />
              </Field>

              <Field label="Transfer Certificate (TC) No">
                <input
                  style={{ padding: '6px 10px', fontSize: 13, fontFamily: 'monospace' }}
                  value={form.tc_number}
                  onChange={set('tc_number')}
                  placeholder="e.g. TC-2026-8812"
                />
              </Field>

              <Field label="TC Date of Issue" style={{ gridColumn: '1 / -1' }}>
                <input
                  type="date"
                  style={{ padding: '6px 10px', fontSize: 13 }}
                  value={form.tc_date}
                  onChange={set('tc_date')}
                />
              </Field>
            </div>

            {/* Initial Admission Fee Invoice Checkbox & Inputs */}
            <div style={{
              marginTop: 14,
              padding: '12px 14px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 'var(--radius-md)',
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 800, fontSize: 13, color: 'var(--ink)' }}>
                <input
                  type="checkbox"
                  checked={form.create_fee_invoice}
                  onChange={setCheck('create_fee_invoice')}
                  style={{ width: 16, height: 16, accentColor: 'var(--primary)' }}
                />
                <span>Generate Initial Admission Fee Invoice</span>
              </label>

              {form.create_fee_invoice && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 10px', marginTop: 10 }}>
                  <div>
                    <span style={{ fontSize: 11, color: 'var(--muted)', display: 'block', fontWeight: 600 }}>Invoice Amount (₹)</span>
                    <input
                      type="number"
                      style={{ padding: '5px 8px', fontSize: 12.5 }}
                      value={form.invoice_amount}
                      onChange={set('invoice_amount')}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: 11, color: 'var(--muted)', display: 'block', fontWeight: 600 }}>Due Date</span>
                    <input
                      type="date"
                      style={{ padding: '5px 8px', fontSize: 12.5 }}
                      value={form.invoice_due_date}
                      onChange={set('invoice_due_date')}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card 4: Mandatory Document Verification Checklist */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-lg)',
            padding: '18px 20px',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, paddingBottom: 8, borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  background: 'rgba(59, 130, 246, 0.15)',
                  color: '#2563eb',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800,
                  fontSize: 12,
                }}>
                  4
                </div>
                <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: 'var(--ink)' }}>
                  Statutory Document Verification Checklist
                </h3>
              </div>
              <button type="button" onClick={checkAllDocs} className="btn ghost small" style={{ fontSize: 11, padding: '3px 8px' }}>
                Mark All Verified
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {REQUIRED_DOCS.map((doc) => {
                const checked = form.documents_submitted.includes(doc.id);
                return (
                  <label
                    key={doc.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-md)',
                      background: checked ? 'var(--bg-subtle)' : 'transparent',
                      border: checked ? '1px solid var(--primary-border)' : '1px solid var(--line)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDoc(doc.id)}
                      style={{ marginTop: 3, width: 16, height: 16, accentColor: 'var(--primary)' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <b style={{ fontSize: 12.5, color: checked ? 'var(--primary)' : 'var(--ink)' }}>{doc.label}</b>
                        {checked && (
                          <span className="chip" style={{ fontSize: 9.5, padding: '1px 6px', background: '#ecfdf5', color: '#059669', borderColor: '#a7f3d0' }}>
                            VERIFIED
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: 11, color: 'var(--muted)', display: 'block', marginTop: 1 }}>
                        {doc.sub}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Action Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 20,
          paddingTop: 14,
          borderTop: '1px solid var(--line)',
        }}>
          <Link to="/students" className="btn ghost small" style={{ fontSize: 13 }}>
            Cancel & Back
          </Link>
          <button type="submit" className="btn" style={{ fontSize: 13.5, padding: '10px 24px', background: 'var(--primary)' }}>
            <Save size={15} />
            <span>Complete Admission & Provision Portal Credentials</span>
          </button>
        </div>
      </ValidatedForm>
    </div>
  );
}

export function PrintAdmissionSlip() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api(`/students/${id}/admission-slip`)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: 60, textAlign: 'center', color: 'var(--muted)' }}>
        Loading Official Admission Confirmation Slip…
      </div>
    );
  }

  if (!data || !data.student) {
    return (
      <div style={{ padding: 60, textAlign: 'center' }}>
        <h3>Admission record not found</h3>
        <Link to="/students" className="btn small" style={{ marginTop: 12 }}>Back to students</Link>
      </div>
    );
  }

  const { student, school, credentials, invoices, guardians } = data;
  let parsedDocs = [];
  try {
    parsedDocs = typeof student.documents_submitted === 'string'
      ? JSON.parse(student.documents_submitted)
      : Array.isArray(student.documents_submitted) ? student.documents_submitted : [];
  } catch (e) {
    parsedDocs = [];
  }

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', paddingBottom: 60 }}>
      {/* Non-printed Toolbar */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Link to={`/students/${id}`} className="btn ghost small" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={14} />
          <span>Back to Student Profile</span>
        </Link>
        <button onClick={() => window.print()} className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Printer size={15} />
          <span>Print Official Slip (A4 / PDF)</span>
        </button>
      </div>

      {/* Official Institutional Admission Slip Sheet */}
      <div
        className="card"
        style={{
          padding: '48px 52px',
          background: '#ffffff',
          color: '#0f172a',
          border: '2px solid #cbd5e1',
          boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
          borderRadius: 8,
          position: 'relative',
        }}
      >
        {/* Institutional Header */}
        <div style={{ textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: 16, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 6 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 8,
              background: '#1e3a8a',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 900,
              fontSize: 22,
            }}>
              ヒ
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#1e3a8a' }}>
                {school?.name || 'Hinok International Academy'}
              </h1>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#475569' }}>
                {school?.affiliation || 'Affiliated to CBSE, New Delhi · Affiliation No. 1930482'}
              </p>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: 11.5, color: '#64748b' }}>
            {school?.address || '42 Knowledge Park, Sarjapur Road, Bengaluru'} · Ph: {school?.phone || '+91 80 2987 6543'} · Email: admissions@hinok.school
          </p>
        </div>

        {/* Slip Title */}
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <span style={{
            display: 'inline-block',
            padding: '4px 16px',
            background: '#f1f5f9',
            border: '1px solid #cbd5e1',
            borderRadius: 4,
            fontSize: 12.5,
            fontWeight: 900,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#0f172a',
          }}>
            Official Admission Confirmation & Parent Welcome Slip
          </span>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 10, padding: '0 4px' }}>
            <span>Academic Session: <b>2026-27</b></span>
            <span>Date of Admission: <b>{student.admission_date ? student.admission_date.slice(0, 10) : '2026-08-21'}</b></span>
          </div>
        </div>

        {/* Grid 1: Student Particulars */}
        <div style={{
          border: '1px solid #cbd5e1',
          borderRadius: 6,
          overflow: 'hidden',
          marginBottom: 16,
          fontSize: 12,
        }}>
          <div style={{ background: '#f8fafc', padding: '6px 12px', fontWeight: 800, borderBottom: '1px solid #cbd5e1', color: '#1e293b' }}>
            1. CANDIDATE ENROLLMENT RECORD
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: 12, gap: '10px 14px' }}>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>STUDENT NAME</span>
              <b style={{ fontSize: 13.5, color: '#0f172a' }}>{student.name}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>ADMISSION NUMBER</span>
              <b style={{ fontSize: 13.5, color: '#1e3a8a', fontFamily: 'monospace' }}>{student.admission_no}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>ALLOTTED CLASS & SECTION</span>
              <b style={{ fontSize: 13.5, color: '#0f172a' }}>Grade {student.class_name} - {student.section_name}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>CLASS ROLL NO</span>
              <b style={{ fontSize: 13.5, color: '#0f172a' }}>{student.roll_no || 'Pending Allocation'}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>DATE OF BIRTH</span>
              <span>{student.dob ? student.dob.slice(0, 10) : 'N/A'}</span>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>GENDER & BLOOD GROUP</span>
              <span style={{ textTransform: 'capitalize' }}>{student.gender} · {student.blood_group || 'O+'}</span>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>STUDENT PHONE</span>
              <span>{student.phone || 'N/A'}</span>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>CLASS TEACHER</span>
              <span>{student.class_teacher_name || 'Faculty Assigned'}</span>
            </div>
          </div>
        </div>

        {/* Grid 2: Family Particulars */}
        <div style={{
          border: '1px solid #cbd5e1',
          borderRadius: 6,
          overflow: 'hidden',
          marginBottom: 16,
          fontSize: 12,
        }}>
          <div style={{ background: '#f8fafc', padding: '6px 12px', fontWeight: 800, borderBottom: '1px solid #cbd5e1', color: '#1e293b' }}>
            2. PARENT & FAMILY PARTICULARS
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', padding: 12, gap: '10px 14px' }}>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>FATHER'S NAME</span>
              <b>{student.father_name || guardians[0]?.name || 'N/A'}</b>
              <div style={{ fontSize: 11, color: '#475569' }}>{student.father_phone || 'Ph: N/A'}</div>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>MOTHER'S NAME</span>
              <b>{student.mother_name || 'N/A'}</b>
              <div style={{ fontSize: 11, color: '#475569' }}>{student.mother_phone || 'Ph: N/A'}</div>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10, fontWeight: 700 }}>RESIDENTIAL ADDRESS</span>
              <span>{student.address || 'Campus Ward'}, {student.city || 'Bengaluru'}</span>
            </div>
          </div>
        </div>

        {/* Grid 3: Previous School & Documents Verified */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 12,
          marginBottom: 16,
        }}>
          {/* Previous School Record */}
          <div style={{ border: '1px solid #cbd5e1', borderRadius: 6, overflow: 'hidden', fontSize: 11.5 }}>
            <div style={{ background: '#f8fafc', padding: '6px 12px', fontWeight: 800, borderBottom: '1px solid #cbd5e1', color: '#1e293b' }}>
              3. PREVIOUS ACADEMIC DETAILS
            </div>
            <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div>Previous School: <b>{student.previous_school || 'Direct Entry / Kindergarten'}</b></div>
              <div>Last Grade Completed: <b>{student.previous_class || 'None'}</b></div>
              <div>Transfer Certificate No: <b style={{ fontFamily: 'monospace' }}>{student.tc_number || 'N/A (Exempted)'}</b></div>
            </div>
          </div>

          {/* Documents Verified */}
          <div style={{ border: '1px solid #cbd5e1', borderRadius: 6, overflow: 'hidden', fontSize: 11.5 }}>
            <div style={{ background: '#f8fafc', padding: '6px 12px', fontWeight: 800, borderBottom: '1px solid #cbd5e1', color: '#1e293b' }}>
              4. STATUTORY VERIFIED DOCUMENTS
            </div>
            <div style={{ padding: '8px 12px', display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {parsedDocs.length > 0 ? (
                parsedDocs.map((doc, idx) => (
                  <span key={idx} style={{ padding: '2px 6px', background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', borderRadius: 3, fontSize: 10, fontWeight: 700 }}>
                    ✓ {doc.replace(/_/g, ' ').toUpperCase()}
                  </span>
                ))
              ) : (
                <span style={{ color: '#64748b' }}>Birth Certificate, Photographs submitted</span>
              )}
            </div>
          </div>
        </div>

        {/* Perforated Coupon: Portal Login Credentials */}
        <div style={{
          border: '2px dashed #94a3b8',
          borderRadius: 6,
          padding: '14px 18px',
          background: '#f8fafc',
          marginBottom: 24,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <b style={{ fontSize: 12, color: '#1e3a8a', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              ✂ Parent & Student Digital Portal Access Credentials
            </b>
            <span style={{ fontSize: 10, color: '#64748b' }}>Keep this slip confidential</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, fontSize: 11.5 }}>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10 }}>STUDENT LOGIN USERNAME</span>
              <b style={{ color: '#0f172a' }}>{credentials.student_email}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10 }}>PARENT LOGIN USERNAME</span>
              <b style={{ color: '#0f172a' }}>{credentials.parent_email}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', display: 'block', fontSize: 10 }}>DEFAULT ACCESS PASSWORD</span>
              <b style={{ color: '#dc2626', fontFamily: 'monospace' }}>hinok123</b>
            </div>
          </div>
        </div>

        {/* Institutional Signatures */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 28, marginTop: 12 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 140, borderBottom: '1px solid #0f172a', marginBottom: 4 }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Admissions Registrar</span>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 140, borderBottom: '1px solid #0f172a', marginBottom: 4 }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Parent / Guardian Signature</span>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 160, borderBottom: '1px solid #0f172a', marginBottom: 4 }}>
              <span style={{ fontStyle: 'italic', fontFamily: 'cursive', fontSize: 14, color: '#1e3a8a' }}>Meera Nambiar</span>
            </div>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#0f172a' }}>Principal & Head of School</span>
            <div style={{ fontSize: 9.5, color: '#64748b' }}>Institutional Seal / CBSE Affiliated</div>
          </div>
        </div>
      </div>
    </div>
  );
}


export function PrintAdmitCard() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const studentId = searchParams.get('student_id');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || !studentId) {
      setLoading(false);
      return;
    }
    api(`/exams/${id}/admit-card?student_id=${studentId}`)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, studentId]);

  if (loading) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--muted)' }}>Loading Hall Ticket / Admit Card…</div>;
  }

  if (!data || !data.student) {
    return (
      <div style={{ padding: 60, textAlign: 'center' }}>
        <h3>Admit Card not found</h3>
        <p style={{ color: 'var(--muted)', marginTop: 4 }}>Verify that an exam and student are selected.</p>
        <Link to="/exams" className="btn small" style={{ marginTop: 12 }}>Back to Examinations</Link>
      </div>
    );
  }

  const { exam, school, student, papers, rules } = data;

  return (
    <div style={{ maxWidth: 840, margin: '0 auto', paddingBottom: 60 }}>
      {/* Print Controls */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0', padding: '12px 18px', background: '#f8fafc', borderRadius: 8, border: '1px solid var(--border)' }}>
        <Link to="/exams" className="btn ghost small" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={14} /> Back to Exams
        </Link>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn primary small" onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Printer size={15} /> Print Admit Card
          </button>
        </div>
      </div>

      {/* Official Hall Ticket Document */}
      <div
        className="print-card"
        style={{
          background: '#fff',
          border: '2px solid #0f172a',
          borderRadius: 4,
          padding: '28px 34px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
          fontFamily: 'serif',
          color: '#0f172a',
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#475569' }}>
            {school.affiliation || 'CBSE Affiliated Institution'}
          </div>
          <h1 style={{ margin: '4px 0', fontSize: 24, fontWeight: 900, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
            {school.name}
          </h1>
          <div style={{ fontSize: 12, color: '#475569' }}>
            {school.address}, {school.city} · Tel: {school.phone || '+91 80 4123 4567'}
          </div>
          <div
            style={{
              display: 'inline-block',
              marginTop: 10,
              padding: '4px 18px',
              background: '#0f172a',
              color: '#fff',
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              borderRadius: 3,
            }}
          >
            EXAMINATION HALL TICKET / ADMIT CARD
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 6, color: '#1e293b' }}>
            {exam.name} · Session {exam.academic_year}
          </div>
        </div>

        {/* Student Profile Block */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, margin: '20px 0', padding: '14px', background: '#f8fafc', border: '1px solid #cbd5e1' }}>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px 18px', fontSize: 13, fontFamily: 'sans-serif' }}>
            <div>
              <span style={{ color: '#64748b', fontSize: 11.5, display: 'block' }}>CANDIDATE NAME</span>
              <b style={{ fontSize: 15, textTransform: 'uppercase' }}>{student.name}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: 11.5, display: 'block' }}>EXAMINATION ROLL NO</span>
              <b style={{ fontSize: 16, color: '#0f172a' }}>{student.roll_no}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: 11.5, display: 'block' }}>ADMISSION NUMBER</span>
              <b>{student.admission_no}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: 11.5, display: 'block' }}>CLASS & SECTION</span>
              <b>Grade {student.class_name} - Section {student.section_name || 'A'}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: 11.5, display: 'block' }}>DATE OF BIRTH / GENDER</span>
              <b>{student.dob || '—'} · {student.gender ? student.gender.toUpperCase() : '—'}</b>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: 11.5, display: 'block' }}>FATHER\'S / GUARDIAN\'S NAME</span>
              <b>{student.father_name || '—'}</b>
            </div>
          </div>

          {/* Photo Frame */}
          <div style={{ width: 110, height: 130, border: '1.5px dashed #64748b', borderRadius: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#fff', fontSize: 10, color: '#64748b', textAlign: 'center', padding: 4 }}>
            <div style={{ fontWeight: 600 }}>AFFIX PASSPORT PHOTO</div>
            <div style={{ fontSize: 9, marginTop: 4, opacity: 0.7 }}>(Attested by Principal)</div>
          </div>
        </div>

        {/* Papers Schedule Table */}
        <div style={{ margin: '20px 0' }}>
          <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
            Scheduled Examination Timetable:
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, fontFamily: 'sans-serif' }}>
            <thead>
              <tr style={{ background: '#0f172a', color: '#fff' }}>
                <th style={{ padding: '8px 10px', textAlign: 'left', border: '1px solid #0f172a' }}>#</th>
                <th style={{ padding: '8px 10px', textAlign: 'left', border: '1px solid #0f172a' }}>Date</th>
                <th style={{ padding: '8px 10px', textAlign: 'left', border: '1px solid #0f172a' }}>Subject Code & Title</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #0f172a' }}>Timing</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #0f172a' }}>Max Marks</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #0f172a', width: 110 }}>Invigilator Sign</th>
              </tr>
            </thead>
            <tbody>
              {papers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 14, textAlign: 'center', color: '#64748b', border: '1px solid #cbd5e1' }}>
                    Exam paper schedule being finalized by academic council.
                  </td>
                </tr>
              ) : (
                papers.map((p, idx) => (
                  <tr key={p.id}>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}>{idx + 1}</td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', fontWeight: 600 }}>{p.exam_date}</td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>
                      <b>{p.subject_name}</b> {p.subject_code ? `(${p.subject_code})` : ''}
                    </td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}>
                      {p.start_time?.slice(0, 5)} - {p.end_time?.slice(0, 5)}
                    </td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}>{p.max_marks || 80}</td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Rules & Instructions */}
        <div style={{ margin: '20px 0', padding: '12px 14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 4, fontSize: 11, fontFamily: 'sans-serif', lineHeight: 1.5 }}>
          <b style={{ textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: 4, color: '#0f172a' }}>
            Instructions for Candidates:
          </b>
          <ol style={{ margin: 0, paddingLeft: 18 }}>
            {rules.map((r, i) => (
              <li key={i} style={{ marginBottom: 2 }}>{r}</li>
            ))}
          </ol>
        </div>

        {/* Signatures */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 40, paddingTop: 10, fontFamily: 'sans-serif' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #0f172a', width: 140, marginBottom: 4 }}></div>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Candidate Signature</span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #0f172a', width: 140, marginBottom: 4 }}></div>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Class Teacher</span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #0f172a', width: 160, marginBottom: 4 }}></div>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Controller of Examinations</span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #0f172a', width: 140, marginBottom: 4 }}></div>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Principal & Seal</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PrintReportCard() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const studentId = searchParams.get('student_id');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || !studentId) {
      setLoading(false);
      return;
    }
    api(`/exams/${id}/report-card?student_id=${studentId}`)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, studentId]);

  if (loading) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--muted)' }}>Generating Consolidated Report Card…</div>;
  }

  if (!data || !data.student) {
    return (
      <div style={{ padding: 60, textAlign: 'center' }}>
        <h3>Report card not found</h3>
        <p style={{ color: 'var(--muted)', marginTop: 4 }}>Select an examination and candidate.</p>
        <Link to="/exams" className="btn small" style={{ marginTop: 12 }}>Back to Examinations</Link>
      </div>
    );
  }

  const { exam, school, student, scholastic, summary, attendance, co_scholastic, grading_scale } = data;

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', paddingBottom: 60 }}>
      {/* Controls */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0', padding: '12px 18px', background: '#f8fafc', borderRadius: 8, border: '1px solid var(--border)' }}>
        <Link to="/exams" className="btn ghost small" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={14} /> Back to Exams
        </Link>
        <button className="btn primary small" onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Printer size={15} /> Print Report Card
        </button>
      </div>

      {/* Official Report Card */}
      <div
        className="print-card"
        style={{
          background: '#fff',
          border: '3px double #0f172a',
          padding: '28px 36px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
          fontFamily: 'serif',
          color: '#0f172a',
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#475569' }}>
            {school.affiliation || 'CBSE Affiliated Institution'}
          </div>
          <h1 style={{ margin: '4px 0', fontSize: 24, fontWeight: 900, textTransform: 'uppercase' }}>
            {school.name}
          </h1>
          <div style={{ fontSize: 12, color: '#475569' }}>
            {school.address}, {school.city}
          </div>
          <div
            style={{
              display: 'inline-block',
              marginTop: 10,
              padding: '4px 18px',
              background: '#0f172a',
              color: '#fff',
              fontSize: 12.5,
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              borderRadius: 3,
            }}
          >
            STUDENT ACADEMIC & PROGRESS REPORT
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
            {exam.name} · Academic Session {exam.academic_year}
          </div>
        </div>

        {/* Student Demographics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, margin: '18px 0', padding: '12px 16px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: 12.5, fontFamily: 'sans-serif' }}>
          <div><span style={{ color: '#64748b', fontSize: 11, display: 'block' }}>STUDENT NAME</span><b>{student.name}</b></div>
          <div><span style={{ color: '#64748b', fontSize: 11, display: 'block' }}>ADMISSION NUMBER</span><b>{student.admission_no}</b></div>
          <div><span style={{ color: '#64748b', fontSize: 11, display: 'block' }}>ROLL NO</span><b>{student.roll_no}</b></div>
          <div><span style={{ color: '#64748b', fontSize: 11, display: 'block' }}>CLASS & SECTION</span><b>Grade {student.class_name} ({student.section_name || 'A'})</b></div>
          <div><span style={{ color: '#64748b', fontSize: 11, display: 'block' }}>FATHER\'S NAME</span><b>{student.father_name || '—'}</b></div>
          <div><span style={{ color: '#64748b', fontSize: 11, display: 'block' }}>TERM ATTENDANCE</span><b>{attendance.percentage}% ({attendance.present_days}/{attendance.total_days} Days)</b></div>
        </div>

        {/* Scholastic Table */}
        <div style={{ margin: '18px 0' }}>
          <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', marginBottom: 6 }}>
            Part 1: Scholastic Performance (Academic Areas)
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, fontFamily: 'sans-serif' }}>
            <thead>
              <tr style={{ background: '#0f172a', color: '#fff' }}>
                <th style={{ padding: '8px 10px', textAlign: 'left', border: '1px solid #0f172a' }}>#</th>
                <th style={{ padding: '8px 10px', textAlign: 'left', border: '1px solid #0f172a' }}>Subject Title</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #0f172a' }}>Max Marks</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #0f172a' }}>Marks Obtained</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #0f172a' }}>%</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #0f172a' }}>Grade</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #0f172a' }}>Grade Point</th>
              </tr>
            </thead>
            <tbody>
              {scholastic.map((s, idx) => (
                <tr key={s.subject_id}>
                  <td style={{ padding: '7px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}>{idx + 1}</td>
                  <td style={{ padding: '7px 10px', border: '1px solid #cbd5e1', fontWeight: 600 }}>
                    {s.subject_name} {s.subject_code ? `(${s.subject_code})` : ''}
                  </td>
                  <td style={{ padding: '7px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}>{s.max_marks}</td>
                  <td style={{ padding: '7px 10px', border: '1px solid #cbd5e1', textAlign: 'center', fontWeight: 700 }}>{s.marks_obtained}</td>
                  <td style={{ padding: '7px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}>{s.percentage}%</td>
                  <td style={{ padding: '7px 10px', border: '1px solid #cbd5e1', textAlign: 'center', fontWeight: 800 }}>{s.grade}</td>
                  <td style={{ padding: '7px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}>{s.grade_point?.toFixed(1)}</td>
                </tr>
              ))}
              <tr style={{ background: '#f8fafc', fontWeight: 800 }}>
                <td colSpan={2} style={{ padding: '8px 10px', border: '1px solid #0f172a', textAlign: 'right' }}>GRAND TOTAL & OVERALL:</td>
                <td style={{ padding: '8px 10px', border: '1px solid #0f172a', textAlign: 'center' }}>{summary.total_max}</td>
                <td style={{ padding: '8px 10px', border: '1px solid #0f172a', textAlign: 'center', color: '#0f172a' }}>{summary.total_obtained}</td>
                <td style={{ padding: '8px 10px', border: '1px solid #0f172a', textAlign: 'center' }}>{summary.percentage}%</td>
                <td style={{ padding: '8px 10px', border: '1px solid #0f172a', textAlign: 'center', fontSize: 14 }}>{summary.grade}</td>
                <td style={{ padding: '8px 10px', border: '1px solid #0f172a', textAlign: 'center' }}>{summary.cgpa?.toFixed(1)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Co-Scholastic & Scale in two columns */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, margin: '16px 0', fontFamily: 'sans-serif' }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', marginBottom: 4 }}>
              Part 2: Co-Scholastic Activities
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5 }}>
              <tbody>
                {co_scholastic.map((c, i) => (
                  <tr key={i}>
                    <td style={{ padding: '5px 8px', border: '1px solid #cbd5e1' }}>{c.area}</td>
                    <td style={{ padding: '5px 8px', border: '1px solid #cbd5e1', textAlign: 'center', fontWeight: 700, width: 60 }}>{c.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', marginBottom: 4 }}>
              CBSE 9-Point Grading Scale
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, fontSize: 10, textAlign: 'center' }}>
              {grading_scale.map((g, i) => (
                <div key={i} style={{ border: '1px solid #cbd5e1', padding: '3px 4px', background: '#f8fafc' }}>
                  <b style={{ display: 'block' }}>{g.grade}</b>
                  <span>{g.marks_range}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Result & Remarks */}
        <div style={{ margin: '18px 0', padding: '10px 14px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 4, fontFamily: 'sans-serif' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: 11, color: '#64748b' }}>RESULT STATUS:</span>
              <div style={{ fontSize: 14, fontWeight: 900, color: summary.percentage >= 33 ? '#15803d' : '#b91c1c' }}>
                {summary.result}
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b' }}>CLASS TEACHER REMARKS:</span>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                {summary.percentage >= 80 ? 'Outstanding academic commitment and conduct.' : summary.percentage >= 60 ? 'Consistent performance, keep up the effort.' : 'Needs focused attention in theoretical subjects.'}
              </div>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 40, paddingTop: 10, fontFamily: 'sans-serif' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #0f172a', width: 140, marginBottom: 4 }}></div>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Class Teacher</span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #0f172a', width: 140, marginBottom: 4 }}></div>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Parent / Guardian</span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #0f172a', width: 160, marginBottom: 4 }}></div>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Principal & Seal</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AddStaff() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set] = useForm({
    name: '', email: '', employee_id: '', department: '', designation: '', role: 'teacher', salary: '',
  });

  async function create(e) {
    e.preventDefault();
    try {
      await api('/staff', { method: 'POST', body: form });
      toast.success(`Staff member ${form.name} added`);
      navigate('/staff');
    } catch (err) {
      toast.error(err.message || 'Failed to add staff');
    }
  }

  return (
    <PageForm title="Add staff member" backTo="/staff" backLabel="Back to staff">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Full name"><input value={form.name} onChange={set('name')} required /></Field>
        <Field label="Institutional email"><input type="email" value={form.email} onChange={set('email')} required /></Field>
        <Field label="Staff ID number"><input value={form.employee_id} onChange={set('employee_id')} required /></Field>
        <Field label="Academic department"><input value={form.department} onChange={set('department')} /></Field>
        <Field label="Job designation"><input value={form.designation} onChange={set('designation')} /></Field>
        <Field label="Monthly base salary"><input value={form.salary} onChange={set('salary')} /></Field>
        <Field label="System access role">
          <select value={form.role} onChange={set('role')}>
            <option value="teacher">Teacher / Faculty</option>
            <option value="accountant">Accountant / Bursar</option>
            <option value="librarian">Librarian</option>
            <option value="transport">Transport Manager</option>
            <option value="admin">Principal / Administrator</option>
          </select>
        </Field>
        <button type="submit" className="btn primary" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save staff record</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function NewEnquiry() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set] = useForm({
    child_name: '', applying_class: 'I', parent_name: '', phone: '', email: '', source: 'Website',
  });

  async function create(e) {
    e.preventDefault();
    try {
      await api('/admissions', { method: 'POST', body: form });
      toast.success(`Admission lead registered for ${form.child_name}`);
      navigate('/admissions');
    } catch (err) {
      toast.error(err.message || 'Failed to register enquiry');
    }
  }

  return (
    <PageForm title="New admission enquiry" backTo="/admissions" backLabel="Back to admissions">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Child name"><input value={form.child_name} onChange={set('child_name')} required /></Field>
        <Field label="Applying grade class"><input value={form.applying_class} onChange={set('applying_class')} required /></Field>
        <Field label="Parent / Guardian"><input value={form.parent_name} onChange={set('parent_name')} required /></Field>
        <Field label="Contact phone"><input value={form.phone} onChange={set('phone')} required /></Field>
        <Field label="Parent email"><input type="email" value={form.email} onChange={set('email')} /></Field>
        <Field label="Lead channel source"><input value={form.source} onChange={set('source')} /></Field>
        <button type="submit" className="btn primary" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save admission enquiry</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function NewAssignment() {
  const navigate = useNavigate();
  const toast = useToast();
  const [meta, setMeta] = useState({ classes: [] });
  const [subjects, setSubjects] = useState([]);
  const [form, set] = useForm({ title: '', description: '', due_date: '', class_id: '', subject_id: '' });

  useEffect(() => {
    api('/academics/classes').then(setMeta);
    api('/academics/subjects').then((s) => setSubjects(s.subjects));
  }, []);

  async function create(e) {
    e.preventDefault();
    try {
      await api('/homework', { method: 'POST', body: form });
      toast.success(`Assigned homework: ${form.title}`);
      navigate('/homework');
    } catch (err) {
      toast.error(err.message || 'Failed to assign homework');
    }
  }

  return (
    <PageForm title="New homework assignment" backTo="/homework" backLabel="Back to homework">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Assignment title"><input value={form.title} onChange={set('title')} required /></Field>
        <Field label="Due date"><input type="date" value={form.due_date} onChange={set('due_date')} required /></Field>
        <Field label="Target class">
          <select value={form.class_id} onChange={set('class_id')} required>
            <option value="">Select class</option>
            {meta.classes.map((c) => <option key={c.id} value={c.id}>Grade {c.name}</option>)}
          </select>
        </Field>
        <Field label="Subject course">
          <select value={form.subject_id} onChange={set('subject_id')} required>
            <option value="">Select subject</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Instructions & details">
          <textarea value={form.description} onChange={set('description')} />
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Publish assignment</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function AddBook() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set] = useForm({ title: '', author: '', category: 'Fiction', copies: 3, shelf: '' });

  async function create(e) {
    e.preventDefault();
    try {
      await api('/library/books', { method: 'POST', body: form });
      toast.success(`Catalogued book: ${form.title}`);
      navigate('/library');
    } catch (err) {
      toast.error(err.message || 'Failed to add book');
    }
  }

  return (
    <PageForm title="Add library book" backTo="/library" backLabel="Back to library">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Book title"><input value={form.title} onChange={set('title')} required /></Field>
        <Field label="Author name"><input value={form.author} onChange={set('author')} required /></Field>
        <Field label="Category genre"><input value={form.category} onChange={set('category')} /></Field>
        <Field label="Shelf location code"><input value={form.shelf} onChange={set('shelf')} /></Field>
        <Field label="Total copy count"><input type="number" value={form.copies} onChange={set('copies')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save catalogue title</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function IssueBook() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [book, setBook] = useState(null);
  const [students, setStudents] = useState([]);
  const [form, set] = useForm({ student_id: '', due_date: '2026-09-10' });

  useEffect(() => {
    api('/library/books').then((rows) => setBook(rows.find((b) => String(b.id) === String(bookId))));
    api('/students').then(setStudents);
  }, [bookId]);

  async function create(e) {
    e.preventDefault();
    try {
      await api('/library/issue', { method: 'POST', body: { book_id: bookId, student_id: form.student_id, due_date: form.due_date } });
      toast.success(`Book issued successfully`);
      navigate('/library');
    } catch (err) {
      toast.error(err.message || 'Failed to issue book');
    }
  }

  return (
    <PageForm title="Issue library book" backTo="/library" backLabel="Back to library">
      <p style={{ color: 'var(--muted)', marginTop: 0 }}>{book ? `${book.title} · ${book.available} available on shelf` : 'Loading…'}</p>
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Borrowing student">
          <select value={form.student_id} onChange={set('student_id')} required>
            <option value="">Select student...</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.admission_no})</option>)}
          </select>
        </Field>
        <Field label="Return due date"><input type="date" value={form.due_date} onChange={set('due_date')} required /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <BookOpen size={15} />
          <span>Complete issue</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function CollectFee() {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [invoice, setInvoice] = useState(null);
  const [form, set] = useForm({ txn_ref: '', method: 'upi' });

  useEffect(() => {
    api('/fees/invoices').then((rows) => setInvoice(rows.find((r) => String(r.id) === String(invoiceId))));
  }, [invoiceId]);

  async function pay(e) {
    e.preventDefault();
    try {
      await api('/fees/pay', {
        method: 'POST',
        body: { invoice_id: invoiceId, amount: invoice.amount, method: form.method, txn_ref: form.txn_ref },
      });
      toast.success(`Payment recorded for ${invoice?.name}`);
      navigate('/fees');
    } catch (err) {
      toast.error(err.message || 'Failed to record payment');
    }
  }

  return (
    <PageForm title="Record fee collection" backTo="/fees" backLabel="Back to fees">
      {invoice ? (
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          {invoice.name} · {invoice.head} · {money(invoice.amount)} due {invoice.due_date}
        </p>
      ) : <p>Loading invoice…</p>}
      <ValidatedForm className="grid form" onSubmit={pay}>
        <Field label="Payment channel method">
          <select value={form.method} onChange={set('method')}>
            <option value="upi">UPI / QR Code</option>
            <option value="cash">Cash Counter</option>
            <option value="card">Credit / Debit Card</option>
            <option value="bank">Bank Transfer / NEFT</option>
            <option value="online">NetBanking Gateway</option>
          </select>
        </Field>
        <Field label="Transaction receipt / UTR reference"><input value={form.txn_ref} onChange={set('txn_ref')} /></Field>
        <button className="btn" disabled={!invoice} style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <CreditCard size={15} />
          <span>Record fee payment</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function PublishNotice() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set] = useForm({ title: '', body: '', audience: 'all' });

  async function create(e) {
    e.preventDefault();
    try {
      await api('/comms/notices', { method: 'POST', body: form });
      toast.success(`Notice broadcasted: ${form.title}`);
      navigate('/notices');
    } catch (err) {
      toast.error(err.message || 'Failed to publish notice');
    }
  }

  return (
    <PageForm title="Publish institutional notice" backTo="/notices" backLabel="Back to notices">
      <ValidatedForm className="grid" onSubmit={create}>
        <Field label="Notice header title"><input value={form.title} onChange={set('title')} required /></Field>
        <Field label="Target audience scope">
          <select value={form.audience} onChange={set('audience')}>
            <option value="all">Whole Campus Community</option>
            <option value="staff">Staff & Faculty Only</option>
            <option value="students">Students Only</option>
            <option value="parents">Parents & Guardians Only</option>
          </select>
        </Field>
        <Field label="Notice circular text">
          <textarea value={form.body} onChange={set('body')} required />
        </Field>
        <button className="btn" style={{ marginTop: 8 }}>
          <Bell size={15} />
          <span>Publish circular</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function LogIncident() {
  const navigate = useNavigate();
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [form, set] = useForm({ student_id: '', type: 'Misconduct', description: '', action: 'Parent call', occurred_at: '' });

  useEffect(() => { api('/students').then(setStudents); }, []);

  async function create(e) {
    e.preventDefault();
    try {
      await api('/campus/incidents', { method: 'POST', body: form });
      toast.success('Disciplinary incident logged');
      navigate('/discipline');
    } catch (err) {
      toast.error(err.message || 'Failed to log incident');
    }
  }

  return (
    <PageForm title="Log disciplinary incident" backTo="/discipline" backLabel="Back to discipline">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Involved student">
          <select value={form.student_id} onChange={set('student_id')} required>
            <option value="">Select student...</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.admission_no})</option>)}
          </select>
        </Field>
        <Field label="Incident category type">
          <input value={form.type} onChange={set('type')} placeholder="e.g. Late coming, uniform, conduct" required />
        </Field>
        <Field label="Incident occurrence date"><input type="date" value={form.occurred_at} onChange={set('occurred_at')} required /></Field>
        <Field label="Remedial action taken"><input value={form.action} onChange={set('action')} placeholder="e.g. Warning, counselling" /></Field>
        <Field label="Factual incident narrative">
          <textarea value={form.description} onChange={set('description')} />
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <ShieldAlert size={15} />
          <span>Save incident record</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function ApplyLeave() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set] = useForm({ from_date: '', to_date: '', reason: '' });

  async function create(e) {
    e.preventDefault();
    try {
      await api('/campus/leaves', { method: 'POST', body: form });
      toast.success('Leave application submitted for approval');
      navigate('/leaves');
    } catch (err) {
      toast.error(err.message || 'Failed to apply leave');
    }
  }

  return (
    <PageForm title="Apply for excused leave" backTo="/leaves" backLabel="Back to leaves">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Leave starting date"><input type="date" value={form.from_date} onChange={set('from_date')} required /></Field>
        <Field label="Leave ending date"><input type="date" value={form.to_date} onChange={set('to_date')} required /></Field>
        <Field label="Reason & medical explanation">
          <textarea value={form.reason} onChange={set('reason')} required />
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Calendar size={15} />
          <span>Submit leave application</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function IssueCertificate() {
  const navigate = useNavigate();
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [form, set] = useForm({ student_id: '', type: 'Bonafide', remarks: '' });

  useEffect(() => { api('/students').then(setStudents); }, []);

  async function create(e) {
    e.preventDefault();
    try {
      await api('/campus/certificates', { method: 'POST', body: form });
      toast.success(`Issued ${form.type} certificate`);
      navigate('/certificates');
    } catch (err) {
      toast.error(err.message || 'Failed to issue certificate');
    }
  }

  return (
    <PageForm title="Issue formal certificate" backTo="/certificates" backLabel="Back to certificates">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Candidate student">
          <select value={form.student_id} onChange={set('student_id')} required>
            <option value="">Select student...</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.admission_no})</option>)}
          </select>
        </Field>
        <Field label="Certificate classification type">
          <select value={form.type} onChange={set('type')}>
            <option value="Bonafide">Bonafide Certificate</option>
            <option value="Transfer Certificate">Transfer Certificate (TC)</option>
            <option value="Character">Character Certificate</option>
            <option value="Study">Study & Conduct Certificate</option>
          </select>
        </Field>
        <Field label="Official remarks & notes"><input value={form.remarks} onChange={set('remarks')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Award size={15} />
          <span>Generate certificate</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function PrintCertificate() {
  const { id } = useParams();
  const [row, setRow] = useState(null);
  const [school, setSchool] = useState(null);

  useEffect(() => {
    api('/campus/certificates').then((rows) => setRow(rows.find((r) => String(r.id) === String(id))));
    api('/settings').then(setSchool).catch(console.error);
  }, [id]);

  if (!row) return <p style={{ padding: 40, color: 'var(--muted)' }}>Loading certificate…</p>;

  const schoolName = school?.name || 'Hinok International Academy';
  const affiliation = school?.affiliation || 'Affiliated to CBSE, New Delhi · Affiliation No. 1930482';
  const principal = school?.principal || 'Dr. K. S. Sharma, M.A., Ph.D.';
  const isTC = row.type?.toLowerCase().includes('transfer');

  return (
    <div>
      <div className="page-head no-print">
        <div>
          <Link className="back-link" to="/certificates">
            <ArrowLeft size={14} />
            <span>Back to certificates</span>
          </Link>
          <h1>Official Student Certificate</h1>
        </div>
        <button className="btn" onClick={() => window.print()}>
          <Printer size={15} />
          <span>Print / Save PDF</span>
        </button>
      </div>

      <div
        className="card certificate-sheet"
        style={{
          maxWidth: 820,
          margin: '0 auto 40px',
          padding: '48px 56px',
          border: '3px double var(--primary-border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-xl)',
          background: 'var(--bg-card)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative corner borders */}
        <div style={{ position: 'absolute', top: 12, left: 12, width: 24, height: 24, borderTop: '2px solid var(--primary)', borderLeft: '2px solid var(--primary)' }} />
        <div style={{ position: 'absolute', top: 12, right: 12, width: 24, height: 24, borderTop: '2px solid var(--primary)', borderRight: '2px solid var(--primary)' }} />
        <div style={{ position: 'absolute', bottom: 12, left: 12, width: 24, height: 24, borderBottom: '2px solid var(--primary)', borderLeft: '2px solid var(--primary)' }} />
        <div style={{ position: 'absolute', bottom: 12, right: 12, width: 24, height: 24, borderBottom: '2px solid var(--primary)', borderRight: '2px solid var(--primary)' }} />

        {/* Institution Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div className="brand-mark" style={{ width: 52, height: 52, fontSize: 24, margin: '0 auto 12px' }}>ヒ</div>
          <h2 style={{ fontSize: 26, fontWeight: 900, color: 'var(--ink)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {schoolName}
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 13, margin: '4px 0 0' }}>{affiliation}</p>
          <p style={{ color: 'var(--muted)', fontSize: 12, margin: '2px 0 0' }}>{school?.address || 'Campus Road, Bangalore'} · Phone: {school?.phone || '+91 80 2845 0000'}</p>
        </div>

        {/* Certificate Title */}
        <div style={{ borderTop: '2px solid var(--line)', borderBottom: '2px solid var(--line)', padding: '10px 0', margin: '20px 0', textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--primary)', margin: 0, fontWeight: 900 }}>
            {row.type}
          </h1>
          <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>Certificate Serial No: TC-{row.serial_no}</span>
        </div>

        {/* Certificate Body Text */}
        {isTC ? (
          <div style={{ margin: '24px 0', fontSize: 14.5, lineHeight: 2, color: 'var(--ink)' }}>
            <p>1. Name of Pupil: <b>{row.name}</b></p>
            <p>2. Admission / Registration No: <b>{row.admission_no || `HIS-${row.serial_no}`}</b></p>
            <p>3. Nationality: <b>Indian</b> · Category: <b>General / Non-Exempt</b></p>
            <p>4. Date of first admission in School: <b>{row.issued_on || '2024-06-01'}</b></p>
            <p>5. Class in which the pupil last studied: <b>Grade IX (Secondary Section)</b></p>
            <p>6. School / Board Annual Examination last taken: <b>Passed Term Assessment</b></p>
            <p>7. Whether qualified for promotion to higher class: <b>Yes, Promoted</b></p>
            <p>8. Month up to which school dues have been paid: <b>Cleared (No Dues)</b></p>
            <p>9. Reason for leaving the school: <b>{row.remarks || 'Parent Relocation / Higher Secondary Admission'}</b></p>
            <p>10. General Conduct & Character: <b>Exemplary & Good</b></p>
          </div>
        ) : (
          <div style={{ margin: '30px 0', fontSize: 15.5, lineHeight: 2, color: 'var(--ink)', textAlign: 'justify' }}>
            <p>
              This is to certify that <b>{row.name}</b>, bearing Admission Number <b>{row.admission_no || `HIS-${row.serial_no}`}</b>,
              is a bona fide student of <b>{schoolName}</b>. To the best of our knowledge and official institutional records,
              the student bears a commendable moral character and has actively maintained good academic conduct.
            </p>
            {row.remarks && (
              <p style={{ marginTop: 14, fontStyle: 'italic', color: 'var(--ink-secondary)' }}>
                Special Endorsement: {row.remarks}
              </p>
            )}
          </div>
        )}

        {/* Verification Footnote & QR */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid var(--line)', paddingTop: 24, marginTop: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 68, height: 68, background: 'var(--bg-subtle)', border: '1px solid var(--line)', borderRadius: 6, display: 'grid', placeItems: 'center' }}>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=64x64&data=${encodeURIComponent(`https://verify.hinok.school/cert/${row.serial_no}`)}`}
                alt="Verification QR"
                style={{ width: 60, height: 60 }}
              />
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)', textAlign: 'left' }}>
              <p style={{ margin: 0, fontWeight: 700, color: 'var(--ink)' }}>Digitally Verified Document</p>
              <p style={{ margin: '2px 0' }}>Scan QR to authenticate on school registry.</p>
              <p style={{ margin: 0 }}>Date of Issue: <b>{row.issued_on}</b></p>
            </div>
          </div>

          <div style={{ textAlign: 'center', width: 200 }}>
            <div style={{ height: 40 }} />
            <div style={{ borderTop: '1.5px solid var(--ink)', paddingTop: 6, fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
              {principal}
            </div>
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>Principal & Head of School</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MarkAttendance() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [date, setDate] = useState(params.get('date') || '2026-08-21');
  const [meta, setMeta] = useState({ classes: [], sections: [] });
  const [classId, setClassId] = useState(params.get('class_id') || '');
  const [sectionId, setSectionId] = useState(params.get('section_id') || '');
  const [sheet, setSheet] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api('/academics/classes').then((m) => {
      setMeta(m);
      if (!classId) {
        const ix = m.classes.find((c) => c.name === 'IX');
        if (ix) setClassId(String(ix.id));
      }
    });
  }, []);

  async function loadSheet() {
    if (!date || !classId) return;
    const q = new URLSearchParams({ date, class_id: classId });
    if (sectionId) q.set('section_id', sectionId);
    setSheet(await api(`/attendance/sheet?${q}`));
  }

  useEffect(() => { loadSheet().catch(console.error); }, [date, classId, sectionId]);

  function markAll(status) {
    setSheet((prev) => prev.map((s) => ({ ...s, status })));
    toast.success(`Marked all students as ${status}`);
  }

  async function save(e) {
    e.preventDefault();
    try {
      await api('/attendance/mark', {
        method: 'POST',
        body: { date, entries: sheet.map((s) => ({ student_id: s.id, status: s.status, remarks: s.remarks })) },
      });
      toast.success('Attendance register saved successfully');
      navigate('/attendance');
    } catch (err) {
      toast.error(err.message || 'Failed to save attendance register');
      throw err;
    }
  }

  const presentCount = sheet.filter((s) => s.status === 'present').length;
  const absentCount = sheet.filter((s) => s.status === 'absent').length;
  const lateCount = sheet.filter((s) => s.status === 'late').length;

  const filtered = sheet.filter((s) =>
    !search || s.name.toLowerCase().includes(search.toLowerCase()) || String(s.roll_no).includes(search)
  );

  return (
    <PageForm title="Mark classroom attendance" backTo="/attendance" backLabel="Back to attendance">
      <div className="filters" style={{ flexWrap: 'wrap', gap: 10 }}>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <select value={classId} onChange={(e) => setClassId(e.target.value)}>
          <option value="">Class</option>
          {meta.classes.map((c) => <option key={c.id} value={c.id}>Grade {c.name}</option>)}
        </select>
        <select value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
          <option value="">Section</option>
          {meta.sections.filter((s) => !classId || String(s.class_id) === String(classId)).map((s) => (
            <option key={s.id} value={s.id}>Section {s.name}</option>
          ))}
        </select>
      </div>

      {sheet.length > 0 ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, margin: '16px 0 12px' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="chip" style={{ background: 'var(--ok-light)', color: 'var(--ok)', borderColor: 'var(--ok-border)' }}>
              <CheckCircle2 size={13} /> <b>{presentCount}</b> Present
            </span>
            <span className="chip" style={{ background: 'var(--danger-light)', color: 'var(--danger)', borderColor: 'var(--danger-border)' }}>
              <XCircle size={13} /> <b>{absentCount}</b> Absent
            </span>
            {lateCount > 0 ? (
              <span className="chip" style={{ background: 'var(--warn-light)', color: 'var(--warn)', borderColor: 'var(--warn-border)' }}>
                <Clock size={13} /> <b>{lateCount}</b> Late
              </span>
            ) : null}
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button type="button" className="btn small ghost" onClick={() => markAll('present')} style={{ color: 'var(--ok)' }}>
              <CheckCircle2 size={14} />
              <span>Mark All Present</span>
            </button>
            <button type="button" className="btn small ghost" onClick={() => markAll('absent')} style={{ color: 'var(--danger)' }}>
              <XCircle size={14} />
              <span>Mark All Absent</span>
            </button>
          </div>
        </div>
      ) : null}

      {sheet.length > 5 ? (
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            style={{ paddingLeft: 34, width: '100%', fontSize: 13 }}
            placeholder="Search student by name or roll number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      ) : null}

      <ValidatedForm
        onSubmit={save}
        validate={() => (!date || !classId
          ? { _form: 'Choose a date and class before saving attendance.' }
          : !sheet.length ? { _form: 'There are no student roll records to save for this class.' } : {})}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '14px 0' }}>
          {filtered.map((s) => {
            const actualIndex = sheet.findIndex((item) => item.id === s.id);
            return (
              <div
                key={s.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '60px 1fr 160px',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 14px',
                  background: s.status === 'absent' ? 'rgba(220, 38, 38, 0.05)' : s.status === 'present' ? 'rgba(22, 163, 74, 0.04)' : 'var(--bg-subtle)',
                  border: s.status === 'absent' ? '1px solid var(--danger-border)' : '1px solid transparent',
                  borderRadius: 'var(--radius-md)',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontWeight: 700, color: 'var(--muted)', fontSize: 13 }}>#{s.roll_no || actualIndex + 1}</span>
                <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{s.name}</span>
                <select
                  value={s.status}
                  style={{
                    fontWeight: 600,
                    color: s.status === 'present' ? 'var(--ok)' : s.status === 'absent' ? 'var(--danger)' : 'var(--ink)',
                  }}
                  onChange={(e) => {
                    const next = [...sheet];
                    next[actualIndex] = { ...s, status: e.target.value };
                    setSheet(next);
                  }}
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late Arrival</option>
                  <option value="leave">Excused Leave</option>
                </select>
              </div>
            );
          })}
        </div>

        <button className="btn" style={{ marginTop: 12 }}>
          <Save size={15} />
          <span>Save daily register</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [meta, setMeta] = useState({ classes: [], sections: [] });
  const [form, set, setForm] = useForm({
    name: '', email: '', phone: '', roll_no: '', class_id: '', section_id: '', gender: 'female',
    blood_group: '', status: 'active', address: '', city: '', dob: '',
  });

  useEffect(() => {
    api('/academics/classes').then(setMeta);
    api(`/students/${id}`).then((s) => setForm({
      name: s.name || '', email: s.email || '', phone: s.phone || '', roll_no: s.roll_no || '',
      class_id: s.class_id || '', section_id: s.section_id || '', gender: s.gender || 'female',
      blood_group: s.blood_group || '', status: s.status || 'active', address: s.address || '',
      city: s.city || '', dob: s.dob || '',
    }));
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/students/${id}`, { method: 'PUT', body: form });
      toast.success('Student profile updated');
      navigate(`/students/${id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to update student');
    }
  }

  return (
    <PageForm title="Edit student profile" backTo={`/students/${id}`} backLabel="Back to profile">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Full name"><input value={form.name} onChange={set('name')} required /></Field>
        <Field label="Institutional email"><input value={form.email} onChange={set('email')} required /></Field>
        <Field label="Emergency phone"><input value={form.phone} onChange={set('phone')} /></Field>
        <Field label="Class roll number"><input value={form.roll_no} onChange={set('roll_no')} /></Field>
        <Field label="Grade class">
          <select value={form.class_id} onChange={set('class_id')}>
            {meta.classes.map((c) => <option key={c.id} value={c.id}>Grade {c.name}</option>)}
          </select>
        </Field>
        <Field label="Section allotment">
          <select value={form.section_id} onChange={set('section_id')}>
            {meta.sections.filter((s) => !form.class_id || String(s.class_id) === String(form.class_id)).map((s) => (
              <option key={s.id} value={s.id}>Grade {s.class_name} - Section {s.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Gender">
          <select value={form.gender} onChange={set('gender')}>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <Field label="Enrollment status">
          <select value={form.status} onChange={set('status')}>
            <option value="active">Active</option>
            <option value="alumni">Alumni</option>
            <option value="withdrawn">Withdrawn</option>
          </select>
        </Field>
        <Field label="Street address"><input value={form.address} onChange={set('address')} /></Field>
        <Field label="City"><input value={form.city} onChange={set('city')} /></Field>

        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save student changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditStaff() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({
    name: '', email: '', phone: '', department: '', designation: '', role: 'teacher', salary: '', status: 'active', qualification: '',
  });

  useEffect(() => {
    api(`/staff/${id}`).then((s) => setForm({
      name: s.name || '', email: s.email || '', phone: s.phone || '', department: s.department || '',
      designation: s.designation || '', role: s.role || 'teacher', salary: s.salary || '', status: s.status || 'active',
      qualification: s.qualification || '',
    }));
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/staff/${id}`, { method: 'PUT', body: form });
      toast.success('Staff record updated');
      navigate('/staff');
    } catch (err) {
      toast.error(err.message || 'Failed to update staff');
    }
  }

  return (
    <PageForm title="Edit faculty member" backTo="/staff" backLabel="Back to staff">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Full name"><input value={form.name} onChange={set('name')} required /></Field>
        <Field label="Institutional email"><input value={form.email} onChange={set('email')} required /></Field>
        <Field label="Contact phone"><input value={form.phone} onChange={set('phone')} /></Field>
        <Field label="Academic department"><input value={form.department} onChange={set('department')} /></Field>
        <Field label="Designation"><input value={form.designation} onChange={set('designation')} /></Field>
        <Field label="Monthly base salary"><input value={form.salary} onChange={set('salary')} /></Field>
        <Field label="System access role">
          <select value={form.role} onChange={set('role')}>
            <option value="teacher">Teacher / Faculty</option>
            <option value="accountant">Accountant / Bursar</option>
            <option value="librarian">Librarian</option>
            <option value="transport">Transport Manager</option>
            <option value="admin">Principal / Administrator</option>
          </select>
        </Field>
        <Field label="Employment status">
          <select value={form.status} onChange={set('status')}>
            <option value="active">Active Duty</option>
            <option value="on_leave">On Leave</option>
            <option value="resigned">Resigned / Former</option>
          </select>
        </Field>

        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save staff changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditEnquiry() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({
    child_name: '', applying_class: '', parent_name: '', phone: '', email: '', source: '', status: 'new', notes: '',
  });

  useEffect(() => {
    api(`/admissions/${id}`).then((r) => setForm({
      child_name: r.child_name || '', applying_class: r.applying_class || '', parent_name: r.parent_name || '',
      phone: r.phone || '', email: r.email || '', source: r.source || '', status: r.status || 'new', notes: r.notes || '',
    }));
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/admissions/${id}`, { method: 'PUT', body: form });
      toast.success('Admission enquiry updated');
      navigate('/admissions');
    } catch (err) {
      toast.error(err.message || 'Failed to update enquiry');
    }
  }

  return (
    <PageForm title="Edit admission enquiry" backTo="/admissions" backLabel="Back to admissions">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Child candidate name"><input value={form.child_name} onChange={set('child_name')} required /></Field>
        <Field label="Applying grade"><input value={form.applying_class} onChange={set('applying_class')} required /></Field>
        <Field label="Parent / Guardian"><input value={form.parent_name} onChange={set('parent_name')} required /></Field>
        <Field label="Contact phone"><input value={form.phone} onChange={set('phone')} required /></Field>
        <Field label="Parent email"><input type="email" value={form.email} onChange={set('email')} /></Field>
        <Field label="Enquiry pipeline status">
          <select value={form.status} onChange={set('status')}>
            <option value="new">New Lead</option>
            <option value="contacted">Contacted</option>
            <option value="scheduled">Assessment Scheduled</option>
            <option value="offered">Offer Letter Issued</option>
            <option value="admitted">Admitted / Enrolled</option>
            <option value="withdrawn">Withdrawn</option>
          </select>
        </Field>
        <Field label="Counsel notes" style={{ gridColumn: '1 / -1' }}>
          <textarea value={form.notes} onChange={set('notes')} />
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save enquiry changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditAssignment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [meta, setMeta] = useState({ classes: [] });
  const [subjects, setSubjects] = useState([]);
  const [form, set, setForm] = useForm({ title: '', description: '', due_date: '', class_id: '', subject_id: '' });

  useEffect(() => {
    api('/academics/classes').then(setMeta);
    api('/academics/subjects').then((s) => setSubjects(s.subjects));
    api(`/homework/${id}`).then((h) => setForm({
      title: h.title || '', description: h.description || '', due_date: h.due_date || '',
      class_id: h.class_id || '', subject_id: h.subject_id || '',
    }));
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/homework/${id}`, { method: 'PUT', body: form });
      toast.success('Homework updated');
      navigate('/homework');
    } catch (err) {
      toast.error(err.message || 'Failed to update homework');
    }
  }

  return (
    <PageForm title="Edit homework assignment" backTo="/homework" backLabel="Back to homework">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Assignment title"><input value={form.title} onChange={set('title')} required /></Field>
        <Field label="Due date"><input type="date" value={form.due_date} onChange={set('due_date')} required /></Field>
        <Field label="Class">
          <select value={form.class_id} onChange={set('class_id')}>
            {meta.classes.map((c) => <option key={c.id} value={c.id}>Grade {c.name}</option>)}
          </select>
        </Field>
        <Field label="Subject">
          <select value={form.subject_id} onChange={set('subject_id')}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Assignment details">
          <textarea value={form.description} onChange={set('description')} />
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save assignment changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ title: '', author: '', category: '', copies: 1, shelf: '' });

  useEffect(() => {
    api('/library/books').then((rows) => {
      const b = rows.find((r) => String(r.id) === String(id));
      if (b) setForm({ title: b.title, author: b.author, category: b.category, copies: b.copies, shelf: b.shelf });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/library/books/${id}`, { method: 'PUT', body: form });
      toast.success('Library book details updated');
      navigate('/library');
    } catch (err) {
      toast.error(err.message || 'Failed to update book');
    }
  }

  return (
    <PageForm title="Edit library book" backTo="/library" backLabel="Back to library">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Title"><input value={form.title} onChange={set('title')} required /></Field>
        <Field label="Author"><input value={form.author} onChange={set('author')} required /></Field>
        <Field label="Category"><input value={form.category} onChange={set('category')} /></Field>
        <Field label="Shelf location"><input value={form.shelf} onChange={set('shelf')} /></Field>
        <Field label="Total copies"><input type="number" value={form.copies} onChange={set('copies')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save book changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditInvoice() {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ amount: '', due_date: '', status: 'pending' });

  useEffect(() => {
    api('/fees/invoices').then((rows) => {
      const inv = rows.find((r) => String(r.id) === String(invoiceId));
      if (inv) setForm({ amount: inv.amount, due_date: inv.due_date, status: inv.status });
    });
  }, [invoiceId]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/fees/invoices/${invoiceId}`, { method: 'PUT', body: form });
      toast.success('Invoice details updated');
      navigate('/fees');
    } catch (err) {
      toast.error(err.message || 'Failed to update invoice');
    }
  }

  return (
    <PageForm title="Edit fee invoice" backTo="/fees" backLabel="Back to fees">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Billed amount (₹)"><input type="number" value={form.amount} onChange={set('amount')} required /></Field>
        <Field label="Due date"><input type="date" value={form.due_date} onChange={set('due_date')} required /></Field>
        <Field label="Invoice settlement status">
          <select value={form.status} onChange={set('status')}>
            <option value="pending">Pending Payment</option>
            <option value="paid">Paid & Cleared</option>
            <option value="overdue">Overdue</option>
            <option value="partial">Partial</option>
          </select>
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save invoice changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditNotice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ title: '', body: '', audience: 'all', pinned: 0 });

  useEffect(() => {
    api('/comms/notices').then((rows) => {
      const n = rows.find((r) => String(r.id) === String(id));
      if (n) setForm({ title: n.title, body: n.body, audience: n.audience, pinned: n.pinned ? 1 : 0 });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/comms/notices/${id}`, { method: 'PUT', body: form });
      toast.success('Notice updated');
      navigate('/notices');
    } catch (err) {
      toast.error(err.message || 'Failed to update notice');
    }
  }

  return (
    <PageForm title="Edit notice circular" backTo="/notices" backLabel="Back to notices">
      <ValidatedForm className="grid" onSubmit={save}>
        <Field label="Notice header title"><input value={form.title} onChange={set('title')} required /></Field>
        <Field label="Audience">
          <select value={form.audience} onChange={set('audience')}>
            <option value="all">Whole Campus Community</option>
            <option value="staff">Staff & Faculty Only</option>
            <option value="students">Students Only</option>
            <option value="parents">Parents & Guardians Only</option>
          </select>
        </Field>
        <Field label="Circular text">
          <textarea value={form.body} onChange={set('body')} required />
        </Field>
        <button className="btn" style={{ marginTop: 8 }}>
          <Save size={15} />
          <span>Save notice changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function NewEvent() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set] = useForm({ title: '', description: '', kind: 'Event', start_at: '', end_at: '', venue: '' });

  async function create(e) {
    e.preventDefault();
    try {
      await api('/comms/events', { method: 'POST', body: form });
      toast.success(`Event created: ${form.title}`);
      navigate('/calendar');
    } catch (err) {
      toast.error(err.message || 'Failed to create event');
    }
  }

  return (
    <PageForm title="Schedule calendar event" backTo="/calendar" backLabel="Back to calendar">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Event title"><input value={form.title} onChange={set('title')} required /></Field>
        <Field label="Event type classification">
          <input value={form.kind} onChange={set('kind')} placeholder="e.g. Sports, Assembly, PTM" required />
        </Field>
        <Field label="Start date / time"><input type="date" value={form.start_at} onChange={set('start_at')} required /></Field>
        <Field label="End date / time"><input type="date" value={form.end_at} onChange={set('end_at')} /></Field>
        <Field label="Campus venue location"><input value={form.venue} onChange={set('venue')} placeholder="e.g. Main Auditorium" /></Field>
        <Field label="Event summary notes">
          <textarea value={form.description} onChange={set('description')} />
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Calendar size={15} />
          <span>Save calendar event</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ title: '', description: '', kind: 'Event', start_at: '', end_at: '', venue: '' });

  useEffect(() => {
    api('/comms/events').then((rows) => {
      const e = rows.find((r) => String(r.id) === String(id));
      if (e) setForm({ title: e.title, description: e.description, kind: e.kind, start_at: e.start_at, end_at: e.end_at, venue: e.venue });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/comms/events/${id}`, { method: 'PUT', body: form });
      toast.success('Calendar event updated');
      navigate('/calendar');
    } catch (err) {
      toast.error(err.message || 'Failed to update event');
    }
  }

  return (
    <PageForm title="Edit calendar event" backTo="/calendar" backLabel="Back to calendar">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Event title"><input value={form.title} onChange={set('title')} required /></Field>
        <Field label="Event classification"><input value={form.kind} onChange={set('kind')} required /></Field>
        <Field label="Start date"><input type="date" value={form.start_at} onChange={set('start_at')} required /></Field>
        <Field label="End date"><input type="date" value={form.end_at} onChange={set('end_at')} /></Field>
        <Field label="Venue"><input value={form.venue} onChange={set('venue')} /></Field>
        <Field label="Details"><textarea value={form.description} onChange={set('description')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save event changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditIncident() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ type: '', description: '', action: '', occurred_at: '' });

  useEffect(() => {
    api('/campus/incidents').then((rows) => {
      const inc = rows.find((r) => String(r.id) === String(id));
      if (inc) setForm({ type: inc.type, description: inc.description, action: inc.action, occurred_at: inc.occurred_at });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/campus/incidents/${id}`, { method: 'PUT', body: form });
      toast.success('Incident record updated');
      navigate('/discipline');
    } catch (err) {
      toast.error(err.message || 'Failed to update incident');
    }
  }

  return (
    <PageForm title="Edit incident record" backTo="/discipline" backLabel="Back to discipline">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Incident classification"><input value={form.type} onChange={set('type')} required /></Field>
        <Field label="Occurrence date"><input type="date" value={form.occurred_at} onChange={set('occurred_at')} required /></Field>
        <Field label="Action taken"><input value={form.action} onChange={set('action')} /></Field>
        <Field label="Factual report details"><textarea value={form.description} onChange={set('description')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save incident changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function NewInventory() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set] = useForm({ name: '', category: 'Lab', quantity: 10, unit: 'pcs', location: 'Main Store', reorder_level: 5 });

  async function create(e) {
    e.preventDefault();
    try {
      await api('/campus/inventory', { method: 'POST', body: form });
      toast.success(`Inventory item added: ${form.name}`);
      navigate('/inventory');
    } catch (err) {
      toast.error(err.message || 'Failed to add inventory item');
    }
  }

  return (
    <PageForm title="Add inventory asset" backTo="/inventory" backLabel="Back to inventory">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Asset / item name"><input value={form.name} onChange={set('name')} required /></Field>
        <Field label="Department store category"><input value={form.category} onChange={set('category')} required /></Field>
        <Field label="Current count quantity"><input type="number" value={form.quantity} onChange={set('quantity')} required /></Field>
        <Field label="Unit of measure"><input value={form.unit} onChange={set('unit')} placeholder="e.g. pcs, boxes" required /></Field>
        <Field label="Store depot location"><input value={form.location} onChange={set('location')} /></Field>
        <Field label="Minimum reorder threshold"><input type="number" value={form.reorder_level} onChange={set('reorder_level')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Package size={15} />
          <span>Save asset record</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditInventory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ name: '', category: '', quantity: 0, unit: '', location: '', reorder_level: 0 });

  useEffect(() => {
    api('/campus/inventory').then((rows) => {
      const inv = rows.find((r) => String(r.id) === String(id));
      if (inv) setForm({ name: inv.name, category: inv.category, quantity: inv.quantity, unit: inv.unit, location: inv.location, reorder_level: inv.reorder_level });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/campus/inventory/${id}`, { method: 'PUT', body: form });
      toast.success('Inventory item updated');
      navigate('/inventory');
    } catch (err) {
      toast.error(err.message || 'Failed to update inventory');
    }
  }

  return (
    <PageForm title="Edit inventory asset" backTo="/inventory" backLabel="Back to inventory">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Item name"><input value={form.name} onChange={set('name')} required /></Field>
        <Field label="Category"><input value={form.category} onChange={set('category')} required /></Field>
        <Field label="Quantity"><input type="number" value={form.quantity} onChange={set('quantity')} required /></Field>
        <Field label="Unit"><input value={form.unit} onChange={set('unit')} required /></Field>
        <Field label="Location"><input value={form.location} onChange={set('location')} /></Field>
        <Field label="Reorder level"><input type="number" value={form.reorder_level} onChange={set('reorder_level')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save asset changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditLeave() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ from_date: '', to_date: '', reason: '', status: 'pending' });

  useEffect(() => {
    api('/campus/leaves').then((rows) => {
      const l = rows.find((r) => String(r.id) === String(id));
      if (l) setForm({ from_date: l.from_date, to_date: l.to_date, reason: l.reason, status: l.status });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/campus/leaves/${id}`, { method: 'PUT', body: form });
      toast.success('Leave request updated');
      navigate('/leaves');
    } catch (err) {
      toast.error(err.message || 'Failed to update leave');
    }
  }

  return (
    <PageForm title="Edit leave application" backTo="/leaves" backLabel="Back to leaves">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="From date"><input type="date" value={form.from_date} onChange={set('from_date')} required /></Field>
        <Field label="To date"><input type="date" value={form.to_date} onChange={set('to_date')} required /></Field>
        <Field label="Review status">
          <select value={form.status} onChange={set('status')}>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </Field>
        <Field label="Reason narrative"><textarea value={form.reason} onChange={set('reason')} required /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save leave changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditCertificate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ type: '', remarks: '' });

  useEffect(() => {
    api('/campus/certificates').then((rows) => {
      const c = rows.find((r) => String(r.id) === String(id));
      if (c) setForm({ type: c.type, remarks: c.remarks || '' });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/campus/certificates/${id}`, { method: 'PUT', body: form });
      toast.success('Certificate record updated');
      navigate('/certificates');
    } catch (err) {
      toast.error(err.message || 'Failed to update certificate');
    }
  }

  return (
    <PageForm title="Edit certificate details" backTo="/certificates" backLabel="Back to certificates">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Certificate type">
          <select value={form.type} onChange={set('type')}>
            <option value="Bonafide">Bonafide Certificate</option>
            <option value="Transfer Certificate">Transfer Certificate (TC)</option>
            <option value="Character">Character Certificate</option>
            <option value="Study">Study & Conduct Certificate</option>
          </select>
        </Field>
        <Field label="Official remarks"><input value={form.remarks} onChange={set('remarks')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save certificate changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function NewVehicle() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set] = useForm({ number: '', type: 'Bus', capacity: 32, driver_name: '', driver_phone: '' });

  async function create(e) {
    e.preventDefault();
    try {
      await api('/transport/vehicles', { method: 'POST', body: form });
      toast.success(`Vehicle registered: ${form.number}`);
      navigate('/transport');
    } catch (err) {
      toast.error(err.message || 'Failed to register vehicle');
    }
  }

  return (
    <PageForm title="Add transport vehicle" backTo="/transport" backLabel="Back to transport">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Vehicle registration number"><input value={form.number} onChange={set('number')} placeholder="e.g. KA-01-AB-1234" required /></Field>
        <Field label="Vehicle model category">
          <select value={form.type} onChange={set('type')}>
            <option value="Bus">School Bus</option>
            <option value="Minibus">Mini Bus</option>
            <option value="Van">Van / Traveler</option>
          </select>
        </Field>
        <Field label="Seating capacity"><input type="number" value={form.capacity} onChange={set('capacity')} required /></Field>
        <Field label="Assigned driver name"><input value={form.driver_name} onChange={set('driver_name')} required /></Field>
        <Field label="Driver mobile phone"><input value={form.driver_phone} onChange={set('driver_phone')} required /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Truck size={15} />
          <span>Register vehicle</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditVehicle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ number: '', type: '', capacity: 0, driver_name: '', driver_phone: '' });

  useEffect(() => {
    api('/transport/vehicles').then((rows) => {
      const v = rows.find((r) => String(r.id) === String(id));
      if (v) setForm({ number: v.number, type: v.type, capacity: v.capacity, driver_name: v.driver_name, driver_phone: v.driver_phone });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/transport/vehicles/${id}`, { method: 'PUT', body: form });
      toast.success('Vehicle details updated');
      navigate('/transport');
    } catch (err) {
      toast.error(err.message || 'Failed to update vehicle');
    }
  }

  return (
    <PageForm title="Edit transport vehicle" backTo="/transport" backLabel="Back to transport">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Registration plate number"><input value={form.number} onChange={set('number')} required /></Field>
        <Field label="Vehicle type">
          <select value={form.type} onChange={set('type')}>
            <option value="Bus">School Bus</option>
            <option value="Minibus">Mini Bus</option>
            <option value="Van">Van / Traveler</option>
          </select>
        </Field>
        <Field label="Passenger capacity"><input type="number" value={form.capacity} onChange={set('capacity')} required /></Field>
        <Field label="Driver name"><input value={form.driver_name} onChange={set('driver_name')} required /></Field>
        <Field label="Driver phone"><input value={form.driver_phone} onChange={set('driver_phone')} required /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save vehicle changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditExam() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ name: '', term: '', start_date: '', end_date: '', status: 'scheduled' });

  useEffect(() => {
    api(`/exams/${id}`).then((e) => setForm({
      name: e.name, term: e.term, start_date: e.start_date, end_date: e.end_date, status: e.status,
    }));
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/exams/${id}`, { method: 'PUT', body: form });
      toast.success('Exam schedule updated');
      navigate('/exams');
    } catch (err) {
      toast.error(err.message || 'Failed to update exam');
    }
  }

  return (
    <PageForm title="Edit examination" backTo="/exams" backLabel="Back to exams">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Examination title"><input value={form.name} onChange={set('name')} required /></Field>
        <Field label="Academic term"><input value={form.term} onChange={set('term')} required /></Field>
        <Field label="Starting date"><input type="date" value={form.start_date} onChange={set('start_date')} required /></Field>
        <Field label="Concluding date"><input type="date" value={form.end_date} onChange={set('end_date')} required /></Field>
        <Field label="Status">
          <select value={form.status} onChange={set('status')}>
            <option value="scheduled">Scheduled</option>
            <option value="ongoing">In Progress</option>
            <option value="completed">Completed & Graded</option>
          </select>
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save exam changes</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditMarks() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [marks, setMarks] = useState([]);

  useEffect(() => {
    api(`/exams/${id}/marks`).then(setMarks);
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/exams/${id}/marks`, { method: 'PUT', body: { marks } });
      toast.success('Student score register updated');
      navigate('/exams');
    } catch (err) {
      toast.error(err.message || 'Failed to update marks');
    }
  }

  return (
    <PageForm title="Edit examination marks" backTo="/exams" backLabel="Back to exams">
      <ValidatedForm onSubmit={save}>
        <div className="table-wrap" style={{ marginBottom: 16 }}>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Marks Obtained</th>
                <th>Grade</th>
              </tr>
            </thead>
            <tbody>
              {marks.map((m, i) => (
                <tr key={m.id}>
                  <td><b>{m.name}</b></td>
                  <td>{m.class_name}-{m.section_name}</td>
                  <td>{m.subject_name}</td>
                  <td>
                    <input
                      type="number"
                      style={{ width: 80, padding: '6px 8px' }}
                      value={m.marks_obtained}
                      onChange={(e) => {
                        const next = [...marks];
                        next[i] = { ...m, marks_obtained: e.target.value };
                        setMarks(next);
                      }}
                    />
                    <span style={{ color: 'var(--muted)', marginLeft: 6 }}>/ {m.max_marks}</span>
                  </td>
                  <td>
                    <input
                      style={{ width: 60, padding: '6px 8px' }}
                      value={m.grade}
                      onChange={(e) => {
                        const next = [...marks];
                        next[i] = { ...m, grade: e.target.value };
                        setMarks(next);
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="btn">
          <Save size={15} />
          <span>Save marksheet</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditSection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ name: '', capacity: 40 });

  useEffect(() => {
    api('/academics/classes').then((m) => {
      const s = m.sections.find((sec) => String(sec.id) === String(id));
      if (s) setForm({ name: s.name, capacity: s.capacity });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/academics/sections/${id}`, { method: 'PUT', body: form });
      toast.success('Section updated');
      navigate('/academics');
    } catch (err) {
      toast.error(err.message || 'Failed to update section');
    }
  }

  return (
    <PageForm title="Edit class section" backTo="/academics" backLabel="Back to academics">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Section label name"><input value={form.name} onChange={set('name')} required /></Field>
        <Field label="Classroom seating capacity"><input type="number" value={form.capacity} onChange={set('capacity')} required /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save section</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ room_no: '', capacity: 4 });

  useEffect(() => {
    api('/hostel').then((h) => {
      const r = h.rooms.find((rm) => String(rm.id) === String(id));
      if (r) setForm({ room_no: r.room_no, capacity: r.capacity });
    });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/hostel/rooms/${id}`, { method: 'PUT', body: form });
      toast.success('Hostel room updated');
      navigate('/hostel');
    } catch (err) {
      toast.error(err.message || 'Failed to update room');
    }
  }

  return (
    <PageForm title="Edit hostel room" backTo="/hostel" backLabel="Back to hostel">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Room number"><input value={form.room_no} onChange={set('room_no')} required /></Field>
        <Field label="Bed capacity count"><input type="number" value={form.capacity} onChange={set('capacity')} required /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save room</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditAllocation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, set, setForm] = useForm({ status: 'active' });

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/hostel/allocations/${id}`, { method: 'PUT', body: form });
      toast.success('Allocation updated');
      navigate('/hostel');
    } catch (err) {
      toast.error(err.message || 'Failed to update allocation');
    }
  }

  return (
    <PageForm title="Edit boarding allocation" backTo="/hostel" backLabel="Back to hostel">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Boarding allotment status">
          <select value={form.status} onChange={set('status')}>
            <option value="active">Active Resident</option>
            <option value="vacated">Vacated / Checked Out</option>
          </select>
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save allocation</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditClassSubject() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [staff, setStaff] = useState([]);
  const [allotment, setAllotment] = useState(null);
  const [form, set, setForm] = useForm({ teacher_id: '' });

  useEffect(() => {
    api('/staff').then(setStaff).catch(() => {});
    api(`/academics/allotments/${id}`)
      .then((data) => {
        setAllotment(data);
        if (data && data.teacher_id) {
          setForm({ teacher_id: String(data.teacher_id) });
        }
      })
      .catch((err) => {
        toast.error('Failed to load allotment details: ' + (err.message || err));
      });
  }, [id]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/academics/allotments/${id}`, {
        method: 'PUT',
        body: { teacher_id: form.teacher_id ? Number(form.teacher_id) : null },
      });
      toast.success('Subject teacher allotment updated successfully');
      navigate('/academics');
    } catch (err) {
      toast.error(err.message || 'Failed to update allotment');
    }
  }

  return (
    <PageForm
      title={allotment ? `Edit Allotment: ${allotment.subject_name} (${allotment.class_name})` : 'Edit subject faculty allotment'}
      backTo="/academics"
      backLabel="Back to academics"
    >
      {allotment && (
        <div style={{
          gridColumn: '1 / -1',
          background: 'var(--bg-subtle)',
          padding: '14px 18px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--line)',
          display: 'flex',
          gap: 24,
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: 6,
        }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Class / Grade</div>
            <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--ink)' }}>Grade {allotment.class_name}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Subject</div>
            <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--ink)' }}>
              {allotment.subject_name} {allotment.subject_code ? <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>({allotment.subject_code})</span> : null}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Current Faculty</div>
            <div style={{ fontWeight: 700, fontSize: 14, color: allotment.teacher_name ? 'var(--primary)' : 'var(--muted)' }}>
              {allotment.teacher_name ? `👨‍🏫 ${allotment.teacher_name}` : 'Unassigned'}
            </div>
          </div>
        </div>
      )}

      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Assigned Faculty / Teacher">
          <select value={form.teacher_id} onChange={set('teacher_id')}>
            <option value="">-- Unassigned / None --</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.department || s.designation || 'Faculty'})
              </option>
            ))}
          </select>
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save allotment</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditRider() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [stops, setStops] = useState([]);
  const [form, set, setForm] = useForm({ stop_id: '' });

  useEffect(() => {
    api('/transport/routes').then((r) => setStops(r.stops));
  }, []);

  async function save(e) {
    e.preventDefault();
    try {
      await api(`/transport/assignments/${id}`, { method: 'PUT', body: form });
      toast.success('Rider stop updated');
      navigate('/transport');
    } catch (err) {
      toast.error(err.message || 'Failed to update rider assignment');
    }
  }

  return (
    <PageForm title="Edit student transport rider" backTo="/transport" backLabel="Back to transport">
      <ValidatedForm className="grid form" onSubmit={save}>
        <Field label="Scheduled pickup stop">
          <select value={form.stop_id} onChange={set('stop_id')}>
            <option value="">Select pickup stop</option>
            {stops.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.pickup_time})</option>)}
          </select>
        </Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save rider allotment</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function NewTimetableSlot() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [meta, setMeta] = useState({ classes: [], sections: [] });
  const [subjects, setSubjects] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [staff, setStaff] = useState([]);

  const [form, set] = useForm({
    class_id: params.get('class_id') || '',
    section_id: params.get('section_id') || '',
    day_of_week: params.get('day_of_week') || '1',
    period_id: params.get('period_id') || '',
    subject_id: '',
    teacher_id: '',
    room: 'Room 101',
  });

  useEffect(() => {
    api('/academics/classes').then(setMeta);
    api('/academics/subjects').then((s) => setSubjects(s.subjects));
    api('/timetable/periods').then(setPeriods);
    api('/staff').then(setStaff);
  }, []);

  async function create(e) {
    e.preventDefault();
    try {
      await api('/timetable', { method: 'POST', body: form });
      toast.success('Timetable period scheduled');
      navigate('/timetable');
    } catch (err) {
      toast.error(err.message || 'Failed to schedule timetable period');
    }
  }

  return (
    <PageForm title="Schedule timetable period" backTo="/timetable" backLabel="Back to timetable">
      <ValidatedForm className="grid form" onSubmit={create}>
        <Field label="Grade class">
          <select value={form.class_id} onChange={set('class_id')} required>
            <option value="">Select class</option>
            {meta.classes.map((c) => <option key={c.id} value={c.id}>Grade {c.name}</option>)}
          </select>
        </Field>
        <Field label="Section">
          <select value={form.section_id} onChange={set('section_id')} required>
            <option value="">Select section</option>
            {meta.sections.filter((s) => !form.class_id || String(s.class_id) === String(form.class_id)).map((s) => (
              <option key={s.id} value={s.id}>Section {s.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Weekday">
          <select value={form.day_of_week} onChange={set('day_of_week')}>
            <option value="1">Monday</option>
            <option value="2">Tuesday</option>
            <option value="3">Wednesday</option>
            <option value="4">Thursday</option>
            <option value="5">Friday</option>
          </select>
        </Field>
        <Field label="Class period">
          <select value={form.period_id} onChange={set('period_id')} required>
            <option value="">Select period</option>
            {periods.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.start_time.slice(0, 5)})</option>)}
          </select>
        </Field>
        <Field label="Subject course">
          <select value={form.subject_id} onChange={set('subject_id')} required>
            <option value="">Select subject</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Assigned faculty">
          <select value={form.teacher_id} onChange={set('teacher_id')}>
            <option value="">Select faculty</option>
            {staff.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
          </select>
        </Field>
        <Field label="Classroom location"><input value={form.room} onChange={set('room')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Clock size={15} />
          <span>Save period slot</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}

export function EditTimetableSlot() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [subjects, setSubjects] = useState([]);
  const [staff, setStaff] = useState([]);
  const [conflictMsg, setConflictMsg] = useState('');
  const [form, set, setForm] = useForm({ subject_id: '', teacher_id: '', room: '' });

  useEffect(() => {
    api('/academics/subjects').then((s) => setSubjects(s.subjects));
    api('/staff').then(setStaff);
    api(`/timetable/${id}`).then((slot) => {
      if (slot) setForm({ subject_id: slot.subject_id || '', teacher_id: slot.teacher_id || '', room: slot.room || '' });
    }).catch(console.error);
  }, [id]);

  async function save(e, force = false) {
    if (e) e.preventDefault();
    try {
      await api(`/timetable/${id}`, { method: 'PUT', body: { ...form, force } });
      toast.success('Timetable period updated successfully');
      navigate('/timetable');
    } catch (err) {
      if (err.message && err.message.includes('Teacher Conflict')) {
        setConflictMsg(err.message);
      }
      toast.error(err.message || 'Failed to update slot');
    }
  }

  return (
    <PageForm title="Edit timetable period" backTo="/timetable" backLabel="Back to timetable">
      <ValidatedForm className="grid form" onSubmit={(e) => save(e, false)}>
        {conflictMsg && (
          <div
            style={{
              gridColumn: '1 / -1',
              padding: '12px 16px',
              background: 'var(--warn-light)',
              border: '1px solid var(--warn-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--ink)',
              fontSize: 13,
            }}
          >
            <b style={{ color: 'var(--warn)', display: 'block', marginBottom: 4 }}>⚠ Scheduling Conflict Detected</b>
            <p style={{ margin: '0 0 10px' }}>{conflictMsg}</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn small"
                onClick={() => save(null, true)}
                style={{ background: 'var(--warn)', color: '#000', borderColor: 'var(--warn)' }}
              >
                Override Conflict & Assign Anyway
              </button>
              <button
                type="button"
                className="btn small ghost"
                onClick={() => {
                  setForm({ ...form, teacher_id: '' });
                  setConflictMsg('');
                }}
              >
                Set as Self-Study (Unset Faculty)
              </button>
            </div>
          </div>
        )}

        <Field label="Subject course">
          <select value={form.subject_id} onChange={set('subject_id')}>
            <option value="">Select subject</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Faculty">
          <select value={form.teacher_id} onChange={(e) => { set('teacher_id')(e); setConflictMsg(''); }}>
            <option value="">No Faculty / Self-Study Period</option>
            {staff.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
          </select>
        </Field>
        <Field label="Classroom room number"><input value={form.room} onChange={set('room')} /></Field>
        <button className="btn" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
          <Save size={15} />
          <span>Save period slot</span>
        </button>
      </ValidatedForm>
    </PageForm>
  );
}
