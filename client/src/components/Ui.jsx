import { Children, cloneElement, createContext, useContext, useId, useRef, useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fieldName, validateFormElement } from '../validation.js';
import { ArrowLeft, Inbox, AlertCircle, X, ChevronLeft, ChevronRight } from 'lucide-react';

const FormErrorsContext = createContext(null);
const API_FIELD_ALIASES = {
  name: ['name', 'full_name'],
  class_id: ['class_id', 'class'],
  section_id: ['section_id', 'section'],
  student_id: ['student_id', 'student'],
  subject_id: ['subject_id', 'subject'],
  teacher_id: ['teacher_id', 'teacher'],
  route_id: ['route_id', 'route'],
  stop_id: ['stop_id', 'stop'],
  room_id: ['room_id', 'room'],
  to_user_id: ['to_user_id', 'to'],
  from_date: ['from_date', 'from'],
  to_date: ['to_date', 'to'],
  start_date: ['start_date', 'start'],
  end_date: ['end_date', 'end'],
  occurred_at: ['occurred_at', 'date'],
  driver_name: ['driver_name', 'driver'],
};

function mapApiFields(fields, form) {
  const mapped = {};
  for (const [name, message] of Object.entries(fields || {})) {
    const candidates = API_FIELD_ALIASES[name] || [name];
    const target = candidates.find((candidate) => form.elements.namedItem(candidate)) || name;
    mapped[target] = message;
  }
  return mapped;
}

export function Stat({ label, value, sub, icon: Icon, trend }) {
  return (
    <div className="card stat">
      <div className="stat-header">
        <span className="k">{label}</span>
        {Icon ? (
          <span className="stat-icon">
            <Icon size={18} />
          </span>
        ) : null}
      </div>
      <div className="v">{value}</div>
      {sub || trend ? (
        <div className="s">
          {trend ? <b style={{ color: trend.startsWith('+') ? 'var(--ok)' : 'var(--muted)' }}>{trend} </b> : null}
          {sub}
        </div>
      ) : null}
    </div>
  );
}

export function Badge({ children, tone }) {
  const normTone = (tone || children || '').toString().toLowerCase();
  return <span className={`badge ${normTone}`}>{children}</span>;
}

export function PageHeader({ title, description, kicker, backTo, backLabel = 'Back', actions, chip, children }) {
  return (
    <div className="page-head">
      <div>
        {backTo ? (
          <Link className="back-link" to={backTo}>
            <ArrowLeft size={14} />
            <span>{backLabel}</span>
          </Link>
        ) : null}
        {kicker ? <p className="kicker">{kicker}</p> : null}
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      <div className="actions">
        {chip ? <span className="chip">{chip}</span> : null}
        {actions || children}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = 'No records found', description = 'Try adjusting your search or filters.', action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={28} />
      </div>
      <h4>{title}</h4>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function ContentCard({ as: Component = 'div', className = '', children, ...props }) {
  return <Component className={`card content-card ${className}`.trim()} {...props}>{children}</Component>;
}

export function RecordGrid({ children, className = '', ...props }) {
  return <div className={`record-grid ${className}`.trim()} {...props}>{children}</div>;
}

export function PersonCard({ name, detail, meta, actions, avatar }) {
  return (
    <ContentCard className="person-card">
      <div className="person">
        <span className="person-av">{avatar || initials(name)}</span>
        <span>
          <b>{name}</b>
          {detail ? <small>{detail}</small> : null}
        </span>
      </div>
      {meta ? <div className="person-card-meta">{meta}</div> : null}
      {actions ? <div className="person-card-actions">{actions}</div> : null}
    </ContentCard>
  );
}

export function Field({ label, name, required = false, children }) {
  const context = useContext(FormErrorsContext);
  const generatedId = useId();
  const child = Children.only(children);
  const isRequired = required || child.props.required;
  const inputName = name || child.props.name || fieldName(label);
  const error = context?.errors[inputName];
  const errorId = `${generatedId}-error`;
  const originalChange = child.props.onChange;
  const control = cloneElement(child, {
    name: inputName,
    'data-label': label,
    'data-required': isRequired ? 'true' : undefined,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? errorId : child.props['aria-describedby'],
    className: `${child.props.className || ''} ${error ? 'is-invalid' : ''}`.trim(),
    style: {
      ...(child.props.style || {}),
      ...(error ? { borderColor: '#ef4444', backgroundColor: '#fef2f2' } : {}),
    },
    onChange: (event) => {
      originalChange?.(event);
      context?.clearError(inputName);
    },
  });
  return (
    <label className={`field${error ? ' field-invalid' : ''}`}>
      <span>{label}{isRequired ? <b aria-hidden="true" style={{ color: 'var(--danger, #ef4444)' }}> *</b> : null}</span>
      {control}
      {error ? <small id={errorId} className="field-error" style={{ color: '#ef4444', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>{error}</small> : null}
    </label>
  );
}

export function ValidatedForm({ onSubmit, validate, children, ...props }) {
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const attempted = useRef(false);
  const formRef = useRef(null);

  function clearError(name) {
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    setSubmitError('');
    if (attempted.current) {
      requestAnimationFrame(() => {
        if (formRef.current) setErrors(validateFormElement(formRef.current, validate));
      });
    }
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    attempted.current = true;
    setSubmitError('');
    const nextErrors = validateFormElement(form, validate);
    setErrors(nextErrors);
    const first = Object.keys(nextErrors).find((key) => key !== '_form');
    if (first || nextErrors._form) {
      if (first) requestAnimationFrame(() => form.elements.namedItem(first)?.focus());
      return;
    }
    try {
      await onSubmit?.(event);
      attempted.current = false;
      setErrors({});
    } catch (error) {
      const fieldErrors = mapApiFields(error?.fields, form);
      if (Object.keys(fieldErrors).length) {
        setErrors(fieldErrors);
        const first = Object.keys(fieldErrors)[0];
        requestAnimationFrame(() => form.elements.namedItem(first)?.focus());
      }
      setSubmitError(Object.keys(fieldErrors).length ? '' : (error?.message || 'The request could not be completed.'));
    }
  }

  return (
    <FormErrorsContext.Provider value={{ errors, clearError }}>
      <form {...props} ref={formRef} noValidate onSubmit={submit}>
        {children}
        {errors._form ? <div className="form-error" role="alert">{errors._form}</div> : null}
        {submitError ? <div className="form-error" role="alert">{submitError}</div> : null}
      </form>
    </FormErrorsContext.Provider>
  );
}

export function PageForm({ title, backTo, backLabel = 'Back', children, asDrawer = true, width = 560 }) {
  const navigate = useNavigate();
  const handleClose = () => {
    if (backTo) navigate(backTo);
    else navigate(-1);
  };

  if (asDrawer) {
    return (
      <SideDrawer title={title} onClose={handleClose} width={width}>
        {children}
      </SideDrawer>
    );
  }

  return (
    <div style={{ maxWidth: 840, margin: '0 auto', padding: '16px 0' }}>
      <PageHeader title={title} backTo={backTo} backLabel={backLabel} />
      <ContentCard className="form-card">{children}</ContentCard>
    </div>
  );
}

export function usePagination(items = [], initialPageSize = 10) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [items?.length, pageSize]);

  const totalItems = (items || []).length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const validPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedItems = useMemo(() => {
    if (!Array.isArray(items)) return [];
    const start = (validPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, validPage, pageSize]);

  return {
    currentPage: validPage,
    pageSize,
    totalItems,
    totalPages,
    paginatedItems,
    pagedItems: paginatedItems,
    setPage: setCurrentPage,
    setPageSize,
    onPageChange: setCurrentPage,
    onPageSizeChange: setPageSize,
  };
}

export function Pagination({
  currentPage = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
  setPage,
  onPageSizeChange,
  setPageSize,
  pageSizeOptions = [10, 25, 50, 100],
}) {
  const handlePageChange = onPageChange || setPage;
  const handlePageSizeChange = onPageSizeChange || setPageSize;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  if (totalItems <= 0) return null;

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="pagination pagination-bar" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 12,
      padding: '12px 18px',
      borderTop: '1px solid var(--line, #e2e8f0)',
      background: 'var(--bg-card, #ffffff)',
      borderRadius: '0 0 var(--radius-lg, 16px) var(--radius-lg, 16px)',
      fontSize: 13,
      color: 'var(--muted, #64748b)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div>
          Showing <strong>{startItem}–{endItem}</strong> of <strong>{totalItems}</strong> records
        </div>
        {handlePageSizeChange && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <span>Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              style={{
                padding: '3px 8px',
                borderRadius: 6,
                border: '1px solid var(--line, #cbd5e1)',
                background: 'var(--bg-subtle, #f8fafc)',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <button
          type="button"
          className="btn-icon"
          title="Previous Page"
          disabled={currentPage <= 1}
          onClick={() => handlePageChange?.(currentPage - 1)}
          style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid var(--line, #e2e8f0)', cursor: currentPage <= 1 ? 'not-allowed' : 'pointer' }}
        >
          <ChevronLeft size={15} />
        </button>

        {getPageNumbers().map((page, idx) => (
          page === '...' ? (
            <span key={`ellipsis-${idx}`} style={{ padding: '0 6px', color: 'var(--muted)' }}>…</span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => handlePageChange?.(page)}
              style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                fontSize: 12.5,
                fontWeight: page === currentPage ? 800 : 500,
                border: page === currentPage ? '1px solid var(--primary, #2563eb)' : '1px solid var(--line, #e2e8f0)',
                background: page === currentPage ? 'var(--primary, #2563eb)' : 'transparent',
                color: page === currentPage ? '#ffffff' : 'var(--ink, #1e293b)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {page}
            </button>
          )
        ))}

        <button
          type="button"
          className="btn-icon"
          title="Next Page"
          disabled={currentPage >= totalPages}
          onClick={() => handlePageChange?.(currentPage + 1)}
          style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid var(--line, #e2e8f0)', cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer' }}
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function useForm(initial) {
  const [form, setForm] = useState(initial);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  return [form, set, setForm];
}

export function money(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n || 0));
}

export function initials(name = '') {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

export function Modal({ title, onClose, children, style, icon: Icon, width = 580 }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="cmd-backdrop" onClick={onClose} style={{ zIndex: 100 }}>
      <div
        className="cmd-modal drawer-panel side-drawer"
        style={{ width: '100%', maxWidth: width, height: '100vh', background: 'var(--bg-card)', ...style }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmd-header" style={{ justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10, background: 'var(--bg-card)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {Icon ? <Icon size={18} style={{ color: 'var(--primary)' }} /> : null}
            <h3 style={{ margin: 0, fontSize: 16 }}>{title}</h3>
          </div>
          <button className="cmd-close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: '20px 24px', flex: 1, overflowY: 'auto' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function SideDrawer({ title, subtitle, onClose, children, width = 560, icon: Icon, footer }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="drawer-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'flex-end',
        animation: 'fadeIn 0.2s ease',
      }}
      onClick={onClose}
    >
      <div
        className="drawer-panel side-drawer"
        style={{
          width: '100%',
          maxWidth: width,
          height: '100vh',
          background: 'var(--bg-card, #ffffff)',
          boxShadow: '-8px 0 28px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative',
          borderLeft: '1px solid var(--line, #e2e8f0)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--line, #e2e8f0)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-card, #ffffff)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {Icon ? (
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                background: 'var(--primary-light, #eff6ff)',
                color: 'var(--primary, #2563eb)',
                display: 'grid', placeItems: 'center',
              }}>
                <Icon size={18} />
              </div>
            ) : null}
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: 'var(--ink, #111827)' }}>{title}</h3>
              {subtitle && <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted, #64748b)' }}>{subtitle}</p>}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: 8,
              border: 'none', background: 'var(--bg-subtle, #f1f5f9)',
              color: 'var(--muted, #64748b)',
              display: 'grid', placeItems: 'center',
              cursor: 'pointer',
            }}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body (Scrollable) */}
        <div style={{
          padding: '24px',
          overflowY: 'auto',
          flex: 1,
        }}>
          {children}
        </div>

        {/* Optional Footer Pinned at Bottom */}
        {footer && (
          <div style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--line, #e2e8f0)',
            background: 'var(--bg-card, #ffffff)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10,
            position: 'sticky',
            bottom: 0,
            zIndex: 10,
          }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Spinner({ size = 'md', text, subText, fullPage = false }) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  return (
    <div
      className="hinok-loader-container"
      style={{
        minHeight: fullPage ? '80vh' : isSm ? '120px' : '40vh',
        padding: isSm ? '12px' : '32px 16px',
      }}
    >
      <div
        className="hinok-spinner-wrapper"
        style={{
          width: isSm ? 32 : isLg ? 64 : 52,
          height: isSm ? 32 : isLg ? 64 : 52,
        }}
      >
        <div className="hinok-spinner-ring outer" />
        <div className="hinok-spinner-ring" />
        <div
          className="hinok-spinner-center"
          style={{
            width: isSm ? 18 : isLg ? 36 : 28,
            height: isSm ? 18 : isLg ? 36 : 28,
            fontSize: isSm ? 9 : isLg ? 16 : 13,
            borderRadius: isSm ? 4 : 8,
          }}
        >
          ヒ
        </div>
      </div>

      {text !== false && (
        <div className="hinok-loader-text">
          {text || 'Loading records…'}
        </div>
      )}

      {subText && (
        <div className="hinok-loader-sub">
          {subText}
        </div>
      )}
    </div>
  );
}

export function PageLoader({ text = 'Preparing workspace…', subText = 'Synchronizing institutional records' }) {
  return <Spinner size="md" text={text} subText={subText} fullPage={false} />;
}

