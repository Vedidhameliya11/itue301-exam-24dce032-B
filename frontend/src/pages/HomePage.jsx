import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function CalendarIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <rect height="16" rx="3" stroke="currentColor" strokeWidth="1.8" width="18" x="3" y="5" />
      <path d="M7 3v4m10-4v4M3 10h18" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <path d="m8 15 2.2 2L16 12" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7v5l3.5 2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path d="M20.2 8.6c0 5.2-8.2 10.1-8.2 10.1S3.8 13.8 3.8 8.6a4.1 4.1 0 0 1 7.1-2.8l1.1 1.1 1.1-1.1a4.1 4.1 0 0 1 7.1 2.8Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M7 12h3l1.2-2.3 2 4.6 1.3-2.3H18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  );
}

export default function HomePage() {
  const { token } = useAuth();
  const location = useLocation();
  const primaryPath = token ? "/book" : "/signup";
  const secondaryPath = token ? "/my-appointments" : "/login";

  useEffect(() => {
    if (location.hash === "#how-it-works") {
      document.getElementById("how-it-works")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [location.hash]);

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow">
            <span className="eyebrow-dot" />
            A simpler way to see your doctor
          </p>
          <h1>
            Good care starts with a <span>good time.</span>
          </h1>
          <p className="hero-description">
            Find a specialist, choose a time that works for you, and keep your
            appointments all in one place.
          </p>
          <div className="hero-actions">
            <Link className="button button--large" to={primaryPath}>
              {token ? "Book an appointment" : "Get started"}
              <span aria-hidden="true" className="button-arrow" />
            </Link>
            <Link className="text-link" to={secondaryPath}>
              {token ? "View my appointments" : "I already have an account"}
            </Link>
          </div>
          <div className="hero-note">
            <span className="note-check" aria-hidden="true" />
            <span>Simple booking. Clear appointment details. Less back and forth.</span>
          </div>
        </div>

        <div className="hero-art" role="img" aria-label="Illustration of the MediSlot appointment booking experience">
          <div className="art-halo art-halo--large" />
          <div className="art-halo art-halo--small" />
          <div className="art-spark art-spark--one" />
          <div className="art-spark art-spark--two" />
          <div className="booking-preview">
            <div className="preview-heading">
              <span className="preview-icon">
                <img alt="" src="/medislot-logo.svg" />
              </span>
              <span className="preview-label">YOUR NEXT VISIT</span>
            </div>
            <div className="preview-doctor">
              <div className="doctor-avatar" aria-hidden="true">+</div>
              <div>
                <strong>Care, on your schedule</strong>
                <span>Choose a doctor and visit type</span>
              </div>
            </div>
            <div className="preview-divider" />
            <div className="preview-options">
              <div>
                <span className="preview-option-icon"><CalendarIcon /></span>
                <span><small>DATE</small><strong>Pick a day</strong></span>
              </div>
              <div>
                <span className="preview-option-icon"><ClockIcon /></span>
                <span><small>TIME</small><strong>Find a slot</strong></span>
              </div>
            </div>
            <div className="preview-confirm">
              <span className="confirm-dot" />
              Your appointment, your way
            </div>
          </div>
          <div className="floating-note floating-note--top">
            <span className="floating-check" aria-hidden="true" />
            <span><strong>Easy to manage</strong><small>Your visits in one place</small></span>
          </div>
          <div className="floating-note floating-note--bottom">
            <span className="floating-clock"><ClockIcon /></span>
            <span><strong>Pick your time</strong><small>Choose an available slot</small></span>
          </div>
        </div>
      </section>

      <section className="benefit-strip" aria-label="MediSlot benefits">
        <div><span className="benefit-mark">01</span><span>Find a doctor</span></div>
        <span className="benefit-divider" />
        <div><span className="benefit-mark">02</span><span>Book a time</span></div>
        <span className="benefit-divider" />
        <div><span className="benefit-mark">03</span><span>Manage your visit</span></div>
      </section>

      <section className="features-section" id="how-it-works">
        <div className="section-heading">
          <p className="eyebrow">YOUR HEALTH, MADE EASIER</p>
          <h2>More time for what matters.</h2>
          <p>Everything you need to plan and keep track of a clinic visit.</p>
        </div>
        <div className="feature-grid">
          <article className="feature-card">
            <span className="feature-icon feature-icon--mint"><HeartIcon /></span>
            <h3>Choose your care</h3>
            <p>Explore available doctors and select the visit that suits you.</p>
            <Link to={primaryPath}>Find a doctor <span aria-hidden="true" className="text-arrow" /></Link>
          </article>
          <article className="feature-card">
            <span className="feature-icon feature-icon--blue"><CalendarIcon /></span>
            <h3>Book with confidence</h3>
            <p>See available dates, time slots, visit types, and fees before booking.</p>
            <Link to={primaryPath}>Start booking <span aria-hidden="true" className="text-arrow" /></Link>
          </article>
          <article className="feature-card">
            <span className="feature-icon feature-icon--peach"><ClockIcon /></span>
            <h3>Stay in the loop</h3>
            <p>Review your appointments and manage changes from your account.</p>
            <Link to={secondaryPath}>{token ? "View appointments" : "Sign in to continue"} <span aria-hidden="true" className="text-arrow" /></Link>
          </article>
        </div>
      </section>

      <section className="closing-cta">
        <div>
          <p className="eyebrow">YOUR NEXT STEP</p>
          <h2>Make room for better care.</h2>
          <p>Create an account and find a time that works for you.</p>
        </div>
        <Link className="button button--light" to={primaryPath}>
          {token ? "Book an appointment" : "Create your account"}
          <span aria-hidden="true" className="button-arrow" />
        </Link>
      </section>

      <footer className="home-footer">
        <span>{new Date().getFullYear()} MediSlot Clinic</span>
        <span>Care that fits your day.</span>
      </footer>
    </div>
  );
}
