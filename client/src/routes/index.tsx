import { createBrowserRouter } from "react-router-dom";
import Login from "../pages/auth/Login";
import AuthLayout from "../layouts/AuthLayout";
import MainLayout from "../layouts/MainLayout";
import Home from "../pages/home/Home";
import Register from "../pages/auth/Register";
import ResetPassword from "../pages/auth/ResetPassword";
import VerifyEmail from "../pages/auth/VerifyEmail";
import ForgotPassword from "../pages/auth/ForgotPassword";
import About from "../pages/public/About";
import Contact from "../pages/public/Contact";
import AdminDashboard from "../pages/admin/adminDashboard/AdminDashboard";
import AdminLayout from "../layouts/AdminLayout";
import ProtectedRoute from "./ProtectedRoute";
import Test from "../pages/admin/Test";
import SettingsPage from "../pages/admin/SettingsPage";
import UsersPage from "../pages/admin/UsersPage";
import VerifyOtp from "../pages/auth/VerifyOtp";
import Profile from "../pages/public/Profile";
import NoticeManagement from "../pages/admin/notice/NoticeManagement";
import Notices from "../pages/public/Notices";
import ThemeManagement from "../pages/admin/theme/ThemeManagement";
import NoticeDetails from "../pages/public/NoticeDetails";
import StudentAdmission from "../pages/public/StudentAdmission";
import StudentPortalLayout from "../features/website/layouts/StudentPortalLayout";
import StudentDashboard from "../features/website/publicModules/student/StudentDashboard";
import StudentExaminations from "../features/website/publicModules/student/StudentExaminations";
import StudentProfile from "../features/website/publicModules/student/StudentProfile";
import StudentNotices from "../features/website/publicModules/student/StudentNotices";
import StudentRoutine from "../features/website/publicModules/student/StudentRoutine";
import StudentResults from "../features/website/publicModules/student/StudentResults";
import StudentLogin from "../features/website/publicModules/student/StudentLogin";
import StudentVerifyOTP from "../features/website/publicModules/student/StudentVerifyOTP";
import StudentAuthLayout from "../features/website/layouts/StudentAuthLayout";
import SubjectConfigurationManagementPage from "../pages/admin/subjectConfigurationManagementPage/SubjectConfigurationManagementPage";
import StudentsAdmissionManagementPage from "../pages/admin/students/StudentsAdmissionManagementPage";
import NotFound from "../pages/notFoundPage/NotFound";
import RoleManagementPage from "../pages/admin/role/RoleManagementPage";
import PermissionManagementPage from "../pages/admin/permission/PermissionManagementPage";
import RolePermissionManagementPage from "../pages/admin/rolePermissionManagement/RolePermissionManagementPage";
import GalleryManagementPage from "../pages/admin/gallery/GalleryManagementPage";
import Gallery from "../pages/public/Gallery";
import AdmissionInformation from "../pages/public/admissionInstruction/AdmissionInformation";
import TestimonialManagementPage from "../pages/admin/testimonialManagement/TestimonialManagementPage";
import AdmissionInstructionManagementPage from "../pages/admin/admissionInstructionManagementPage/AdmissionInstructionManagementPage";
import StudentApplicationManagementPage from "../pages/admin/admission/studentApplication/pages/StudentApplicationManagementPage";
import AcademicProgrammeManagementPage from "../pages/admin/admission/academicProgramme/pages/AcademicProgrammeManagementPage";
import AdmissionProgrammeManagementPage from "../pages/admin/admission/admissionProgramme/pages/AdmissionProgrammeManagementPage";
import StudentApplicationPage from "../pages/public/studentApplication/StudentApplicationPage";
import StudentApplicationCorrectionPage from "../pages/public/studentApplication/StudentApplicationCorrectionPage";
import StudentApplicationStatusView from "../features/website/publicModules/student/StudentApplicationStatusView";
import ClassRoutineManagement from "../pages/admin/classRoutine/ClassRoutineManagement";

export const router = createBrowserRouter([
  // MAIN LAYOUT
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
        handle: { title: "Home" },
      },
      {
        path: "/about",
        element: <About />,
        handle: { title: "About Us" },
      },
      {
        path: "/contact",
        element: <Contact />,
        handle: { title: "Contact" },
      },
      {
        path: "/notices",
        element: <Notices />,
        handle: { title: "Notices" },
      },
      {
        path: "/notices/:noticeId",
        handle: { title: "Notice Details" },
        element: <NoticeDetails />,
        loader: async ({ params }) => {
          return fetch(`/api/v1/notices/public/${params.noticeId}`);
        },
      },
      {
        path: "/student-admissions",
        element: <StudentAdmission />,
        handle: { title: "Admission" },
      },
      {
        path: "/student-application",
        element: <StudentApplicationPage />,
        handle: { title: "Admission" },
      },
      {
        path: "/profile",
        element: <Profile />,
        handle: { title: "My Profile" },
      },
      {
        path: "/gallery",
        element: <Gallery />,
        handle: { title: "Gallery" },
      },
      {
        path: "/admission-info/:academicSession?",
        element: <AdmissionInformation />,
        handle: { title: "Admission Instructions" },
      },
      {
        path: "/student-application/correction/:applicationNumber",
        element: <StudentApplicationCorrectionPage />,
        handle: {
          title: "Correct Student Application",
        },
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },

  // STUDENT AUTH LAYOUT
  {
    path: "/student-portal",
    element: <StudentAuthLayout />,
    children: [
      {
        path: "/student-portal/student/login",
        element: <StudentLogin />,
        handle: { title: "Student Login" },
      },
      {
        path: "/student-portal/student/verify-otp",
        element: <StudentVerifyOTP />,
        handle: { title: "Verify OTP" },
      },
    ],
  },

  // STUDENT PORTAL DASHBOARD LAYOUT
  {
    path: "/student-portal",
    element: <StudentPortalLayout />,
    children: [
      {
        path: "/student-portal/student/dashboard",
        element: <StudentDashboard />,
        handle: { title: "My Dashboard" },
      },
      {
        path: "/student-portal/student/profile",
        element: <StudentProfile />,
        handle: { title: "My Profile" },
      },
      {
        path: "/student-portal/student/notices",
        element: <StudentNotices />,
        handle: { title: "Student Notices" },
      },
      {
        path: "/student-portal/student/routine",
        element: <StudentRoutine />,
        handle: { title: "Class Routine" },
      },
      {
        path: "/student-portal/student/examinations",
        element: <StudentExaminations />,
        handle: { title: "My Profile" },
      },
      {
        path: "/student-portal/student/results",
        element: <StudentResults />,
        handle: { title: "My Results" },
      },
      {
        path: "/student-portal/student/application/status",
        element: <StudentApplicationStatusView />,
        handle: { title: "My Results" },
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },

  // AUTH LAYOUT
  {
    path: "/auth",
    element: <AuthLayout />,
    children: [
      {
        path: "/auth/login",
        element: <Login />,
      },
      {
        path: "/auth/register",
        element: <Register />,
      },
      {
        path: "/auth/verify-email",
        element: <VerifyEmail />,
      },
      {
        path: "/auth/verify-otp",
        element: <VerifyOtp />,
      },
      {
        path: "/auth/reset-password",
        element: <ResetPassword />,
      },
      {
        path: "/auth/forgot-password",
        element: <ForgotPassword />,
      },
      {
        path: "/auth/logout",
        element: <p>Logging out...</p>,
      },
    ],
  },

  // ADMIN LAYOUT
  {
    path: "/admin",
    element: (
      <ProtectedRoute requiredRoles={["ADMIN"]}>
        <AdminLayout />
      </ProtectedRoute>
    ),

    children: [
      {
        path: "/admin/dashboard",
        element: (
          <ProtectedRoute requiredPermissions={["DASHBOARD_VIEW"]}>
            <AdminDashboard />
          </ProtectedRoute>
        ),
        handle: { title: "Admin Dashboard Home" },
      },
      {
        path: "/admin/dashboard/test",
        element: <Test />,
      },
      {
        path: "/admin/dashboard/users",
        element: <UsersPage />,
        handle: { title: "User Management" },
      },
      {
        path: "/admin/dashboard/settings",
        element: <SettingsPage />,
        handle: { title: "Site Settings Management" },
      },
      {
        path: "/admin/dashboard/students",
        element: <StudentsAdmissionManagementPage />,
        handle: { title: "Students Admission Management" },
      },
      {
        path: "/admin/dashboard/notice-management",
        element: <NoticeManagement />,
        handle: { title: "Notice Management" },
      },
      {
        path: "/admin/dashboard/theme-management",
        element: <ThemeManagement />,
        handle: { title: "Theme Management" },
      },
      {
        path: "/admin/dashboard/subject-configuration-management",
        element: <SubjectConfigurationManagementPage />,
        handle: { title: "Subject Configuration Management" },
      },
      {
        path: "/admin/dashboard/role-management",
        element: <RoleManagementPage />,
        handle: { title: "Role Management" },
      },
      {
        path: "/admin/dashboard/permission-management",
        element: <PermissionManagementPage />,
        handle: { title: "Permissions Management" },
      },
      {
        path: "/admin/dashboard/role-permission-management",
        element: <RolePermissionManagementPage />,
        handle: { title: "User Access Management" },
      },
      {
        path: "/admin/dashboard/admission-instruction-management",
        element: <AdmissionInstructionManagementPage />,
        handle: { title: "Admission Instruction Management" },
      },
      {
        path: "/admin/dashboard/gallery-management",
        element: <GalleryManagementPage />,
        handle: { title: "Gallery Album Management" },
      },
      {
        path: "/admin/dashboard/testimonial-management",
        element: <TestimonialManagementPage />,
        handle: { title: "Testimonial Management" },
      },
      {
        path: "/admin/dashboard/academic-programme-management",
        element: <AcademicProgrammeManagementPage />,
        handle: { title: "Academic Programme Management" },
      },
      {
        path: "/admin/dashboard/admission-programme-management",
        element: <AdmissionProgrammeManagementPage />,
        handle: { title: "Admission Programme Management" },
      },
      {
        path: "/admin/dashboard/student-application-management",
        element: <StudentApplicationManagementPage />,
        handle: { title: "Student Application Programme Management" },
      },
      {
        path: "/admin/dashboard/class-routine-management",
        element: <ClassRoutineManagement />,
        handle: { title: "Student Class Routine Management" },
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);
