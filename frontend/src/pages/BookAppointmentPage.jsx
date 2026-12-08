import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, extractList, extractRecord } from "../services/api.js";

const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [visitType, setVisitType] = useState("in-person");
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/doctors", { token })
      .then((payload) => {
        const items = extractList(payload, "doctors");
        if (active) setDoctors(items);
      })
      .catch((requestError) => {
        if (requestError.status === 401) {
          logout();
          navigate("/login", { replace: true });
          return;
        }
        if (active) {
          setError(requestError.message || "Unable to load doctors.");
        }
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const selectedDoctor = doctors.find(
    (doctor) => String(doctor._id || doctor.id) === doctorId,
  );
  const payableFee = useMemo(() => {
    const consultationFee = Number(selectedDoctor?.consultationFee || 0);
    return visitType === "video"
      ? Math.round(consultationFee * 0.8)
      : consultationFee;
  }, [selectedDoctor, visitType]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const payload = await apiRequest("/appointments", {
        method: "POST",
        token,
        body: { doctorId, date, timeSlot, visitType },
      });
      const appointment = extractRecord(payload, "appointment");
      if (!appointment.appointmentNo) {
        throw new Error("The server did not return an appointment number.");
      }
      setSuccess(`Appointment booked: ${appointment.appointmentNo}`);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/login", { replace: true });
      } else {
        setError(requestError.message || "Unable to book this appointment.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel">
      <p className="eyebrow">Appointments</p>
      <h1>Book an appointment</h1>
      <p className="muted">Choose a doctor and an available visit time.</p>
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Doctor
          <select
            onChange={(event) => setDoctorId(event.target.value)}
            required
            value={doctorId}
          >
            <option value="">
              {loadingDoctors ? "Loading doctors…" : "Select a doctor"}
            </option>
            {doctors.map((doctor) => {
              const id = String(doctor._id || doctor.id);
              return (
                <option
                  disabled={doctor.isAvailable === false}
                  key={id}
                  value={id}
                >
                  {doctor.name} · {doctor.specialization} · ₹
                  {Number(doctor.consultationFee || 0).toLocaleString("en-IN")}
                  {doctor.isAvailable === false ? " · unavailable" : ""}
                </option>
              );
            })}
          </select>
        </label>
        <label>
          Date
          <input
            min={new Date().toISOString().slice(0, 10)}
            onChange={(event) => setDate(event.target.value)}
            required
            type="date"
            value={date}
          />
        </label>
        <label>
          Time slot
          <select
            onChange={(event) => setTimeSlot(event.target.value)}
            required
            value={timeSlot}
          >
            <option value="">Select a time</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </label>
        <label>
          Visit type
          <select
            onChange={(event) => setVisitType(event.target.value)}
            value={visitType}
          >
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
        <p className="fee-summary">
          Payable fee: <strong>₹{payableFee.toLocaleString("en-IN")}</strong>
        </p>
        {error && <p className="error-message" role="alert">{error}</p>}
        {success && <p className="success-message" role="status">{success}</p>}
        <button
          className="button"
          disabled={submitting || loadingDoctors || !doctors.length}
          type="submit"
        >
          {submitting ? "Booking…" : "Book appointment"}
        </button>
      </form>
    </section>
  );
}
