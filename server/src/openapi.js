export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Hinok School OS · API Explorer',
    version: '1.0.0',
    description: `### Enterprise School Information System & Cloud OS API
Welcome to the interactive **Hinok School OS REST API Explorer**.

#### 🔑 Authentication
All private endpoints require a Bearer JWT Token in the **Authorization** header:
\`Authorization: Bearer <your_jwt_token>\`

Use \`POST /api/auth/login\` with demo credentials:
* **Admin**: \`admin@hinok.school\` / \`hinok123\`
* **Teacher**: \`deepa.nair@hinok.school\` / \`hinok123\`
* **Student**: \`aanya.nair@hinok.school\` / \`hinok123\`
* **Parent**: \`parent@hinok.school\` / \`hinok123\`
* **Accountant**: \`accounts@hinok.school\` / \`hinok123\`
`,
    contact: {
      name: 'Hinok Engineering Team',
      url: 'https://hinok.school',
    },
  },
  servers: [
    {
      url: '/api',
      description: 'Active API Gateway',
    },
  ],
  tags: [
    { name: 'Auth & Identity', description: 'User login, profile, role switching, and self/admin password reset' },
    { name: 'Public Info', description: 'Institutional identity, branding, crest, motto, and academic year' },
    { name: 'Academics', description: 'Classes, sections, subjects, and curriculum allotment mapping' },
    { name: 'Students', description: 'Student admission, 360 profile, term report card, and parents directory' },
    { name: 'Faculty & Staff', description: 'Staff directory, payroll classifications, teaching assignments, and granular permissions' },
    { name: 'Admissions CRM', description: 'Admissions enquiry pipeline, lead stages, and conversion tracking' },
    { name: 'Attendance & Biometrics', description: 'Student daily registers, staff biometric logs, sync, and punch simulation' },
    { name: 'Timetable & Scheduling', description: 'Bell schedule periods, class timetables, and auto-generation grid' },
    { name: 'Examinations & Gradebook', description: 'Assessment schedules, tabulation sheet, and marks recording' },
    { name: 'Homework & Tasks', description: 'Assignments, instructions, and student response submissions' },
    { name: 'Finance & Fees', description: 'Fee ledger heads, structure schedules, invoices, payments, and receipts' },
    { name: 'Campus: Transport', description: 'Fleet vehicles, GPS bus routes, stops, and student rider assignments' },
    { name: 'Campus: Hostel', description: 'Hostel buildings, room occupancy grid, and boarder bed allocations' },
    { name: 'Campus: Inventory', description: 'Asset items, low stock alerts, consumption, and replenishment' },
    { name: 'Campus: Library', description: 'Books catalog, active issues, lending statistics, and returns' },
    { name: 'Community: Comms', description: 'Circular notices, academic calendar events, direct messages, and broadcasts' },
    { name: 'Campus: Discipline & Leaves', description: 'Student incidents, merit points, staff/student leaves, and certificates' },
    { name: 'Institutional Settings', description: 'School legal identity, crest logo upload, affiliation, and academic years' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT token obtained from POST /auth/login',
      },
    },
    schemas: {
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'admin@hinok.school' },
          password: { type: 'string', example: 'hinok123' },
        },
      },
      ChangePasswordRequest: {
        type: 'object',
        required: ['old_password', 'new_password'],
        properties: {
          old_password: { type: 'string', example: 'hinok123' },
          new_password: { type: 'string', example: 'hinokNewPass!456' },
        },
      },
      AdminResetPasswordRequest: {
        type: 'object',
        required: ['user_id', 'new_password'],
        properties: {
          user_id: { type: 'integer', example: 5 },
          new_password: { type: 'string', example: 'hinok123' },
        },
      },
      StudentAdmissionRequest: {
        type: 'object',
        required: ['name', 'admission_no', 'class_id', 'section_id', 'dob', 'gender'],
        properties: {
          name: { type: 'string', example: 'Aarav Sharma' },
          admission_no: { type: 'string', example: 'ADM-2026-901' },
          class_id: { type: 'integer', example: 1 },
          section_id: { type: 'integer', example: 1 },
          dob: { type: 'string', format: 'date', example: '2012-05-14' },
          gender: { type: 'string', enum: ['male', 'female', 'other'], example: 'male' },
          email: { type: 'string', example: 'aarav.sharma@hinok.school' },
          guardian_name: { type: 'string', example: 'Vikram Sharma' },
          guardian_phone: { type: 'string', example: '+91 98765 43210' },
          guardian_email: { type: 'string', example: 'vikram.sharma@gmail.com' },
          guardian_relation: { type: 'string', example: 'Father' },
        },
      },
      AttendanceMarkRequest: {
        type: 'object',
        required: ['date', 'entries'],
        properties: {
          date: { type: 'string', format: 'date', example: '2026-08-21' },
          entries: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                student_id: { type: 'integer', example: 1 },
                status: { type: 'string', enum: ['present', 'absent', 'late', 'half_day'], example: 'present' },
                remarks: { type: 'string', example: 'On time' },
              },
            },
          },
        },
      },
      FeeCollectionRequest: {
        type: 'object',
        required: ['invoice_id', 'amount', 'method'],
        properties: {
          invoice_id: { type: 'integer', example: 2 },
          amount: { type: 'number', example: 25000 },
          method: { type: 'string', enum: ['cash', 'card', 'upi', 'bank_transfer', 'cheque'], example: 'upi' },
          reference_no: { type: 'string', example: 'UPI-987654321' },
          remarks: { type: 'string', example: 'Q1 Tuition & Transport fee receipt' },
        },
      },
      SchoolSettingsUpdate: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Hinok International Academy' },
          motto: { type: 'string', example: 'Rooted learning. Quiet excellence.' },
          address: { type: 'string', example: 'Survey No 35/1A, Off Bellary Road' },
          city: { type: 'string', example: 'Bengaluru, Karnataka' },
          phone: { type: 'string', example: '+91 80 2987 6543' },
          email: { type: 'string', example: 'principal@hinok.school' },
          affiliation: { type: 'string', example: 'CBSE' },
          principal: { type: 'string', example: 'Dr. Sunita Rao, M.Ed, Ph.D.' },
          logo_url: { type: 'string', example: 'data:image/png;base64,...' },
        },
      },
    },
  },
  security: [
    {
      bearerAuth: [],
    },
  ],
  paths: {
    '/public/info': {
      get: {
        tags: ['Public Info'],
        summary: 'Get Public School Profile & Branding',
        description: 'Returns tenant school name, emblem crest logo, affiliation, and academic year without authentication.',
        security: [],
        responses: {
          200: { description: 'School public branding information' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth & Identity'],
        summary: 'Sign In / Authenticate User',
        description: 'Authenticates user with email and password, returning JWT access token and user profile details.',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: {
          200: { description: 'Authenticated successfully with token' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth & Identity'],
        summary: 'Get Active User Profile',
        description: 'Returns the currently signed-in user profile, role, and permissions.',
        responses: {
          200: { description: 'User profile object' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/auth/change-password': {
      post: {
        tags: ['Auth & Identity'],
        summary: 'Self-Service Change Password',
        description: 'Allows logged-in users (Admins, Teachers, Students, Parents) to change their password.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ChangePasswordRequest' } } },
        },
        responses: {
          200: { description: 'Password changed successfully' },
        },
      },
    },
    '/auth/admin-reset-password': {
      post: {
        tags: ['Auth & Identity'],
        summary: 'Privileged Reset Password for User',
        description: 'Allows Admins and privileged staff to reset any student, parent, or faculty member password.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminResetPasswordRequest' } } },
        },
        responses: {
          200: { description: 'Password reset successfully' },
        },
      },
    },
    '/students': {
      get: {
        tags: ['Students'],
        summary: 'List Students Directory',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Search keywords' },
          { name: 'class_id', in: 'query', schema: { type: 'integer' }, description: 'Filter by class grade ID' },
          { name: 'section_id', in: 'query', schema: { type: 'integer' }, description: 'Filter by section ID' },
        ],
        responses: {
          200: { description: 'List of student records' },
        },
      },
      post: {
        tags: ['Students'],
        summary: 'Admit New Student',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/StudentAdmissionRequest' } } },
        },
        responses: {
          201: { description: 'Student admitted successfully' },
        },
      },
    },
    '/students/parents': {
      get: {
        tags: ['Students'],
        summary: 'Parents & Guardians Directory by Class',
        description: 'Returns list of guardians joined with student wards, class, section, phone, and portal login account.',
        parameters: [
          { name: 'class_id', in: 'query', schema: { type: 'integer' } },
          { name: 'section_id', in: 'query', schema: { type: 'integer' } },
          { name: 'q', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Parents and guardians list' },
        },
      },
    },
    '/students/{id}': {
      get: {
        tags: ['Students'],
        summary: 'Get Student 360 Profile',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Full student profile data' },
        },
      },
      put: {
        tags: ['Students'],
        summary: 'Update Student Profile',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Updated successfully' },
        },
      },
    },
    '/staff': {
      get: {
        tags: ['Faculty & Staff'],
        summary: 'List Faculty & Staff Members',
        responses: {
          200: { description: 'Staff directory with masked salary for non-admins' },
        },
      },
      post: {
        tags: ['Faculty & Staff'],
        summary: 'Onboard New Staff Member',
        responses: {
          201: { description: 'Created staff member' },
        },
      },
    },
    '/staff/me': {
      get: {
        tags: ['Faculty & Staff'],
        summary: 'Get Current Teacher Teaching Assignments',
        description: 'Returns the logged-in teacher homeroom section, taught subjects, and effective permissions.',
        responses: {
          200: { description: 'Current teacher details' },
        },
      },
    },
    '/staff/{id}/permissions': {
      put: {
        tags: ['Faculty & Staff'],
        summary: 'Update Individual Security & Permission Overrides',
        description: 'Admin endpoint to configure granular permission overrides and attendance section authorization.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Permissions updated successfully' },
        },
      },
    },
    '/attendance': {
      get: {
        tags: ['Attendance & Biometrics'],
        summary: 'Daily Student Attendance Register',
        parameters: [
          { name: 'date', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'class_id', in: 'query', schema: { type: 'integer' } },
          { name: 'section_id', in: 'query', schema: { type: 'integer' } },
        ],
        responses: {
          200: { description: 'Attendance logs' },
        },
      },
    },
    '/attendance/mark': {
      post: {
        tags: ['Attendance & Biometrics'],
        summary: 'Mark Batch Student Attendance',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AttendanceMarkRequest' } } },
        },
        responses: {
          200: { description: 'Attendance saved successfully' },
        },
      },
    },
    '/attendance/authorized-sections': {
      get: {
        tags: ['Attendance & Biometrics'],
        summary: 'Get Current Teacher Authorized Attendance Sections',
        responses: {
          200: { description: 'List of authorized section IDs or is_all: true' },
        },
      },
    },
    '/attendance/biometric/sync': {
      post: {
        tags: ['Attendance & Biometrics'],
        summary: 'Sync Biometric Terminal Punches',
        responses: {
          200: { description: 'Biometric punches synchronized' },
        },
      },
    },
    '/timetable': {
      get: {
        tags: ['Timetable & Scheduling'],
        summary: 'Get Class or Teacher Timetable Grid',
        parameters: [
          { name: 'class_id', in: 'query', schema: { type: 'integer' } },
          { name: 'section_id', in: 'query', schema: { type: 'integer' } },
          { name: 'teacher_id', in: 'query', schema: { type: 'integer' } },
        ],
        responses: {
          200: { description: 'Timetable slots' },
        },
      },
    },
    '/exams': {
      get: {
        tags: ['Examinations & Gradebook'],
        summary: 'List Examinations',
        responses: { 200: { description: 'Exams list' } },
      },
    },
    '/exams/{id}/marks': {
      get: {
        tags: ['Examinations & Gradebook'],
        summary: 'Get Tabulation Sheet for Assessment',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Marks tabulation sheet' } },
      },
      post: {
        tags: ['Examinations & Gradebook'],
        summary: 'Record Tabulation Marks',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Marks recorded' } },
      },
    },
    '/fees/invoices': {
      get: {
        tags: ['Finance & Fees'],
        summary: 'List Student Fee Invoices',
        responses: { 200: { description: 'Fee invoices ledger' } },
      },
    },
    '/fees/pay': {
      post: {
        tags: ['Finance & Fees'],
        summary: 'Collect Fee Payment Receipt',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/FeeCollectionRequest' } } },
        },
        responses: { 200: { description: 'Payment collected successfully' } },
      },
    },
    '/settings/school': {
      get: {
        tags: ['Institutional Settings'],
        summary: 'Get School Profile & Academic Years',
        responses: { 200: { description: 'School profile details' } },
      },
      put: {
        tags: ['Institutional Settings'],
        summary: 'Update School Identity & Crest Logo',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/SchoolSettingsUpdate' } } },
        },
        responses: { 200: { description: 'School settings updated' } },
      },
    },
  },
};
