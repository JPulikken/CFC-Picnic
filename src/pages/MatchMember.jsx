// src/pages/MatchMember.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import members from "/src/data/mockMembers.js";
import { calculateScore } from "../utils/scoring";

const TOTAL_ROUNDS = 20;     // questions per session
const ROUND_TIME = 20;       // seconds per question
const NEXT_DELAY_MS = 900;   // delay before moving to next after correct
const FINAL_REDIRECT_MS = 1500; // delay before redirecting to landing after final round

/* --------------------------
   Helpers (defined first)
   -------------------------- */

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildOptions(target) {
  const others = members.filter((m) => m.id !== target.id);
  const picked = shuffle(others).slice(0, 3);
  return shuffle([target, ...picked]);
}

/* --------------------------
   Component
   -------------------------- */
export default function MatchMember() {
  // create initial shuffled pool once (lazy initializer)
  const [initialPool] = useState(() => shuffle(members));
  const poolRef = useRef(initialPool);
  const poolIndexRef = useRef(0);

  // initial target uses initialPool[0] — NO ref access during render
  const initialTarget = initialPool[0];

  // round & score
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);

  // current shown member + options
  const [target, setTarget] = useState(initialTarget);
  const [choices, setChoices] = useState(() => buildOptions(initialTarget));

  // UI state
  const [message, setMessage] = useState("");
  const [, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // timer refs/state
  const [secondsLeft, setSecondsLeft] = useState(ROUND_TIME);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);
  const mountedRef = useRef(true);

  /* nextTargetFromPool uses refs but only invoked in callbacks/effects */
  const nextTargetFromPool = useCallback(() => {
    poolIndexRef.current += 1;
    if (poolIndexRef.current >= poolRef.current.length) {
      poolRef.current = shuffle(members);
      poolIndexRef.current = 0;
    }
    return poolRef.current[poolIndexRef.current];
  }, []);

  /* startNewRound */
  const startNewRound = useCallback(
    (advanceRound = true) => {
      if (advanceRound) setRound((r) => Math.min(TOTAL_ROUNDS, r + 1));
      setAttempts(0);
      setMessage("");
      setLocked(false);
      setShowHint(false);

      const newTarget = nextTargetFromPool();
      setTarget(newTarget);
      setChoices(buildOptions(newTarget));
      setSecondsLeft(ROUND_TIME);
    },
    [nextTargetFromPool]
  );

  /* onTimeUp - declared before timer effect */
  const onTimeUp = useCallback(() => {
    if (!mountedRef.current) return;
    setMessage("Time's up — moving to next member");
    setLocked(true);

    timeoutRef.current = setTimeout(() => {
      if (round >= TOTAL_ROUNDS) {
        // final round reached -> finish and redirect
        setMessage("Session complete 🎉");
        // delay then redirect to landing page
        timeoutRef.current = setTimeout(() => {
          window.location.href = "/";
        }, FINAL_REDIRECT_MS);
      } else {
        startNewRound(true);
      }
      timeoutRef.current = null;
    }, 800);
  }, [round, startNewRound]);

  /* mount/unmount lifecycle cleanup */
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  /* timer effect - resets when 'target' changes */
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          onTimeUp(); // safe: declared above
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [target, onTimeUp]);

  /* handleChoice - uses functional setAttempts to avoid stale reads */
  function handleChoice(choice) {
    if (locked) return;
    setLocked(true);

    setAttempts((prevAttempts) => {
      const nextAttempts = prevAttempts + 1;
      const correct = choice.id === target.id;

      if (correct) {
        const earned = calculateScore("medium", nextAttempts);
        setScore((s) => s + earned);
        setMessage(`Correct! +${earned} pts`);

        timeoutRef.current = setTimeout(() => {
          if (round >= TOTAL_ROUNDS) {
            // final round finished -> show message and redirect
            setMessage("Session complete 🎉");
            timeoutRef.current = setTimeout(() => {
              window.location.href = "/";
            }, FINAL_REDIRECT_MS);
          } else {
            startNewRound(true);
          }
          timeoutRef.current = null;
        }, NEXT_DELAY_MS);
      } else {
        setMessage("Wrong — try again");
        // unlock quickly so the user can try again
        timeoutRef.current = setTimeout(() => {
          if (mountedRef.current) setLocked(false);
          timeoutRef.current = null;
        }, 600);
      }

      return nextAttempts;
    });
  }

  /* skip / hint handlers */
  function handleSkip() {
    if (locked) return;
    setMessage("Skipped");
    setLocked(true);
    timeoutRef.current = setTimeout(() => {
      if (round >= TOTAL_ROUNDS) {
        setMessage("Session complete 🎉");
        timeoutRef.current = setTimeout(() => {
          window.location.href = "/";
        }, FINAL_REDIRECT_MS);
      } else {
        startNewRound(true);
      }
      timeoutRef.current = null;
    }, 300);
  }

  function handleHint() {
    if (locked) return;
    setShowHint(true);
    setScore((s) => Math.max(0, s - 50));
    setMessage("Hint used (-50pts)");
  }

  /* derived UI values */
  const progressPercent = Math.round(((round - 1) / TOTAL_ROUNDS) * 100);
  const R = 28;
  const C = 2 * Math.PI * R;
  const timerFraction = secondsLeft / ROUND_TIME;
  const strokeDashoffset = Math.max(0, C * (1 - timerFraction));

  /* RENDER */
  return (
    <div className="match-page">
      <div className="match-top">
        <div className="match-brand-left">
          <div className="brand small">Church Picnic</div>
        </div>

        <div className="match-controls center">
          <div className="mode-pill">
            <button className="mode-active">Match Member</button>
            <button>Guess Family</button>
          </div>
        </div>

        <div className="match-actions-right">
          <button className="btn-quit">Quit Game</button>
        </div>
      </div>

      <div className="match-content">
        <aside className="left-panel">
          <div className="progress-row">
            <div className="progress-label">PROGRESS</div>
            <div className="progress-count">{Math.min(round, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}</div>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-inner" style={{ width: `${progressPercent}%` }} />
          </div>

          <div className="image-wrap">
            <img src={target?.img} alt={target?.name} className="member-photo" />
          </div>
        </aside>

        <main className="right-panel">
          <div className="question-header">
            <div className="small-note">QUESTION {round}</div>
            <h2 className="question-title">Who is this member?</h2>
            <p className="question-sub">Select the correct name from the options below.</p>
          </div>

          <div className="answers-grid">
            {choices.map((c, idx) => {
              const letter = String.fromCharCode(65 + idx);
              return (
                <button
                  key={c.id}
                  className={`answer-btn ${locked ? "disabled" : ""}`}
                  onClick={() => handleChoice(c)}
                  disabled={locked}
                >
                  <span className="answer-letter">{letter}</span>
                  <span className="answer-text">{c.name}</span>
                </button>
              );
            })}
          </div>

          <div className="hr" />

          <div className="controls-row">
            <button className="btn-hint" onClick={handleHint} disabled={showHint}>💡 Use Hint (-50pts)</button>
            <div style={{ flex: 1 }} />
            <button className="btn-skip" onClick={handleSkip}>Skip ▶︎</button>
          </div>

          {showHint && (
            <div className="hint-box">
              <strong>Hint:</strong> She joined the choir last summer and loves baking cookies for Sunday school.
            </div>
          )}
        </main>

        <div className="floating-right">
          <div className="score-badge">
            <div className="score-label">CURRENT SCORE</div>
            <div className="score-value">{score.toLocaleString()}</div>
          </div>

          <div className="timer-box">
            <svg className="timer-ring" width="68" height="68" viewBox="0 0 68 68">
              <g transform="translate(34,34)">
                <circle r={R} stroke="#eee" strokeWidth="6" fill="none" />
                <circle
                  r={R}
                  stroke="#f59e0b"
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${C}`}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90)"
                />
              </g>
            </svg>
            <div className="timer-digit">{secondsLeft}s</div>
          </div>
        </div>
      </div>

      <div className="match-footer">
        <div className="status-message">{message}</div>
      </div>
    </div>
  );
}
