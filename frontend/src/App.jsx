import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import BookAppointmentPage from "./pages/BookAppointmentPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MyAppointmentsPage from "./pages/MyAppointmentsPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";

const DoctorPanel = lazy(() => import("./pages/DoctorPanel.jsx"));

export default function App() {
  const isHomePage = useLocation().pathname === "/";

  return (
    <>
      <NavBar />
      <main className={isHomePage ? "page-shell page-shell--home" : "page-shell"}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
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
