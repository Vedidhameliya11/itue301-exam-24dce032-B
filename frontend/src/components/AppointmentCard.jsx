const STATUS_CLASSES = {
  booked: "status-booked",
  "checked-in": "status-checked-in",
  "in-consultation": "status-in-consultation",
  completed: "status-completed",
  cancelled: "status-cancelled",
};

const NEXT_STATUS_ACTIONS = {
  booked: { status: "checked-in", label: "Check in patient" },
  "checked-in": { status: "in-consultation", label: "Start consultation" },
  "in-consultation": { status: "completed", label: "Complete appointment" },
};

function formatDate(value) {
  if (!value) return "—";
  const dateText = String(value).slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-GB").format(parsedDate);
}

function formatStatus(status) {
  return String(status || "unknown")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function AppointmentCard({
  appointmentNo,
  appointmentId,
  doctorName,
  patientName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  onAdvanceStatus,
  updating = false,
  disabled = false,
}) {
  const statusClass = STATUS_CLASSES[status] || "status-cancelled";
  const nextStatusAction = NEXT_STATUS_ACTIONS[status];
  const hasActions =
    (status === "booked" && onCancel) ||
    (onAdvanceStatus && nextStatusAction);

  return (
    <article className="appointment-card">
      <div className="appointment-card__top">
        <h3>Appointment {appointmentNo || "—"}</h3>
        <span className={`status-pill ${statusClass}`}>{formatStatus(status)}</span>
      </div>
      <dl className="appointment-details">
        <div>
          <dt>Doctor</dt>
          <dd>{doctorName || "—"}</dd>
        </div>
        {patientName && (
          <div>
            <dt>Patient</dt>
            <dd>{patientName}</dd>
          </div>
        )}
        <div>
          <dt>Date</dt>
          <dd>{formatDate(date)}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{timeSlot || "—"}</dd>
        </div>
        <div>
          <dt>Visit type</dt>
          <dd>
            {visitType || "—"}
            {visitType === "video" && <span className="video-tag">VIDEO</span>}
          </dd>
        </div>
        <div>
          <dt>Fee</dt>
          <dd>₹{Number(fee || 0).toLocaleString("en-IN")}</dd>
        </div>
      </dl>
      {hasActions && (
        <div className="appointment-actions">
          {status === "booked" && onCancel && (
            <button
              className="button button--danger"
              onClick={() => onCancel(appointmentNo)}
              type="button"
            >
              Cancel
            </button>
          )}
          {onAdvanceStatus && nextStatusAction && (
            <button
              className="button"
              disabled={disabled || updating}
              onClick={() =>
                onAdvanceStatus(appointmentId, nextStatusAction.status)
              }
              type="button"
            >
              {updating ? "Updating…" : nextStatusAction.label}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
