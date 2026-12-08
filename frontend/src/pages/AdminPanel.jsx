import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, extractList, extractRecord } from "../services/api.js";

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadApplications() {
      setLoading(true);
      setError("");
      try {
        const payload = await apiRequest("/admin/doctor-applications", {
          token,
        });
        const items = extractList(payload, "applications");
        if (active) setApplications(items);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate("/login", { replace: true });
          return;
        }
        if (active) {
          setError(requestError.message || "Unable to load doctor applications.");
          console.error("Could not load doctor applications.", requestError);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadApplications();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function resolveApplication(userId, decision) {
    setUpdatingId(userId);
    setError("");
    setNotice("");
    try {
      const payload = await apiRequest(
        `/admin/doctor-applications/${encodeURIComponent(userId)}`,
        { method: "PATCH", token, body: { decision } },
      );
      const result = extractRecord(payload, "application");
      setApplications((current) =>
        current.filter(
          (application) => String(application.userId) !== String(result.userId),
        ),
      );
      setNotice(
        decision === "approve"
          ? "Doctor application approved. Ask the doctor to log out and back in."
          : "Doctor application rejected.",
      );
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/login", { replace: true });
      } else {
        setError(requestError.message || "Unable to update this application.");
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="admin-panel">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Doctor applications</h1>
          <p className="muted">
            Review applicant details before granting access to the doctor workspace.
          </p>
        </div>
      </div>

      {loading && <p className="notice" role="status">Loading applications…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {notice && <p className="success-message" role="status">{notice}</p>}
      {!loading && !error && applications.length === 0 && (
        <p className="notice">There are no doctor applications awaiting review.</p>
      )}
      <div className="doctor-application-list">
        {applications.map((application) => (
          <article className="doctor-application" key={application.userId}>
            <div className="doctor-application__heading">
              <div>
                <h2>{application.name}</h2>
                <p>{application.email} · {application.phone}</p>
              </div>
              <span className="application-status">Pending review</span>
            </div>
            <dl className="application-details">
              <div>
                <dt>Specialization</dt>
                <dd>{application.specialization}</dd>
              </div>
              <div>
                <dt>Consultation fee</dt>
                <dd>₹{Number(application.consultationFee).toLocaleString("en-IN")}</dd>
              </div>
              <div>
                <dt>Applied</dt>
                <dd>{formatDate(application.submittedAt)}</dd>
              </div>
            </dl>
            <div className="appointment-actions">
              <button
                className="button button--danger"
                disabled={Boolean(updatingId)}
                onClick={() => resolveApplication(application.userId, "reject")}
                type="button"
              >
                {updatingId === application.userId ? "Updating…" : "Reject"}
              </button>
              <button
                className="button"
                disabled={Boolean(updatingId)}
                onClick={() => resolveApplication(application.userId, "approve")}
                type="button"
              >
                {updatingId === application.userId ? "Updating…" : "Approve doctor"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
