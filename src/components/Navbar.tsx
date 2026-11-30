import "./Navbar.css";
import { NavLink } from "react-router-dom";
import {CircleUserRoundIcon} from "lucide-react";

export default function Navbar() {
  return (
    <nav className="navbar">

    <div className = "nav-tabs">
        <NavLink to="/" end className="nav-logo">LA LP</NavLink>
      <NavLink to="/" end className="nav-link">Opportunities</NavLink>
      <NavLink to="/map" className="nav-link">Map</NavLink>
      <NavLink to="/saved" className="nav-link">Saved</NavLink>
      </div>
      {/* Sign-in placeholder*/}
     
        <button className="nav-account" aria-label = "Sign in">
        <CircleUserRoundIcon size={28} strokeWidth ={1.4}/>
        </button>
    
    </nav>
  );
}