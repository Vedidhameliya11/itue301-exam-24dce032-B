import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, extractList, extractRecord } from "../services/api.js";

const STATUS_FILTERS = [
  "All",
  "booked",
  "checked-in",
  "in-consultation",
  "completed",
  "cancelled",
];

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadAppointments() {
      setLoading(true);
      setError("");
      try {
        const payload = await apiRequest("/appointments/doctor", { token });
        const items = extractList(payload, "appointments");
        if (active) setAppointments(items);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate("/login", { replace: true });
          return;
        }
        if (active) {
          setError(requestError.message || "Unable to load appointments.");
          console.error("Could not load doctor appointments.", requestError);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const filteredAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) =>
          statusFilter === "All" || appointment.status === statusFilter,
      ),
    [appointments, statusFilter],
  );
  const appointmentsNeedingAction = appointments.filter(
    (appointment) =>
      ["booked", "checked-in", "in-consultation"].includes(appointment.status),
  ).length;
  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "completed",
  ).length;

  async function advanceStatus(appointmentId, status) {
    if (!appointmentId) {
      setError("Could not find the appointment record.");
      return;
    }

    setUpdatingId(appointmentId);
    setError("");
    setNotice("");
    try {
      const payload = await apiRequest(
        `/appointments/${encodeURIComponent(appointmentId)}/status`,
        { method: "PATCH", token, body: { status } },
      );
      const updatedAppointment = extractRecord(payload, "appointment");
      setAppointments((current) =>
        current.map((appointment) =>
          String(appointment._id || appointment.id) === String(appointmentId)
            ? { ...appointment, ...updatedAppointment }
            : appointment,
        ),
      );
      setNotice(
        `Appointment ${updatedAppointment.appointmentNo} updated to ${status.replace(/-/g, " ")}.`,
      );
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/login", { replace: true });
      } else {
        setError(requestError.message || "Unable to update appointment status.");
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="doctor-panel">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Doctor workspace</p>
          <h1>Appointment queue</h1>
          <p className="muted">
            Review appointments and move each visit through its next status.
          </p>
        </div>
        <div className="filters">
          <label>
            Filter by status
            <select
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              {STATUS_FILTERS.map((status) => (
                <option key={status} value={status}>
                  {status === "All"
                    ? "All statuses"
                    : status.replace(/-/g, " ").replace(/\b\w/g, (letter) =>
                        letter.toUpperCase(),
                      )}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="doctor-stats" aria-label="Appointment summary">
        <article className="doctor-stat">
          <span>Total appointments</span>
          <strong>{appointments.length}</strong>
        </article>
        <article className="doctor-stat">
          <span>Need action</span>
          <strong>{appointmentsNeedingAction}</strong>
        </article>
        <article className="doctor-stat">
          <span>Completed</span>
          <strong>{completedAppointments}</strong>
        </article>
      </div>

      {loading && <p className="notice" role="status">Loading appointments…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {notice && <p className="success-message" role="status">{notice}</p>}
      {!loading && !error && filteredAppointments.length === 0 && (
        <p className="notice">No appointments match this status.</p>
      )}
      <div className="appointment-list">
        {filteredAppointments.map((appointment) => {
          const doctor =
            typeof appointment.doctorId === "object"
              ? appointment.doctorId
              : appointment.doctor;
          const patient =
            typeof appointment.patientId === "object"
              ? appointment.patientId
              : null;
          const appointmentId = appointment._id || appointment.id;

          return (
            <AppointmentCard
              appointmentId={appointmentId}
              appointmentNo={appointment.appointmentNo}
              date={appointment.date}
              doctorName={doctor?.name}
              fee={appointment.fee}
              key={appointmentId || appointment.appointmentNo}
              onAdvanceStatus={advanceStatus}
              patientName={patient?.name}
              status={appointment.status}
              timeSlot={appointment.timeSlot}
              updating={String(updatingId) === String(appointmentId)}
              disabled={Boolean(updatingId)}
              visitType={appointment.visitType}
            />
          );
        })}
      </div>
    </section>
  );
}
