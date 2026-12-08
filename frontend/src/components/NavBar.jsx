import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { token, role, logout } = useAuth();

  return (
    <header className="site-header">
      <Link className="brand" to="/">
        MediSlot
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {token ? (
          <>
            <NavLink to="/book">Book appointment</NavLink>
            <NavLink to="/my-appointments">My appointments</NavLink>
            {role === "doctor" && <NavLink to="/doctor">Doctor panel</NavLink>}
            <button className="link-button" onClick={logout} type="button">
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/">Log in</NavLink>
        )}
      </nav>
    </header>
  );
}
