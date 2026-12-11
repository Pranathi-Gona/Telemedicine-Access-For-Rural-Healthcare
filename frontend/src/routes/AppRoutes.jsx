import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import VoiceAssistant from "../pages/VoiceAssistant";

// Public pages
import Home from "../pages/Home";
import About from "../pages/About";
import HowItWorks from "../pages/HowItWorks";
import Contact from "../pages/Contact";
import Login from "../pages/Login";
import RegisterPatient from "../pages/RegisterPatient";
import RegisterDoctor from "../pages/RegisterDoctor";

// Patient pages
import PatientDashboard from "../pages/PatientDashboard";
import PatientProfile from "../pages/PatientProfile";
import DoctorSearch from "../pages/DoctorSearch";
import DoctorProfile from "../pages/DoctorProfile";
import BookAppointment from "../pages/BookAppointment";
import AppointmentHistory from "../pages/AppointmentHistory";
import MedicalRecords from "../pages/MedicalRecords";
import Prescriptions from "../pages/Prescriptions";
import Notifications from "../pages/Notifications";

// Doctor pages
import DoctorDashboard from "../pages/DoctorDashboard";
import DoctorProfileEdit from "../pages/DoctorProfileEdit";
import DoctorAvailability from "../pages/DoctorAvailability";
import DoctorAppointments from "../pages/DoctorAppointments";
import DoctorPatientRecords from "../pages/DoctorPatientRecords";
import DoctorCreatePrescription from "../pages/DoctorCreatePrescription";

// Phase 15 - Consultation
import JitsiRoom from "../pages/JitsiRoom";
import DoctorConsultationNotes from "../pages/DoctorConsultationNotes";

// Admin pages
import AdminDashboard from "../pages/AdminDashboard";
import AdminPatients from "../pages/AdminPatients";
import AdminDoctors from "../pages/AdminDoctors";
import AdminAppointments from "../pages/AdminAppointments";
import AdminAnalytics from "../pages/AdminAnalytics";
import AdminAuditLogs from "../pages/AdminAuditLogs";

// Common
import NotFound from "../pages/NotFound";
import LanguageSelect from "../pages/LanguageSelect";
import ProtectedRoute from "../components/ProtectedRoute";
import Chat from "../pages/Chat";
import AIHealthAssistant from "../pages/AIHealthAssistant";

/* =========================================================
   ROLE PROTECTION
   ========================================================= */

function Patient({ children }) {
  return <ProtectedRoute allowedRoles={["patient"]}>{children}</ProtectedRoute>;
}

function Doctor({ children }) {
  return <ProtectedRoute allowedRoles={["doctor"]}>{children}</ProtectedRoute>;
}

function Admin({ children }) {
  return <ProtectedRoute allowedRoles={["admin"]}>{children}</ProtectedRoute>;
}

/* =========================================================
   APPLICATION ROUTES
   ========================================================= */

function AppRoutes() {
  return (
    <Routes>
      {/* =====================================================
          LANGUAGE SELECTION
          ===================================================== */}

      <Route path="/select-language" element={<LanguageSelect />} />

      {/* =====================================================
          ROUTE TEST
          
          Temporary debugging route.
          Remove this after routing is confirmed.
          ===================================================== */}

      <Route
        path="/route-test"
        element={
          <div style={{ padding: "40px" }}>
            <h1>ROUTE TEST WORKS</h1>
            <p>AppRoutes.jsx is being loaded correctly.</p>
          </div>
        }
      />

      <Route
        path="/voice-assistant"
        element={
          <ProtectedRoute allowedRoles={["patient", "doctor"]}>
            <VoiceAssistant />
          </ProtectedRoute>
        }
      />

      {/* =====================================================
          PHASE 15 - CONSULTATION ROUTES
          
          Patient and doctor can join consultation.
          These routes are outside MainLayout intentionally.
          ===================================================== */}

      <Route
        path="/consultation/:appointmentId"
        element={
          <ProtectedRoute allowedRoles={["patient", "doctor"]}>
            <JitsiRoom />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/consultations/:appointmentId/notes"
        element={
          <Doctor>
            <DoctorConsultationNotes />
          </Doctor>
        }
      />

      {/* =====================================================
          MAIN APPLICATION LAYOUT
          ===================================================== */}

      <Route element={<MainLayout />}>
        {/* ===================================================
            PUBLIC ROUTES
            =================================================== */}

        <Route path="/" element={<Home />} />

        <Route path="/about" element={<About />} />

        <Route path="/how-it-works" element={<HowItWorks />} />

        <Route path="/contact" element={<Contact />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register/patient" element={<RegisterPatient />} />

        <Route path="/register/doctor" element={<RegisterDoctor />} />

        {/* ===================================================
            PATIENT ROUTES
            =================================================== */}

        <Route
          path="/patient/dashboard"
          element={
            <Patient>
              <PatientDashboard />
            </Patient>
          }
        />

        <Route
          path="/patient/profile"
          element={
            <Patient>
              <PatientProfile />
            </Patient>
          }
        />

        <Route
          path="/patient/doctors"
          element={
            <Patient>
              <DoctorSearch />
            </Patient>
          }
        />

        <Route
          path="/patient/doctors/:id"
          element={
            <Patient>
              <DoctorProfile />
            </Patient>
          }
        />

        <Route
          path="/patient/book/:id"
          element={
            <Patient>
              <BookAppointment />
            </Patient>
          }
        />

        <Route
          path="/patient/appointments"
          element={
            <Patient>
              <AppointmentHistory />
            </Patient>
          }
        />

        <Route
          path="/patient/records"
          element={
            <Patient>
              <MedicalRecords />
            </Patient>
          }
        />

        <Route
          path="/patient/prescriptions"
          element={
            <Patient>
              <Prescriptions />
            </Patient>
          }
        />

        <Route
          path="/patient/notifications"
          element={
            <Patient>
              <Notifications />
            </Patient>
          }
        />

        {/* ===================================================
            DOCTOR ROUTES
            =================================================== */}

        <Route
          path="/doctor/dashboard"
          element={
            <Doctor>
              <DoctorDashboard />
            </Doctor>
          }
        />

        <Route
          path="/doctor/profile"
          element={
            <Doctor>
              <DoctorProfileEdit />
            </Doctor>
          }
        />

        <Route
          path="/doctor/availability"
          element={
            <Doctor>
              <DoctorAvailability />
            </Doctor>
          }
        />

        <Route
          path="/doctor/appointments"
          element={
            <Doctor>
              <DoctorAppointments />
            </Doctor>
          }
        />

        <Route
          path="/doctor/notifications"
          element={
            <Doctor>
              <Notifications />
            </Doctor>
          }
        />

        <Route
          path="/doctor/patients/:patientId/records"
          element={
            <Doctor>
              <DoctorPatientRecords />
            </Doctor>
          }
        />

        <Route
          path="/doctor/prescriptions/new/:appointmentId"
          element={
            <Doctor>
              <DoctorCreatePrescription />
            </Doctor>
          }
        />

        {/* ===================================================
            ADMIN ROUTES
            =================================================== */}

        <Route
          path="/admin/dashboard"
          element={
            <Admin>
              <AdminDashboard />
            </Admin>
          }
        />
        <Route
          path="/admin/notifications"
          element={
            <Admin>
              <Notifications />
            </Admin>
          }
        />

        <Route
          path="/admin/patients"
          element={
            <Admin>
              <AdminPatients />
            </Admin>
          }
        />

        <Route
          path="/admin/doctors"
          element={
            <Admin>
              <AdminDoctors />
            </Admin>
          }
        />

        <Route
          path="/admin/appointments"
          element={
            <Admin>
              <AdminAppointments />
            </Admin>
          }
        />

        <Route
          path="/admin/analytics"
          element={
            <Admin>
              <AdminAnalytics />
            </Admin>
          }
        />

        <Route
          path="/admin/audit-logs"
          element={
            <Admin>
              <AdminAuditLogs />
            </Admin>
          }
        />

        {/* ===================================================
            NOT FOUND
            =================================================== */}

        <Route path="*" element={<NotFound />} />
      </Route>
      <Route
        path="/patient/ai-assistant"
        element={
          <Patient>
            <AIHealthAssistant />
          </Patient>
        }
      />
      <Route
        path="/chat/:appointmentId"
        element={
          <ProtectedRoute allowedRoles={["patient", "doctor"]}>
            <Chat />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default AppRoutes;
