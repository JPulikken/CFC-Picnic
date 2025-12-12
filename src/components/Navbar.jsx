import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../index.css";

export default function Navbar() {
  const loc = useLocation();
  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand">CFC Picnic</Link>

        <nav className="nav-links">
          <Link
            to="/games"
            className={`nav-link ${loc.pathname.startsWith("/games") ? "active" : ""}`}
          >
            Games
          </Link>
        </nav>
      </div>
    </header>
  );
}
