import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { lazy, Suspense } from 'react';
import './App.css'
import Navbar from './components/Navbar'
import Footer from './pages/Footer';
import AdminLayout from './components/AdminLayout';

// Lazy load components
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const OurTeam = lazy(() => import('./pages/OurTeam'));
const TeamInstructorDetails = lazy(() => import('./pages/InstructorDetails'));

// Student Components
const StudentDashboard = lazy(() => import('./pages/Student/StudentDashboard'));
const Payments = lazy(() => import('./pages/Student/Payment'));
const Profile = lazy(() => import('./pages/Student/Profile'));
const Schedule = lazy(() => import('./pages/Student/Schedule'));
const Attendance = lazy(() => import('./pages/Student/Attendance'));
const Instructor = lazy(() => import('./pages/Student/Instructor'));
const DrivingTest = lazy(() => import('./pages/Student/DrivingTest'));
const LicenseEligibility = lazy(() => import('./pages/Student/LicenseEligibility'));
const Vehicles = lazy(() => import('./pages/Student/Vehicles'));
const StudyMaterial = lazy(() => import('./pages/Student/StudyMaterial'));

// Instructor Components
const InstructorProfile = lazy(() => import('./pages/Instructor/profile'));
const InstructorDashboard = lazy(() => import('./pages/Instructor/InstructorDashboard'));
const InstructorStudents = lazy(() => import('./pages/Instructor/InstructorStudents'));
const InstructorStudentDetail = lazy(() => import('./pages/Instructor/InstructorStudentDetail'));
const InstructorSchedule = lazy(() => import('./pages/Instructor/InstructorSchedule'));
const Drivingtest = lazy(() => import('./pages/Instructor/Drivingtest'));
const InstructorAttendance = lazy(() => import('./pages/Instructor/Attendance'));
const InstructorStudyMaterial = lazy(() => import('./pages/Instructor/InstructorStudyMaterial'));

// Admin Components
const AdminDashboard = lazy(() => import('./pages/Admin/AdminDashboard'));
const AdminStudents = lazy(() => import('./pages/Admin/AdminStudents'));
const StudentDetails = lazy(() => import('./pages/Admin/StudentDetails'));
const AdminInstructor = lazy(() => import('./pages/Admin/AdminInstructor'));
const InstructorDetails = lazy(() => import('./pages/Admin/InstructorDetails'));
const AdminSchedule = lazy(() => import('./pages/Admin/AdminSchedule'));
const AdminPayments = lazy(() => import('./pages/Admin/AdminPayments'));
const AdminVehicles = lazy(() => import('./pages/Admin/AdminVehicles'));
const AdminAttendance = lazy(() => import('./pages/Admin/AdminAttendance'));
const AdminDrivingTests = lazy(() => import('./pages/Admin/AdminDrivingTests'));
const AdminDocuments = lazy(() => import('./pages/Admin/AdminDocuments'));
const AdminStudyMaterial = lazy(() => import('./pages/Admin/AdminStudyMaterial'));
const AdminMessages = lazy(() => import('./pages/Admin/Adminmessages'));

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#d5d1d1]">
    <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

function AnimatedRoutes() {
  const location = useLocation();
  // Use only the top-level segment as the key so that nested routes (e.g. all
  // /admin/* pages) share the same layout instance and the sticky sidebar is
  // never unmounted when the user navigates between admin pages.
  const topLevelKey = "/" + location.pathname.split("/")[1];

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<LoadingFallback />}>
        <Routes location={location} key={topLevelKey}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/instructor-details/:id" element={<TeamInstructorDetails />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/payments" element={<Payments />} />
          <Route path="/student/schedule" element={<Schedule />} />
          <Route path="/student/profile" element={<Profile />} />
          <Route path="/student/attendance" element={<Attendance />} />
          <Route path="/student/instructor" element={<Instructor />} />
          <Route path="/student/driving-test" element={<DrivingTest />} />
          <Route path="/student/license" element={<LicenseEligibility />} />
          <Route path="/student/vehicles" element={<Vehicles />} />
          <Route path="/student/study-material" element={<StudyMaterial />} />
          <Route path="/instructor/profile" element={<InstructorProfile />} />
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="/instructor/students" element={<InstructorStudents />} />
          <Route path="/instructor/student/:id" element={<InstructorStudentDetail />} />
          <Route path="/instructor/schedule" element={<InstructorSchedule />} />
          <Route path="/instructor/driving-test" element={<Drivingtest />} />
          <Route path="/instructor/attendance" element={<InstructorAttendance />} />
          {/* All admin pages share the sticky AdminLayout sidebar */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="student/:id" element={<StudentDetails />} />
            <Route path="instructors" element={<AdminInstructor />} />
            <Route path="instructor/:id" element={<InstructorDetails />} />
            <Route path="schedule" element={<AdminSchedule />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="vehicle" element={<AdminVehicles />} />
            <Route path="attendance" element={<AdminAttendance />} />
            <Route path="driving-test" element={<AdminDrivingTests />} />
            <Route path="documents" element={<AdminDocuments />} />
            <Route path="study-material" element={<AdminStudyMaterial />} />
            <Route path="messages" element={<AdminMessages />} />
          </Route>

          {/* Fallback routes for instructor pages that use student/generic components for now */}
          <Route path="/instructor/license/:id?" element={<LicenseEligibility />} />
          <Route path="/instructor/study-material" element={<InstructorStudyMaterial />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

function ConditionalFooter() {
  const location = useLocation();
  const path = location.pathname.toLowerCase();
  const isHideFooter = path.startsWith('/admin') ||
    path.startsWith('/student') ||
    path.startsWith('/instructor') ||
    path === '/register' ||
    path === '/login';

  if (isHideFooter) return null;
  return <Footer />;
}

function ConditionalNavbar() {
  const location = useLocation();
  const path = location.pathname.toLowerCase();
  const isHideNavbar = path.startsWith('/admin') ||
    path.startsWith('/student') ||
    path.startsWith('/instructor');

  if (isHideNavbar) return null;
  return <Navbar />;
}

function App() {
  return (
    <BrowserRouter>
      <ConditionalNavbar />
      <AnimatedRoutes />
      <ConditionalFooter />
    </BrowserRouter>
  )
}

export default App
