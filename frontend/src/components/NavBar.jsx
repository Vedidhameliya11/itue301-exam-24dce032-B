import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { token, role, logout } = useAuth();

  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <img alt="" className="brand-mark" height="40" src="/medislot-logo.svg" width="40" />
        <span>Medi<span className="brand-accent">Slot</span></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {token ? (
          <>
            {role === "patient" && (
              <>
                <NavLink to="/book">Book appointment</NavLink>
                <NavLink to="/my-appointments">My appointments</NavLink>
              </>
            )}
            {role === "doctor" && <NavLink to="/doctor">Doctor panel</NavLink>}
            {role === "admin" && <NavLink to="/admin">Admin panel</NavLink>}
            <button className="link-button" onClick={logout} type="button">
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/#how-it-works">How it works</NavLink>
            <NavLink to="/login">Log in</NavLink>
            <Link className="button button--small" to="/signup">
              Get started
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
