import "./Navbar.css";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/login");
  }

  return (
    <nav className="navbar">

    <div className = "nav-tabs">
        <NavLink to="/" end className="nav-logo">LA LP</NavLink>
      <NavLink to="/" end className="nav-link">Opportunities</NavLink>
      <NavLink to="/map" className="nav-link">Map</NavLink>
      <NavLink to="/saved" className="nav-link">Saved</NavLink>
      </div>
      {/* Sign-in placeholder*/}
      <div className="nav-account">
        {user ? (
          <button type="button" className="nav-button" onClick={handleSignOut}>
            Sign Out
          </button>
        ):(
          <NavLink to="/login" className="nav-button">
            Sign in
          </NavLink>
        )}
      </div>
    </nav>
  );
}