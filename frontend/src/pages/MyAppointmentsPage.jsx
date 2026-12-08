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

export default function MyAppointmentsPage() {
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [visitTypeFilter, setVisitTypeFilter] = useState("All");
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadAppointments() {
      setLoading(true);
      setError("");
      try {
        const payload = await apiRequest("/appointments/my", { token });
        const items = extractList(payload, "appointments");
        if (active) setAppointments(items);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate("/login", { replace: true });
          return;
        }
        if (active) {
          setError("Unable to load your appointments. Please try again.");
          console.error("Could not load patient appointments.", requestError);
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
          (statusFilter === "All" || appointment.status === statusFilter) &&
          (visitTypeFilter === "All" ||
            appointment.visitType === visitTypeFilter),
      ),
    [appointments, statusFilter, visitTypeFilter],
  );

  async function cancelAppointment(appointmentNo) {
    const target = appointments.find(
      (appointment) => appointment.appointmentNo === appointmentNo,
    );
    const id = target?._id || target?.id;
    if (!id) {
      setCancelError(`Could not find the record for appointment ${appointmentNo}.`);
      return;
    }

    setCancelError("");
    try {
      const payload = await apiRequest(
        `/appointments/${encodeURIComponent(id)}/cancel`,
        { method: "PATCH", token },
      );
      const updatedAppointment = extractRecord(payload, "appointment");
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.appointmentNo === appointmentNo
            ? { ...appointment, ...updatedAppointment }
            : appointment,
        ),
      );
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/login", { replace: true });
      } else {
        setCancelError(
          requestError.message || "Unable to cancel this appointment.",
        );
      }
    }
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Patient portal</p>
          <h1>My appointments</h1>
        </div>
        <div className="filters">
          <label>
            Status
            <select
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              {STATUS_FILTERS.map((status) => (
                <option key={status} value={status}>
                  {status === "All"
                    ? "All"
                    : status.replace(/-/g, " ").replace(/\b\w/g, (letter) =>
                        letter.toUpperCase(),
                      )}
                </option>
              ))}
            </select>
          </label>
          <label>
            Visit type
            <select
              onChange={(event) => setVisitTypeFilter(event.target.value)}
              value={visitTypeFilter}
            >
              <option value="All">All</option>
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </label>
        </div>
      </div>

      {user?.doctorApplicationStatus === "pending" && (
        <p className="notice" role="status">
          Your doctor application is awaiting admin review. Doctor access is enabled after approval.
        </p>
      )}
      {user?.doctorApplicationStatus === "rejected" && (
        <p className="error-message" role="status">
          Your doctor application was not approved. Contact the clinic administrator for more information.
        </p>
      )}
      {loading && <p className="notice" role="status">Loading appointments…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {cancelError && <p className="error-message" role="alert">{cancelError}</p>}
      {!loading && !error && filteredAppointments.length === 0 && (
        <p className="notice">No appointments match these filters.</p>
      )}
      <div className="appointment-list">
        {filteredAppointments.map((appointment) => {
          const doctor =
            typeof appointment.doctorId === "object"
              ? appointment.doctorId
              : appointment.doctor;
          return (
            <AppointmentCard
              appointmentNo={appointment.appointmentNo}
              date={appointment.date}
              doctorName={appointment.doctorName || doctor?.name}
              fee={appointment.fee}
              key={appointment._id || appointment.id || appointment.appointmentNo}
              onCancel={cancelAppointment}
              status={appointment.status}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
            />
          );
        })}
      </div>
    </section>
  );
}
