import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  Calendar,
  Phone,
  Mail,
  User,
  School,
} from 'lucide-react';

export default function ApplyModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    child_name: '',
    applying_class: 'Grade 1',
    dob: '2020-05-15',
    gender: 'female',
    parent_name: '',
    phone: '',
    email: '',
    previous_school: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

    try {
      const res = await fetch(`${baseUrl}/public/admissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit application');
      }

      setResult(data);
    } catch (err) {
      setError(err.message || 'Could not connect to admissions desk');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError('');
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(10px)',
      }}
      onClick={handleReset}
    >
      <div
        className="glass-card"
        style={{
          maxWidth: '560px',
          width: '100%',
          padding: '36px',
          background: '#ffffff',
          border: '1px solid #cbd5e1',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)',
          position: 'relative',
          borderRadius: 16,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={handleReset}
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '50%',
            width: 32,
            height: 32,
            display: 'grid',
            placeItems: 'center',
            color: '#64748b',
            cursor: 'pointer',
          }}
        >
          <X size={18} />
        </button>

        {result ? (
          /* Submission Success State */
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: '#ecfdf5',
                color: '#10b981',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 16px',
              }}
            >
              <CheckCircle2 size={36} />
            </div>

            <span
              style={{
                display: 'inline-block',
                padding: '4px 12px',
                background: '#dbeafe',
                color: '#1e40af',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              AY 2026-27 ADMISSION INTAKE
            </span>

            <h3 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '4px 0 8px' }}>
              Application Successfully Submitted!
            </h3>
            <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 20px', lineHeight: 1.5 }}>
              Thank you for applying to Hinok International Academy. Your candidate lead has been recorded in our institutional admissions register.
            </p>

            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: '16px 20px',
                textAlign: 'left',
                marginBottom: 24,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Application Reference Number
                </span>
                <span style={{ fontSize: 16, fontWeight: 900, color: '#2563eb', fontFamily: 'monospace' }}>
                  {result.enquiry_no}
                </span>
              </div>
              <div style={{ fontSize: 13, color: '#334155' }}>
                Candidate: <b>{form.child_name}</b> · Applying for <b>{form.applying_class}</b>
              </div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                Primary Contact: {form.parent_name} ({form.phone})
              </div>
            </div>

            <button
              onClick={handleReset}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 20px', fontSize: 14 }}
            >
              Done & Close
            </button>
          </div>
        ) : (
          /* Application Form */
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: '#eff6ff',
                  color: '#2563eb',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <GraduationCap size={18} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Online Admissions Portal
              </span>
            </div>

            <h3 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '6px 0 4px' }}>
              Apply for Admission · AY 2026-27
            </h3>
            <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 20px' }}>
              Submit your inquiry to schedule a campus tour, interaction, and secure priority enrollment.
            </p>

            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '10px 14px', borderRadius: 8, fontSize: 12.5, marginBottom: 16 }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Child Info */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Candidate Pupil's Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aarav Sharma"
                    value={form.child_name}
                    onChange={set('child_name')}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13 }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Applying For Grade *
                  </label>
                  <select
                    value={form.applying_class}
                    onChange={set('applying_class')}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13 }}
                  >
                    <option value="Nursery">Nursery / Early Years</option>
                    <option value="LKG">LKG / Junior KG</option>
                    <option value="UKG">UKG / Senior KG</option>
                    <option value="Grade 1">Grade 1</option>
                    <option value="Grade 2">Grade 2</option>
                    <option value="Grade 3">Grade 3</option>
                    <option value="Grade 4">Grade 4</option>
                    <option value="Grade 5">Grade 5</option>
                    <option value="Grade 6">Grade 6</option>
                    <option value="Grade 7">Grade 7</option>
                    <option value="Grade 8">Grade 8</option>
                    <option value="Grade 9">Grade 9</option>
                    <option value="Grade 10">Grade 10</option>
                    <option value="Grade 11">Grade 11</option>
                    <option value="Grade 12">Grade 12</option>
                  </select>
                </div>
              </div>

              {/* DOB & Gender */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.dob}
                    onChange={set('dob')}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13 }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Gender *
                  </label>
                  <select
                    value={form.gender}
                    onChange={set('gender')}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13 }}
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* Parent Details */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Parent / Guardian Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vikram Sharma"
                    value={form.parent_name}
                    onChange={set('parent_name')}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13 }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Contact Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98450 11223"
                    value={form.phone}
                    onChange={set('phone')}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Parent Email Address
                </label>
                <input
                  type="email"
                  placeholder="parent@gmail.com"
                  value={form.email}
                  onChange={set('email')}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13 }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Previous School / Preschool (if any)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Little Elly Preschool, Bengaluru"
                  value={form.previous_school}
                  onChange={set('previous_school')}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13 }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '12px 20px',
                fontSize: 14,
                marginTop: 20,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <span>{submitting ? 'Submitting Application…' : 'Submit Admission Application'}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
