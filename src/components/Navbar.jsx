import React from "react";
import "./Navbar.css";

const Navbar = ({ onHome }) => {
  return (
    <nav className="navbar">
      <div className="navbar-left" onClick={onHome}>
        ⛪ Church Picnic Game
      </div>

      {/* 
      <div className="navbar-right">
        <button className="home-btn" onClick={onHome}>
          Home
        </button>
      </div>
      */}
    </nav>
  );
};

export default Navbar;