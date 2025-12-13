import "./LandingPage.css";

export default function LandingPage({ onSelectMode }) {
  return (
    <div className="landing-page">
      <div className="landing-container">
        {/* Top Message */}
        <div className="landing-intro">
          <h1>CFC – Family Game</h1>
          <p>Can you guess all the church members?</p>
        </div>

        {/* Choose Mode */}
        <div className="landing-header">
          <h2>Choose a Mode</h2>
          <p>Select a challenge type to get started</p>
        </div>

        {/* Mode Cards */}
        <div className="mode-grid">
          {/* Match Member */}
          <button
            className="mode-card clickable"
            onClick={() => onSelectMode("match")}
          >
            <div className="mode-icon yellow">👤</div>

            <div className="mode-content">
              <h3>Match the Member</h3>
              <p>
                Can you match the name to the face? A series of photos will
                appear—how many can you identify correctly?
              </p>

              <span className="start-btn yellow-text">
                START ROUND →
              </span>
            </div>
          </button>

          {/* Guess Family */}
          <button
            className="mode-card clickable"
            onClick={() => onSelectMode("family")}
          >
            <div className="mode-icon blue">👨‍👩‍👧</div>

            <div className="mode-content">
              <h3>Guess the Family</h3>
              <p>
                Who belongs to whom? Connect parents, kids, and siblings
                together in this fast-paced connection game.
              </p>

              <span className="start-btn blue-text">
                START ROUND →
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
