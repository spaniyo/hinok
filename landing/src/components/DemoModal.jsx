import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function DemoModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    school: '',
    students: '500-1500',
    curriculum: 'CBSE',
  });
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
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
      onClick={onClose}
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
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            background: '#f1f5f9',
            border: 'none',
            color: '#475569',
            borderRadius: '50%',
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={18} />
        </button>

        {!submitted ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div className="badge badge-blue">
                <Sparkles size={13} />
                <span>Live 1-on-1 Product Tour</span>
              </div>
            </div>

            <h3 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              Experience Hinok
            </h3>
            <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.5, marginBottom: 24 }}>
              Join an institutional specialist for a 15-minute live interactive walkthrough configured for your syllabus.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, color: '#334155', marginBottom: 6, fontWeight: 600 }}>
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Dr. Rajesh Verma"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: 10,
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      color: '#0f172a',
                      fontSize: 13.5,
                      outline: 'none',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, color: '#334155', marginBottom: 6, fontWeight: 600 }}>
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: 10,
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      color: '#0f172a',
                      fontSize: 13.5,
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12.5, color: '#334155', marginBottom: 6, fontWeight: 600 }}>
                  Official School Email *
                </label>
                <input
                  required
                  type="email"
                  placeholder="principal@delhischool.edu.in"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: 10,
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    color: '#0f172a',
                    fontSize: 13.5,
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, color: '#334155', marginBottom: 6, fontWeight: 600 }}>
                    School Name *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. St. Xavier's Academy"
                    value={form.school}
                    onChange={(e) => setForm({ ...form, school: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: 10,
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      color: '#0f172a',
                      fontSize: 13.5,
                      outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12.5, color: '#334155', marginBottom: 6, fontWeight: 600 }}>
                    Student Strength
                  </label>
                  <select
                    value={form.students}
                    onChange={(e) => setForm({ ...form, students: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: 10,
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      color: '#0f172a',
                      fontSize: 13.5,
                      outline: 'none',
                    }}
                  >
                    <option value="Under 500">Under 500 Students</option>
                    <option value="500-1500">500 – 1,500 Students</option>
                    <option value="1500-3500">1,500 – 3,500 Students</option>
                    <option value="3500+">3,500+ (Multi-Branch)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-glow"
                style={{ width: '100%', padding: '14px', marginTop: 10, fontSize: 15 }}
              >
                <span>Confirm Live Tour Reservation</span>
                <ArrowRight size={16} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#64748b', fontSize: 12 }}>
                <ShieldCheck size={14} style={{ color: '#16a34a' }} />
                <span>Zero spam guarantee. Institutional privacy protected.</span>
              </div>
            </form>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 10px' }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: '#dcfce7',
                color: '#15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px auto',
              }}
            >
              <CheckCircle2 size={32} />
            </div>

            <h3 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              Tour Reserved Successfully!
            </h3>

            <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.6, marginBottom: 24 }}>
              Thank you, <strong>{form.name}</strong>. Our academic technology specialist will contact you via WhatsApp / Phone at <strong>{form.phone}</strong> with calendar credentials.
            </p>

            <button
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="btn btn-primary"
              style={{ padding: '12px 24px' }}
            >
              Back to Overview
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
