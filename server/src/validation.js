import { Router } from 'express';
import { query } from './db.js';

export class HttpError extends Error {
  constructor(status, error, fields = {}) {
    super(error);
    this.status = status;
    this.fields = fields;
  }
}

const present = (value) => value !== undefined && value !== null && String(value).trim() !== '';
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phone = /^[+()\d][+()\d\s-]{6,19}$/;
const date = /^\d{4}-\d{2}-\d{2}$/;
const integer = /^\d+$/;

function check(body, specs) {
  const fields = {};
  for (const [name, spec] of Object.entries(specs)) {
    const value = body[name];
    if (spec.required && !present(value)) {
      fields[name] = `${spec.label || name} is required`;
      continue;
    }
    if (!present(value)) continue;
    if (spec.type === 'email' && !email.test(String(value))) fields[name] = 'Enter a valid email address';
    if (spec.type === 'phone' && !phone.test(String(value))) fields[name] = 'Enter a valid phone number';
    if (spec.type === 'date' && (!date.test(String(value)) || Number.isNaN(Date.parse(`${value}T00:00:00Z`)))) {
      fields[name] = 'Use a valid date in YYYY-MM-DD format';
    }
    if (spec.type === 'id' && (!integer.test(String(value)) || Number(value) < 1)) fields[name] = 'Select a valid value';
    if (spec.type === 'number') {
      const n = Number(value);
      if (!Number.isFinite(n)) fields[name] = 'Enter a valid number';
      else if (spec.min !== undefined && n < spec.min) fields[name] = `Must be at least ${spec.min}`;
      else if (spec.max !== undefined && n > spec.max) fields[name] = `Must be at most ${spec.max}`;
      else if (spec.integer && !Number.isInteger(n)) fields[name] = 'Must be a whole number';
    }
    if (spec.enum && !spec.enum.includes(String(value))) fields[name] = `Must be one of: ${spec.enum.join(', ')}`;
  }
  return fields;
}

const ids = (...names) => Object.fromEntries(names.map((name) => [name, { required: true, type: 'id' }]));
const required = (...names) => Object.fromEntries(names.map((name) => [name, { required: true }]));

function bodyRules(domain, path, method, body) {
  const create = method === 'POST';
  const rules = {};
  if (domain === 'students') Object.assign(rules, create ? required('name', 'email', 'admission_no') : {}, {
    email: { required: create, type: 'email' }, phone: { type: 'phone' }, guardian_email: { type: 'email' },
    guardian_phone: { type: 'phone' }, class_id: { type: 'id' }, section_id: { type: 'id' },
    roll_no: { type: 'number', min: 1, integer: true }, dob: { type: 'date' }, admission_date: { type: 'date' },
    gender: { enum: ['female', 'male', 'other'] }, status: { enum: ['active', 'alumni', 'withdrawn'] }, father_email: { type: 'email' }, mother_email: { type: 'email' }, father_phone: { type: 'phone' }, mother_phone: { type: 'phone' }, tc_date: { type: 'date' },
  });
  if (domain === 'staff') Object.assign(rules, create ? required('name', 'email', 'employee_id') : {}, {
    email: { required: create, type: 'email' }, phone: { type: 'phone' },
    role: { enum: ['admin', 'teacher', 'accountant', 'librarian', 'transport'] },
    joining_date: { type: 'date' }, salary: { type: 'number', min: 0 },
    status: { enum: ['active', 'on_leave', 'resigned'] },
  });
  if (domain === 'academics') {
    if (path.includes('sections')) Object.assign(rules, required('name'), {
      capacity: { required: true, type: 'number', min: 1, integer: true }, class_teacher_id: { type: 'id' },
    });
    if (path.includes('subjects') && !path.includes('class-subjects') && !path.includes('allotments')) Object.assign(rules, required('name'), {
      kind: { enum: ['core', 'elective', 'language'] },
    });
    if (path.includes('class-subjects') || path.includes('allotments')) {
      if (create) {
        Object.assign(rules, ids('class_id', 'subject_id'), { teacher_id: { type: 'id' } });
      } else {
        Object.assign(rules, { class_id: { type: 'id' }, subject_id: { type: 'id' }, teacher_id: { type: 'id' } });
      }
    }
  }
  if (domain === 'admissions') {
    if (create) Object.assign(rules, required('child_name'));
    Object.assign(rules, {
      dob: { type: 'date' }, gender: { enum: ['female', 'male', 'other'] }, phone: { type: 'phone' },
      email: { type: 'email' }, status: { enum: ['new', 'contacted', 'scheduled', 'offered', 'admitted', 'waitlisted', 'rejected'] },
    });
  }
  if (domain === 'attendance' && (path.includes('sync') || path.includes('staff') || path.includes('biometric'))) {
    return {};
  }
  if (domain === 'attendance') Object.assign(rules, {
    date: { required: true, type: 'date' },
  });
  if (domain === 'timetable' && path.includes('generate')) {
    return ids('class_id', 'section_id');
  }
  if (domain === 'timetable' && path.includes('substitutions')) {
    return {
      date: { required: true, type: 'date' },
      period_id: { required: true, type: 'id' },
      original_teacher_id: { required: true, type: 'id' },
      substitute_teacher_id: { required: true, type: 'id' },
      class_id: { required: true, type: 'id' },
      section_id: { required: true, type: 'id' },
    };
  }
  if (domain === 'timetable') {
    if (create) {
      Object.assign(rules, ids('class_id', 'section_id', 'period_id'), {
        day_of_week: { required: true, type: 'number', min: 1, max: 7, integer: true },
      });
    } else {
      Object.assign(rules, {
        class_id: { type: 'id' },
        section_id: { type: 'id' },
        period_id: { type: 'id' },
        day_of_week: { type: 'number', min: 1, max: 7, integer: true },
      });
    }
    Object.assign(rules, {
      subject_id: { type: 'id' },
      teacher_id: { type: 'id' },
    });
  }
  if (domain === 'exams' && path.endsWith('/marks')) return rules;
  if (domain === 'exams') Object.assign(rules, required('name'), {
    start_date: { type: 'date' }, end_date: { type: 'date' },
    status: { enum: ['scheduled', 'ongoing', 'completed'] },
  });
  if (domain === 'homework' && path.endsWith('/submit')) Object.assign(rules, { student_id: { type: 'id' }, submission_text: { type: 'string' }, attachment_url: { type: 'string' } });
  else if (domain === 'homework' && path.endsWith('/grade')) Object.assign(rules, { submission_id: { type: 'id' }, score: { type: 'number' }, remarks: { type: 'string' } });
  else if (domain === 'homework') {
    if (create) {
      Object.assign(rules, ids('class_id', 'subject_id'), {
        title: { required: true }, section_id: { type: 'id' }, teacher_id: { type: 'id' }, due_date: { type: 'date' },
      });
    } else {
      Object.assign(rules, {
        class_id: { type: 'id' }, subject_id: { type: 'id' }, section_id: { type: 'id' }, teacher_id: { type: 'id' }, due_date: { type: 'date' },
      });
    }
  }
  if (domain === 'fees' && path === '/pay') Object.assign(rules, ids('invoice_id'), {
    amount: { required: true, type: 'number', min: 0.01 },
    method: { enum: ['cash', 'upi', 'card', 'bank', 'online'] },
  });
  if (domain === 'fees' && path.includes('/invoices/')) Object.assign(rules, {
    amount: { type: 'number', min: 0.01 }, due_date: { type: 'date' },
    status: { enum: ['pending', 'paid', 'partial', 'overdue'] },
  });
  if (domain === 'fees' && (path.includes('/structures') || path.includes('/structure'))) {
    Object.assign(rules, create ? ids('class_id') : {}, {
      class_id: { type: 'id' }, fee_head_id: { type: 'id' },
      amount: { required: create, type: 'number', min: 0.01 },
    });
  }
  if (domain === 'fees' && path === '/heads') {
    Object.assign(rules, create ? required('name') : {}, {
      frequency: { enum: ['term', 'monthly', 'annual', 'one_time', 'quarterly'] },
    });
  }
  if (domain === 'fees' && path === '/generate') {
    Object.assign(rules, ids('class_id'), {
      fee_head_id: { type: 'id' },
      due_date: { required: true, type: 'date' },
      amount: { type: 'number', min: 0.01 },
    });
  }
  if (domain === 'library' && path.includes('/books')) Object.assign(rules, create ? required('title') : {}, {
    copies: { type: 'number', min: 0, integer: true },
    available: { type: 'number', min: 0, integer: true },
  });
  if (domain === 'library' && path === '/issue') Object.assign(rules, ids('book_id', 'student_id'), {
    due_date: { required: true, type: 'date' },
  });
  if (domain === 'transport' && path.includes('/vehicles')) Object.assign(rules, {
    number: { type: 'string' }, vehicle_no: { type: 'string' },
    capacity: { type: 'number', min: 1, integer: true }, driver_phone: { type: 'phone' },
  });
  if (domain === 'transport' && (path === '/assign' || path.includes('/assignments/'))) {
    Object.assign(rules, ids('student_id', 'route_id'), { stop_id: { type: 'id' } });
  }
  if (domain === 'hostel' && path.includes('/rooms/')) Object.assign(rules, create ? required('room_no') : {}, {
    capacity: { type: 'number', min: 1, integer: true },
    occupancy: { type: 'number', min: 0, integer: true },
  });
  if (domain === 'hostel' && path.includes('/allocations/')) Object.assign(rules, ids('room_id'), {
    status: { required: true, enum: ['active', 'vacated'] }, from_date: { required: true, type: 'date' },
  });
  if (domain === 'hostel' && path === '/allocate') Object.assign(rules, ids('student_id', 'room_id'));
  if (domain === 'comms' && path.includes('/notices')) Object.assign(rules, create ? required('title') : {}, {
    audience: { enum: ['all', 'staff', 'students', 'parents'] },
  });
  if (domain === 'comms' && path.includes('/events')) Object.assign(rules, create ? required('title') : {});
  if (domain === 'comms' && path === '/messages') Object.assign(rules, ids('to_user_id'), required('body'));
  if (domain === 'campus' && path.includes('/incidents')) Object.assign(rules, ids('student_id'), {
    type: { required: true }, description: { required: true }, occurred_at: { required: true, type: 'date' },
  });
  if (domain === 'campus' && path.includes('/inventory')) {
    if (create) {
      Object.assign(rules, required('name'), {
        quantity: { required: true, type: 'number', min: 0, integer: true },
        reorder_level: { type: 'number', min: 0, integer: true },
      });
    } else {
      Object.assign(rules, {
        quantity: { type: 'number', min: 0, integer: true },
        reorder_level: { type: 'number', min: 0, integer: true },
      });
    }
  }
  if (domain === 'campus' && path.includes('/leaves')) {
    if (create) {
      Object.assign(rules, {
        from_date: { required: true, type: 'date' },
        to_date: { required: true, type: 'date' },
      });
    } else {
      Object.assign(rules, {
        from_date: { type: 'date' },
        to_date: { type: 'date' },
        status: { enum: ['pending', 'approved', 'rejected'] },
      });
    }
  }
  if (domain === 'campus' && path.includes('/certificates')) Object.assign(rules, create ? ids('student_id') : {}, {
    type: { required: create }, issued_on: { type: 'date' },
  });
  if (domain === 'settings') Object.assign(rules, required('name'), {
    email: { type: 'email' }, phone: { type: 'phone' },
  });
  if (domain === 'io') Object.assign(rules, { csv: { required: true } });
  return rules;
}

function validateComplex(domain, path, body, fields) {
  if (domain === 'attendance' && path === '/mark') {
    if (!Array.isArray(body.entries) || body.entries.length === 0) fields.entries = 'Provide at least one attendance entry';
    else body.entries.forEach((e, i) => Object.assign(fields, prefix(check(e, {
      student_id: { required: true, type: 'id' },
      status: { required: true, enum: ['present', 'absent', 'late', 'leave'] },
    }), `entries.${i}`)));
  }
  if (domain === 'exams' && path.endsWith('/marks')) {
    if (!Array.isArray(body.entries) || body.entries.length === 0) fields.entries = 'Provide at least one marks entry';
    else body.entries.forEach((e, i) => {
      const errors = check(e, {
        student_id: { required: true, type: 'id' }, subject_id: { required: true, type: 'id' },
        marks_obtained: { required: true, type: 'number', min: 0 },
        max_marks: { required: true, type: 'number', min: 0.01 },
      });
      if (!errors.marks_obtained && !errors.max_marks && Number(e.marks_obtained) > Number(e.max_marks)) {
        errors.marks_obtained = 'Marks cannot exceed maximum marks';
      }
      Object.assign(fields, prefix(errors, `entries.${i}`));
    });
  }
  if (domain === 'library' && present(body.available) && present(body.copies) && Number(body.available) > Number(body.copies)) {
    fields.available = 'Available copies cannot exceed total copies';
  }
  if (domain === 'hostel' && path.includes('/rooms/') && Number(body.occupancy) > Number(body.capacity)) {
    fields.occupancy = 'Occupancy cannot exceed room capacity';
  }
  const ranges = [
    domain === 'exams' && ['start_date', 'end_date'],
    domain === 'comms' && path.includes('/events') && ['start_at', 'end_at'],
    domain === 'campus' && path.includes('/leaves') && ['from_date', 'to_date'],
  ].filter(Boolean);
  for (const [from, to] of ranges) {
    if (present(body[from]) && present(body[to]) && new Date(body[to]) < new Date(body[from])) fields[to] = 'End date must be on or after start date';
  }
}

function prefix(fields, base) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [`${base}.${key}`, value]));
}

async function validateRequest(domain, path, method, req) {
  const body = req.body || {};
  const fields = check(body, bodyRules(domain, path, method, body));
  validateComplex(domain, path, body, fields);
  if (!Object.keys(fields).length && present(body.class_id) && present(body.section_id)
    && ['students', 'timetable', 'homework'].includes(domain)) {
    const section = (await query('SELECT id FROM sections WHERE id = ? AND class_id = ?', [
      body.section_id, body.class_id,
    ]))[0];
    if (!section) fields.section_id = 'Select a section belonging to the selected class';
  }
  if (!Object.keys(fields).length && domain === 'transport' && present(body.route_id) && present(body.stop_id)) {
    const stop = (await query('SELECT id FROM route_stops WHERE id = ? AND route_id = ?', [
      body.stop_id, body.route_id,
    ]))[0];
    if (!stop) fields.stop_id = 'Select a stop belonging to the selected route';
  }
  if (Object.keys(fields).length) throw new HttpError(400, 'Validation failed', fields);
}

const wrap = (handler) => typeof handler !== 'function' ? handler : function wrapped(req, res, next) {
  try {
    Promise.resolve(handler(req, res, next)).catch(next);
  } catch (error) {
    next(error);
  }
};

export function validatedRouter(domain) {
  const router = Router();
  const getRegister = router.get.bind(router);
  router.get = (path, ...handlers) => getRegister(path, ...handlers.map(wrap));
  for (const method of ['post', 'put', 'patch', 'delete']) {
    const register = router[method].bind(router);
    router[method] = (path, ...handlers) => {
      const normalizeErrors = (_req, res, next) => {
        const sendJson = res.json.bind(res);
        res.json = (body) => sendJson(
          res.statusCode >= 400 && body?.error && body.fields === undefined ? { ...body, fields: {} } : body
        );
        next();
      };
      const validation = (req, _res, next) => {
        Promise.resolve(validateRequest(domain, path, method.toUpperCase(), req)).then(() => next(), next);
      };
      const finalHandler = handlers.pop();
      return register(path, normalizeErrors, ...handlers.map(wrap), validation, wrap(finalHandler));
    };
  }
  return router;
}

export function validateCsvRows(resource, rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new HttpError(400, 'Validation failed', { csv: 'CSV must include a header and at least one data row' });
  }
  const schemas = {
    students: {
      admission_no: { required: true }, name: { required: true }, email: { type: 'email' },
      phone: { type: 'phone' }, dob: { type: 'date' }, gender: { enum: ['female', 'male', 'other'] },
      status: { enum: ['active', 'alumni', 'withdrawn'] },
    },
    staff: {
      employee_id: { required: true }, name: { required: true }, email: { required: true, type: 'email' },
      phone: { type: 'phone' }, salary: { type: 'number', min: 0 },
      role: { enum: ['admin', 'teacher', 'accountant', 'librarian', 'transport'] },
      status: { enum: ['active', 'on_leave', 'resigned'] },
    },
    admissions: {
      child_name: { required: true }, dob: { type: 'date' }, email: { type: 'email' }, phone: { type: 'phone' },
      gender: { enum: ['female', 'male', 'other'] },
      status: { enum: ['new', 'contacted', 'scheduled', 'offered', 'admitted', 'waitlisted', 'rejected'] },
    },
    attendance: {
      admission_no: { required: true }, attend_date: { required: true, type: 'date' },
      status: { required: true, enum: ['present', 'absent', 'late', 'leave'] },
    },
    homework: {
      class_name: { required: true }, subject_name: { required: true }, title: { required: true },
      due_date: { type: 'date' },
    },
    fees: {
      admission_no: { required: true }, head: { required: true },
      amount: { required: true, type: 'number', min: 0.01 }, due_date: { type: 'date' },
      status: { enum: ['pending', 'paid', 'partial', 'overdue'] },
    },
    library: {
      title: { required: true }, copies: { required: true, type: 'number', min: 0, integer: true },
      available: { type: 'number', min: 0, integer: true },
    },
    transport: {
      admission_no: { required: true }, route_name: { required: true },
    },
    hostel: {
      admission_no: { required: true }, hostel_name: { required: true }, room_no: { required: true },
      from_date: { type: 'date' }, status: { enum: ['active', 'vacated'] },
    },
    notices: {
      title: { required: true }, audience: { enum: ['all', 'staff', 'students', 'parents'] },
    },
    events: { title: { required: true } },
    discipline: {
      admission_no: { required: true }, type: { required: true }, description: { required: true },
      occurred_at: { type: 'date' },
    },
    inventory: {
      name: { required: true }, quantity: { type: 'number', min: 0, integer: true },
      reorder_level: { type: 'number', min: 0, integer: true },
    },
    leaves: {
      from_date: { required: true, type: 'date' }, to_date: { required: true, type: 'date' },
      status: { enum: ['pending', 'approved', 'rejected'] },
    },
    certificates: {
      admission_no: { required: true }, type: { required: true }, issued_on: { type: 'date' },
    },
    academics: { class_name: { required: true }, subject_name: { required: true } },
    exams: {
      exam_name: { required: true }, admission_no: { required: true }, subject_name: { required: true },
      marks_obtained: { required: true, type: 'number', min: 0 },
      max_marks: { required: true, type: 'number', min: 0.01 },
    },
    timetable: {
      class_name: { required: true }, section_name: { required: true }, period_name: { required: true },
      day_of_week: { required: true, type: 'number', min: 1, max: 7, integer: true },
    },
    settings: { name: { required: true }, email: { type: 'email' }, phone: { type: 'phone' } },
  };
  const schema = schemas[resource];
  if (!schema) {
    if (resource === 'messages') throw new HttpError(400, 'Messages cannot be imported', { csv: 'Import is not supported for messages' });
    return;
  }
  const fields = {};
  rows.forEach((row, index) => {
    const errors = check(row, schema);
    if (resource === 'exams' && !errors.marks_obtained && !errors.max_marks
      && Number(row.marks_obtained) > Number(row.max_marks)) {
      errors.marks_obtained = 'Marks cannot exceed maximum marks';
    }
    if (resource === 'library' && present(row.available) && present(row.copies)
      && Number(row.available) > Number(row.copies)) {
      errors.available = 'Available copies cannot exceed total copies';
    }
    if (resource === 'leaves' && present(row.from_date) && present(row.to_date)
      && new Date(row.to_date) < new Date(row.from_date)) {
      errors.to_date = 'End date must be on or after start date';
    }
    Object.assign(fields, prefix(errors, `rows.${index + 2}`));
  });
  if (Object.keys(fields).length) throw new HttpError(400, 'CSV validation failed', fields);
}

export function errorResponse(error) {
  if (error instanceof HttpError) return { status: error.status, body: { error: error.message, fields: error.fields } };
  const code = error?.code;
  const message = error?.sqlMessage || error?.message || '';
  if (code === 'ER_DUP_ENTRY') {
    const key = message.match(/for key ['`](?:[^.'`]+\.)?([^'`]+)['`]/)?.[1] || 'value';
    const field = key.replace(/^uniq_/, '').replace(/_UNIQUE$/, '').replace(/^(users_|students_|staff_)/, '');
    return { status: 409, body: { error: 'A record with this value already exists', fields: { [field]: 'This value is already in use' } } };
  }
  if (code === 'ER_NO_REFERENCED_ROW_2' || code === 'ER_ROW_IS_REFERENCED_2') {
    const field = message.match(/FOREIGN KEY \(`([^`]+)`\)/)?.[1] || 'relation';
    return { status: 400, body: { error: 'Related record is invalid', fields: { [field]: code === 'ER_ROW_IS_REFERENCED_2' ? 'This record is still in use' : 'Select an existing record' } } };
  }
  if (code === 'ER_BAD_NULL_ERROR') {
    const field = message.match(/Column '([^']+)'/)?.[1] || 'value';
    return { status: 400, body: { error: 'Required value missing', fields: { [field]: 'This field is required' } } };
  }
  if (code === 'WARN_DATA_TRUNCATED' || code === 'ER_TRUNCATED_WRONG_VALUE' || code === 'ER_DATA_TOO_LONG') {
    const field = message.match(/column ['`]([^'`]+)['`]/i)?.[1] || 'value';
    return { status: 400, body: { error: 'Invalid field value', fields: { [field]: 'Enter a valid value' } } };
  }
  return { status: 500, body: { error: 'Server error', fields: {} } };
}
