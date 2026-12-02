import React, { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';

// Lazy-loaded page components for fast initial load
const Login = lazy(() => import('./pages/Login.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Students = lazy(() => import('./pages/Students.jsx'));
const StudentProfile = lazy(() => import('./pages/StudentProfile.jsx'));
const Staff = lazy(() => import('./pages/Staff.jsx'));
const Admissions = lazy(() => import('./pages/Admissions.jsx'));
const Attendance = lazy(() => import('./pages/Attendance.jsx'));
const Timetable = lazy(() => import('./pages/Timetable.jsx'));
const Exams = lazy(() => import('./pages/Exams.jsx'));
const Homework = lazy(() => import('./pages/Homework.jsx'));
const Fees = lazy(() => import('./pages/Fees.jsx'));
const Library = lazy(() => import('./pages/Library.jsx'));
const Transport = lazy(() => import('./pages/Transport.jsx'));
const Hostel = lazy(() => import('./pages/Hostel.jsx'));
const Notices = lazy(() => import('./pages/Notices.jsx'));
const CalendarPage = lazy(() => import('./pages/Calendar.jsx'));
const Messages = lazy(() => import('./pages/Messages.jsx'));
const Discipline = lazy(() => import('./pages/Discipline.jsx'));
const Inventory = lazy(() => import('./pages/Inventory.jsx'));
const Leaves = lazy(() => import('./pages/Leaves.jsx'));
const Certificates = lazy(() => import('./pages/Certificates.jsx'));
const Reports = lazy(() => import('./pages/Reports.jsx'));
const Academics = lazy(() => import('./pages/Academics.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
const SuperAdmin = lazy(() => import('./pages/SuperAdmin.jsx'));
const IdCards = lazy(() => import('./pages/IdCards.jsx'));
const Payroll = lazy(() => import('./pages/Payroll.jsx'));
const Visitors = lazy(() => import('./pages/Visitors.jsx'));

// Lazy-loaded modals/forms
const AdmitStudent = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.AdmitStudent })));
const AddStaff = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.AddStaff })));
const NewEnquiry = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.NewEnquiry })));
const NewAssignment = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.NewAssignment })));
const AddBook = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.AddBook })));
const IssueBook = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.IssueBook })));
const CollectFee = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.CollectFee })));
const PublishNotice = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.PublishNotice })));
const LogIncident = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.LogIncident })));
const ApplyLeave = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.ApplyLeave })));
const IssueCertificate = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.IssueCertificate })));
const PrintCertificate = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.PrintCertificate })));
const PrintAdmissionSlip = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.PrintAdmissionSlip })));
const PrintAdmitCard = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.PrintAdmitCard })));
const PrintReportCard = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.PrintReportCard })));
const MarkAttendance = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.MarkAttendance })));
const EditStudent = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditStudent })));
const EditStaff = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditStaff })));
const EditEnquiry = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditEnquiry })));
const EditAssignment = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditAssignment })));
const EditBook = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditBook })));
const EditInvoice = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditInvoice })));
const EditNotice = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditNotice })));
const NewEvent = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.NewEvent })));
const EditEvent = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditEvent })));
const EditIncident = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditIncident })));
const NewInventory = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.NewInventory })));
const EditInventory = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditInventory })));
const EditLeave = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditLeave })));
const EditCertificate = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditCertificate })));
const NewVehicle = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.NewVehicle })));
const EditVehicle = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditVehicle })));
const EditExam = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditExam })));
const EditMarks = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditMarks })));
const EditSection = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditSection })));
const EditRoom = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditRoom })));
const EditAllocation = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditAllocation })));
const EditClassSubject = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditClassSubject })));
const EditRider = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditRider })));
const NewTimetableSlot = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.NewTimetableSlot })));
const EditTimetableSlot = lazy(() => import('./pages/forms.jsx').then(m => ({ default: m.EditTimetableSlot })));
import { PageLoader } from './components/Ui.jsx';

function Guard({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <PageLoader text="Opening Hinok School OS…" subText="Loading secure institutional workspace" />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { user, ready } = useAuth();
  if (!ready) return <PageLoader text="Opening Hinok School OS…" subText="Authenticating session" />;

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route
            path="/"
            element={
              <Guard>
                <Layout />
              </Guard>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="parents" element={<Students initialTab="parents" />} />
            <Route path="students/new" element={<AdmitStudent />} />
            <Route path="students/:id/edit" element={<EditStudent />} />
            <Route path="students/:id" element={<StudentProfile />} />
            <Route path="students/:id/admission-slip" element={<PrintAdmissionSlip />} />
            <Route path="staff" element={<Staff />} />
            <Route path="staff/new" element={<AddStaff />} />
            <Route path="staff/:id/edit" element={<EditStaff />} />
            <Route path="admissions" element={<Admissions />} />
            <Route path="admissions/new" element={<NewEnquiry />} />
            <Route path="admissions/:id/edit" element={<EditEnquiry />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="attendance/mark" element={<MarkAttendance />} />
            <Route path="timetable" element={<Timetable />} />
            <Route path="timetable/new" element={<NewTimetableSlot />} />
            <Route path="timetable/:id/edit" element={<EditTimetableSlot />} />
            <Route path="exams" element={<Exams />} />
            <Route path="exams/:id/edit" element={<EditExam />} />
            <Route path="exams/:id/marks" element={<EditMarks />} />
            <Route path="exams/:id/admit-card" element={<PrintAdmitCard />} />
            <Route path="exams/:id/report-card" element={<PrintReportCard />} />
            <Route path="homework" element={<Homework />} />
            <Route path="homework/new" element={<NewAssignment />} />
            <Route path="homework/:id/edit" element={<EditAssignment />} />
            <Route path="fees" element={<Fees />} />
            <Route path="fees/collect/:invoiceId" element={<CollectFee />} />
            <Route path="fees/invoices/:invoiceId/edit" element={<EditInvoice />} />
            <Route path="library" element={<Library />} />
            <Route path="library/new" element={<AddBook />} />
            <Route path="library/:id/edit" element={<EditBook />} />
            <Route path="library/issue/:bookId" element={<IssueBook />} />
            <Route path="transport" element={<Transport />} />
            <Route path="transport/new" element={<NewVehicle />} />
            <Route path="transport/:id/edit" element={<EditVehicle />} />
            <Route path="transport/assignments/:id/edit" element={<EditRider />} />
            <Route path="hostel" element={<Hostel />} />
            <Route path="hostel/rooms/:id/edit" element={<EditRoom />} />
            <Route path="hostel/allocations/:id/edit" element={<EditAllocation />} />
            <Route path="notices" element={<Notices />} />
            <Route path="notices/new" element={<PublishNotice />} />
            <Route path="notices/:id/edit" element={<EditNotice />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="calendar/new" element={<NewEvent />} />
            <Route path="calendar/:id/edit" element={<EditEvent />} />
            <Route path="messages" element={<Messages />} />
            <Route path="discipline" element={<Discipline />} />
            <Route path="discipline/new" element={<LogIncident />} />
            <Route path="discipline/:id/edit" element={<EditIncident />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="inventory/new" element={<NewInventory />} />
            <Route path="inventory/:id/edit" element={<EditInventory />} />
            <Route path="leaves" element={<Leaves />} />
            <Route path="leaves/new" element={<ApplyLeave />} />
            <Route path="leaves/:id/edit" element={<EditLeave />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="certificates/new" element={<IssueCertificate />} />
            <Route path="certificates/:id/edit" element={<EditCertificate />} />
            <Route path="certificates/:id/print" element={<PrintCertificate />} />
            <Route path="id-cards" element={<IdCards />} />
            <Route path="payroll" element={<Payroll />} />
            <Route path="visitors" element={<Visitors />} />
            <Route path="reports" element={<Reports />} />
            <Route path="academics" element={<Academics />} />
            <Route path="academics/sections/:id/edit" element={<EditSection />} />
            <Route path="academics/allotments/:id/edit" element={<EditClassSubject />} />
            <Route path="settings" element={<Settings />} />
            <Route path="super-admin" element={<SuperAdmin />} />
            <Route path="super-admin/:section" element={<SuperAdmin />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
