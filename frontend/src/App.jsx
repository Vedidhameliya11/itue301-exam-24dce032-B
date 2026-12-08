import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import AppointmentCard from "./components/AppointmentCard.jsx";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import BookAppointmentPage from "./pages/BookAppointmentPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MyAppointmentsPage from "./pages/MyAppointmentsPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";

const DoctorPanel = lazy(() => import("./pages/DoctorPanel.jsx"));

export default function App() {
  return (
    <>
      <NavBar />
      <main className="page-shell">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookAppointmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-appointments"
            element={
              <ProtectedRoute>
                <MyAppointmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute requiredRole="doctor">
                <Suspense
                  fallback={
                    <p className="notice" role="status">
                      Loading doctor tools…
                    </p>
                  }
                >
                  <DoctorPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<p className="notice">Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
