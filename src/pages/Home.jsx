import React from "react";
import { Link } from "react-router-dom";
import "../index.css";

export default function Home() {
  return (
    <div className="page-root">
      <div className="hero">
        <h1 className="hero-title">WELCOME</h1>
      </div>

      <div className="features-wrap">
        <div className="feature-card card-indigo">
          <div className="card-left">
            <div className="card-visual">
              <div className="visual-inner" />
            </div>
          </div>

          <div className="card-right">
            <h3 className="card-title">Match the Member</h3>
            <p className="card-desc">
              Can you match the name to the face? A series of photos will appear — how many can you identify correctly?
            </p>

            <div className="card-actions">
              <Link to="/games/match-member" className="btn btn-primary">
                Start Round →
              </Link>
            </div>
          </div>
        </div>

        <div className="feature-card card-emerald">
          <div className="card-left">
            <div className="card-visual">
              <div className="visual-inner" />
            </div>
          </div>

          <div className="card-right">
            <h3 className="card-title">Guess the Family</h3>
            <p className="card-desc">
              Who belongs to whom? Connect parents, kids, and siblings together in this fast-paced connection game.
            </p>

            <div className="card-actions">
              <Link to="/games/guess-family" className="btn btn-primary-emerald">
                Start Round →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
