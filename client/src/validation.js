const REQUIRED_BY_FORM = {
  'Sign in': ['email', 'password'],
  'Admit student': ['full_name', 'email', 'admission_no', 'class', 'section'],
  'Add staff': ['name', 'email', 'employee_id', 'department', 'designation'],
  'New enquiry': ['child', 'applying_class', 'parent', 'phone'],
  'Edit enquiry': ['child', 'class', 'parent', 'phone'],
  'New assignment': ['title', 'due', 'class', 'subject', 'details'],
  'Edit assignment': ['title', 'due', 'class', 'subject', 'details'],
  'Add book': ['title', 'author', 'category', 'copies'],
  'Edit book': ['title', 'author', 'category', 'copies', 'available'],
  'Issue book': ['student', 'due_date'],
  'Collect payment': ['method'],
  'Publish notice': ['title', 'audience', 'body'],
  'Edit notice': ['title', 'audience', 'body'],
  'Log incident': ['student', 'type', 'description', 'date'],
  'Edit incident': ['student', 'type', 'description', 'date'],
  'Leave application': ['from', 'to', 'reason'],
  'Edit leave': ['from', 'to', 'reason', 'status'],
  'Issue certificate': ['student', 'type'],
  'Edit certificate': ['type', 'issued_on'],
  'Edit student': ['name', 'email', 'class', 'section'],
  'Edit staff': ['name', 'email', 'department', 'designation'],
  'Edit invoice': ['amount', 'due_date', 'status'],
  'New event': ['title', 'kind', 'start', 'end'],
  'Edit event': ['title', 'kind', 'start', 'end'],
  'Add inventory item': ['name', 'category', 'quantity', 'unit', 'reorder_level'],
  'Edit inventory item': ['name', 'category', 'quantity', 'unit', 'reorder_level'],
  'Add vehicle': ['number', 'type', 'capacity', 'driver', 'driver_phone'],
  'Edit vehicle': ['number', 'type', 'capacity', 'driver', 'driver_phone'],
  'Edit exam': ['name', 'term', 'start', 'end', 'status'],
  'Edit section': ['section', 'capacity'],
  'Edit room': ['room_no', 'capacity', 'occupancy'],
  'Edit allocation': ['room', 'from', 'status'],
  'Edit allotment': ['class', 'subject'],
  'Edit rider': ['student', 'route'],
  'Add timetable slot': ['class', 'section', 'day', 'period'],
  'Edit timetable slot': ['class', 'section', 'day', 'period'],
  'School settings': ['name', 'address', 'city', 'phone', 'email', 'affiliation', 'principal'],
  Compose: ['to', 'subject', 'message'],
};

const POSITIVE_FIELDS = new Set(['copies', 'capacity', 'amount']);
const NON_NEGATIVE_FIELDS = new Set([
  'salary', 'quantity', 'reorder_level', 'available', 'occupancy', 'roll',
]);

export function fieldName(label = '') {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function valueOf(values, ...names) {
  for (const name of names) {
    if (values[name] !== undefined) return String(values[name]).trim();
  }
  return '';
}

function validDate(value) {
  return value && !Number.isNaN(Date.parse(value.replace(' ', 'T')));
}

export function validateFormElement(form, extraValidate) {
  const values = Object.fromEntries(new FormData(form).entries());
  const errors = {};
  const card = form.closest('.card');
  const formTitle = form.querySelector('h1')?.textContent?.trim()
    || card?.querySelector('h3')?.textContent?.trim()
    || card?.previousElementSibling?.querySelector('h1')?.textContent?.trim()
    || '';
  const requiredFields = new Set(REQUIRED_BY_FORM[formTitle] || []);

  for (const element of form.elements) {
    if (!element.name || element.disabled || element.type === 'submit') continue;
    const name = element.name;
    const value = String(element.value ?? '').trim();
    const label = element.dataset.label || name.replaceAll('_', ' ');

    if ((requiredFields.has(name) || element.dataset.required === 'true' || element.required) && !value) {
      errors[name] = `${label} is required.`;
      continue;
    }
    if (!value) continue;

    if (name.includes('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors[name] = 'Enter a valid email address.';
    } else if (name.includes('phone') && !/^\+?[0-9][0-9\s-]{6,14}$/.test(value)) {
      errors[name] = 'Enter a valid 7–15 digit phone number.';
    } else if ((POSITIVE_FIELDS.has(name) || NON_NEGATIVE_FIELDS.has(name)) && !Number.isFinite(Number(value))) {
      errors[name] = `${label} must be a number.`;
    } else if (POSITIVE_FIELDS.has(name) && Number(value) <= 0) {
      errors[name] = `${label} must be greater than zero.`;
    } else if (NON_NEGATIVE_FIELDS.has(name) && Number(value) < 0) {
      errors[name] = `${label} cannot be negative.`;
    }
  }

  const from = valueOf(values, 'from');
  const to = valueOf(values, 'to');
  if (from && to && validDate(from) && validDate(to) && Date.parse(to) < Date.parse(from)) {
    errors.to = 'To date cannot be before from date.';
  }

  const start = valueOf(values, 'start');
  const end = valueOf(values, 'end');
  if (start && !validDate(start)) errors.start = 'Enter a valid start date and time.';
  if (end && !validDate(end)) errors.end = 'Enter a valid end date and time.';
  if (start && end && validDate(start) && validDate(end) && Date.parse(end.replace(' ', 'T')) < Date.parse(start.replace(' ', 'T'))) {
    errors.end = 'End cannot be before start.';
  }

  const copies = Number(valueOf(values, 'copies'));
  const available = Number(valueOf(values, 'available'));
  if (valueOf(values, 'copies') && valueOf(values, 'available') && available > copies) {
    errors.available = 'Available copies cannot exceed total copies.';
  }

  const capacity = Number(valueOf(values, 'capacity'));
  const occupancy = Number(valueOf(values, 'occupancy'));
  if (valueOf(values, 'capacity') && valueOf(values, 'occupancy') && occupancy > capacity) {
    errors.occupancy = 'Occupancy cannot exceed room capacity.';
  }

  const method = valueOf(values, 'method');
  if (values.transaction_reference !== undefined && method !== 'cash' && !valueOf(values, 'transaction_reference')) {
    errors.transaction_reference = 'A transaction reference is required for non-cash payments.';
  }

  const classValue = valueOf(values, 'class');
  const section = valueOf(values, 'section');
  if (section && !classValue) errors.class = 'Select a class before selecting a section.';

  const route = valueOf(values, 'route');
  const stop = valueOf(values, 'stop');
  if (stop && !route) errors.route = 'Select a route before selecting a stop.';

  const subject = valueOf(values, 'subject');
  const teacher = valueOf(values, 'teacher');
  if (teacher && !subject) errors.subject = 'Select a subject for the chosen teacher.';

  if (formTitle === 'Issue book' && valueOf(values, 'due_date')) {
    const today = new Date().toISOString().slice(0, 10);
    if (valueOf(values, 'due_date') <= today) errors.due_date = 'Due date must be after today.';
  }

  const customErrors = extraValidate?.(values, form) || {};
  return { ...errors, ...customErrors };
}
