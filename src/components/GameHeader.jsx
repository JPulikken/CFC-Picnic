import React from "react";
import "./GameHeader.css";

const GameHeader = ({ title, subtitle, onHome }) => {
  return (
    <div className="game-header">
      <div className="logo-circle" onClick={onHome} title="Go to Home">
        ⛪
      </div>

      <div className="header-text">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
};

export default GameHeader;
