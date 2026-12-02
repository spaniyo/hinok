SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS certificates;
DROP TABLE IF EXISTS leaves;
DROP TABLE IF EXISTS inventory_items;
DROP TABLE IF EXISTS incidents;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS notices;
DROP TABLE IF EXISTS hostel_allocations;
DROP TABLE IF EXISTS hostel_rooms;
DROP TABLE IF EXISTS hostels;
DROP TABLE IF EXISTS student_transport;
DROP TABLE IF EXISTS route_stops;
DROP TABLE IF EXISTS routes;
DROP TABLE IF EXISTS vehicles;
DROP TABLE IF EXISTS book_issues;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS fee_payments;
DROP TABLE IF EXISTS fee_invoices;
DROP TABLE IF EXISTS fee_structures;
DROP TABLE IF EXISTS fee_heads;
DROP TABLE IF EXISTS assignment_submissions;
DROP TABLE IF EXISTS assignments;
DROP TABLE IF EXISTS marks;
DROP TABLE IF EXISTS exam_schedules;
DROP TABLE IF EXISTS exams;
DROP TABLE IF EXISTS timetable;
DROP TABLE IF EXISTS periods;
DROP TABLE IF EXISTS staff_attendance;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS admission_enquiries;
DROP TABLE IF EXISTS class_subjects;
DROP TABLE IF EXISTS guardians;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS staff;
DROP TABLE IF EXISTS sections;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS academic_years;
DROP TABLE IF EXISTS school_settings;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','teacher','student','parent','accountant','librarian','transport') NOT NULL,
  phone VARCHAR(20),
  status ENUM('active','inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE academic_years (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current TINYINT(1) DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE school_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  motto VARCHAR(255),
  address VARCHAR(255),
  city VARCHAR(80),
  phone VARCHAR(30),
  email VARCHAR(160),
  affiliation VARCHAR(80),
  principal VARCHAR(120),
  academic_year_id INT,
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
) ENGINE=InnoDB;

CREATE TABLE classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  grade_level INT NOT NULL,
  sort_order INT NOT NULL
) ENGINE=InnoDB;

CREATE TABLE staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  employee_id VARCHAR(30) NOT NULL UNIQUE,
  department VARCHAR(80),
  designation VARCHAR(80),
  joining_date DATE,
  qualification VARCHAR(160),
  salary DECIMAL(12,2) DEFAULT 0,
  status ENUM('active','on_leave','resigned') DEFAULT 'active',
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE sections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_id INT NOT NULL,
  name VARCHAR(10) NOT NULL,
  capacity INT DEFAULT 40,
  class_teacher_id INT,
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (class_teacher_id) REFERENCES staff(id)
) ENGINE=InnoDB;

CREATE TABLE subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  code VARCHAR(20) NOT NULL,
  kind ENUM('core','elective','language') DEFAULT 'core'
) ENGINE=InnoDB;

CREATE TABLE class_subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_id INT NOT NULL,
  subject_id INT NOT NULL,
  teacher_id INT,
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (teacher_id) REFERENCES staff(id)
) ENGINE=InnoDB;

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  admission_no VARCHAR(30) NOT NULL UNIQUE,
  roll_no INT,
  class_id INT,
  section_id INT,
  dob DATE,
  gender ENUM('female','male','other'),
  blood_group VARCHAR(8),
  category VARCHAR(40),
  address VARCHAR(255),
  city VARCHAR(80),
  state VARCHAR(80),
  pincode VARCHAR(12),
  status ENUM('active','alumni','withdrawn') DEFAULT 'active',
  admission_date DATE,
  medical_notes VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (section_id) REFERENCES sections(id)
) ENGINE=InnoDB;

CREATE TABLE guardians (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  user_id INT,
  name VARCHAR(120) NOT NULL,
  relation VARCHAR(40) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(160),
  occupation VARCHAR(80),
  is_primary TINYINT(1) DEFAULT 0,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE admission_enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  child_name VARCHAR(120) NOT NULL,
  dob DATE,
  gender ENUM('female','male','other'),
  applying_class VARCHAR(40),
  parent_name VARCHAR(120),
  phone VARCHAR(20),
  email VARCHAR(160),
  status ENUM('new','contacted','scheduled','offered','admitted','waitlisted','rejected') DEFAULT 'new',
  source VARCHAR(40),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  attend_date DATE NOT NULL,
  status ENUM('present','absent','late','leave') NOT NULL,
  remarks VARCHAR(160),
  marked_by INT,
  UNIQUE KEY uniq_att (student_id, attend_date),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (marked_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE staff_attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  staff_id INT NOT NULL,
  attend_date DATE NOT NULL,
  status ENUM('present','absent','late','leave') NOT NULL,
  UNIQUE KEY uniq_staff_att (staff_id, attend_date),
  FOREIGN KEY (staff_id) REFERENCES staff(id)
) ENGINE=InnoDB;

CREATE TABLE periods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  sort_order INT NOT NULL
) ENGINE=InnoDB;

CREATE TABLE timetable (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_id INT NOT NULL,
  section_id INT NOT NULL,
  day_of_week TINYINT NOT NULL,
  period_id INT NOT NULL,
  subject_id INT,
  teacher_id INT,
  room VARCHAR(20),
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (section_id) REFERENCES sections(id),
  FOREIGN KEY (period_id) REFERENCES periods(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (teacher_id) REFERENCES staff(id)
) ENGINE=InnoDB;

CREATE TABLE exams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  term VARCHAR(40),
  academic_year_id INT,
  start_date DATE,
  end_date DATE,
  status ENUM('scheduled','ongoing','completed') DEFAULT 'scheduled',
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
) ENGINE=InnoDB;

CREATE TABLE exam_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  exam_id INT NOT NULL,
  class_id INT NOT NULL,
  subject_id INT NOT NULL,
  exam_date DATE,
  max_marks INT DEFAULT 80,
  start_time TIME,
  FOREIGN KEY (exam_id) REFERENCES exams(id),
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id)
) ENGINE=InnoDB;

CREATE TABLE marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  exam_id INT NOT NULL,
  student_id INT NOT NULL,
  subject_id INT NOT NULL,
  marks_obtained DECIMAL(6,2),
  max_marks DECIMAL(6,2) DEFAULT 80,
  grade VARCHAR(8),
  remarks VARCHAR(120),
  UNIQUE KEY uniq_mark (exam_id, student_id, subject_id),
  FOREIGN KEY (exam_id) REFERENCES exams(id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id)
) ENGINE=InnoDB;

CREATE TABLE assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_id INT NOT NULL,
  section_id INT,
  subject_id INT NOT NULL,
  teacher_id INT,
  title VARCHAR(160) NOT NULL,
  description TEXT,
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (section_id) REFERENCES sections(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (teacher_id) REFERENCES staff(id)
) ENGINE=InnoDB;

CREATE TABLE assignment_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assignment_id INT NOT NULL,
  student_id INT NOT NULL,
  submitted_at DATETIME,
  status ENUM('pending','submitted','graded','late') DEFAULT 'pending',
  score DECIMAL(6,2),
  remarks VARCHAR(160),
  UNIQUE KEY uniq_sub (assignment_id, student_id),
  FOREIGN KEY (assignment_id) REFERENCES assignments(id),
  FOREIGN KEY (student_id) REFERENCES students(id)
) ENGINE=InnoDB;

CREATE TABLE fee_heads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  frequency ENUM('monthly','term','annual','one_time') DEFAULT 'term'
) ENGINE=InnoDB;

CREATE TABLE fee_structures (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_id INT NOT NULL,
  fee_head_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  academic_year_id INT,
  FOREIGN KEY (class_id) REFERENCES classes(id),
  FOREIGN KEY (fee_head_id) REFERENCES fee_heads(id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
) ENGINE=InnoDB;

CREATE TABLE fee_invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  fee_head_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  due_date DATE,
  status ENUM('pending','paid','partial','overdue') DEFAULT 'pending',
  academic_year_id INT,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (fee_head_id) REFERENCES fee_heads(id)
) ENGINE=InnoDB;

CREATE TABLE fee_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  method ENUM('cash','upi','card','bank','online') DEFAULT 'upi',
  txn_ref VARCHAR(80),
  paid_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  received_by INT,
  FOREIGN KEY (invoice_id) REFERENCES fee_invoices(id),
  FOREIGN KEY (received_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  author VARCHAR(120),
  isbn VARCHAR(40),
  category VARCHAR(60),
  copies INT DEFAULT 1,
  available INT DEFAULT 1,
  shelf VARCHAR(20)
) ENGINE=InnoDB;

CREATE TABLE book_issues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  book_id INT NOT NULL,
  student_id INT NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE,
  status ENUM('issued','returned','overdue') DEFAULT 'issued',
  fine DECIMAL(8,2) DEFAULT 0,
  FOREIGN KEY (book_id) REFERENCES books(id),
  FOREIGN KEY (student_id) REFERENCES students(id)
) ENGINE=InnoDB;

CREATE TABLE vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  number VARCHAR(30) NOT NULL,
  type VARCHAR(40),
  capacity INT,
  driver_name VARCHAR(120),
  driver_phone VARCHAR(20)
) ENGINE=InnoDB;

CREATE TABLE routes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  vehicle_id INT,
  morning_start TIME,
  evening_start TIME,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
) ENGINE=InnoDB;

CREATE TABLE route_stops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  route_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  pickup_time TIME,
  drop_time TIME,
  fare DECIMAL(8,2) DEFAULT 0,
  sort_order INT DEFAULT 0,
  FOREIGN KEY (route_id) REFERENCES routes(id)
) ENGINE=InnoDB;

CREATE TABLE student_transport (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  route_id INT NOT NULL,
  stop_id INT,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (route_id) REFERENCES routes(id),
  FOREIGN KEY (stop_id) REFERENCES route_stops(id)
) ENGINE=InnoDB;

CREATE TABLE hostels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  kind ENUM('boys','girls') NOT NULL,
  warden VARCHAR(120),
  capacity INT
) ENGINE=InnoDB;

CREATE TABLE hostel_rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hostel_id INT NOT NULL,
  room_no VARCHAR(20) NOT NULL,
  occupancy INT DEFAULT 0,
  capacity INT DEFAULT 4,
  FOREIGN KEY (hostel_id) REFERENCES hostels(id)
) ENGINE=InnoDB;

CREATE TABLE hostel_allocations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  room_id INT NOT NULL,
  from_date DATE,
  status ENUM('active','vacated') DEFAULT 'active',
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (room_id) REFERENCES hostel_rooms(id)
) ENGINE=InnoDB;

CREATE TABLE notices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  body TEXT,
  audience ENUM('all','staff','students','parents') DEFAULT 'all',
  pinned TINYINT(1) DEFAULT 0,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description TEXT,
  start_at DATETIME,
  end_at DATETIME,
  venue VARCHAR(120),
  kind VARCHAR(40)
) ENGINE=InnoDB;

CREATE TABLE incidents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  type VARCHAR(60),
  description TEXT,
  action VARCHAR(160),
  reported_by INT,
  occurred_at DATE,
  FOREIGN KEY (student_id) REFERENCES students(id)
) ENGINE=InnoDB;

CREATE TABLE inventory_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60),
  quantity INT DEFAULT 0,
  unit VARCHAR(20) DEFAULT 'pcs',
  reorder_level INT DEFAULT 5,
  location VARCHAR(80)
) ENGINE=InnoDB;

CREATE TABLE leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  reason VARCHAR(255),
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  approved_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE certificates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  type VARCHAR(60) NOT NULL,
  serial_no VARCHAR(40),
  issued_on DATE,
  remarks VARCHAR(255),
  FOREIGN KEY (student_id) REFERENCES students(id)
) ENGINE=InnoDB;

CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  from_user_id INT NOT NULL,
  to_user_id INT NOT NULL,
  subject VARCHAR(160),
  body TEXT,
  read_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (from_user_id) REFERENCES users(id),
  FOREIGN KEY (to_user_id) REFERENCES users(id)
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
