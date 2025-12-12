// src/pages/GuessFamily.jsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import members from "/src/data/mockMembers.js";

/**
 * GuessFamily.jsx
 * Game:
 * - Select everyone who belongs to the target member’s family
 * - 20s timer, auto-locks when time ends
 * - Score awarded based on correct/wrong/missed selections
 * - After final round → auto redirect to landing page
 */

const TOTAL_ROUNDS = 20;
const ROUND_TIME = 20;
const LOCK_DELAY_MS = 800;

/* ---------------------- Helpers ---------------------- */

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildGridForTarget(target, count = 9) {
  const others = members.filter((m) => m.id !== target.id);
  const sameFamily = others.filter((m) => m.family === target.family);
  const diffFamily = others.filter((m) => m.family !== target.family);

  const desiredFamilyCount = Math.min(3, Math.max(1, sameFamily.length));
  const chosenFamily = shuffle(sameFamily).slice(0, desiredFamilyCount);
  const needed = count - chosenFamily.length;
  const chosenDiff = shuffle(diffFamily).slice(0, needed);

  return shuffle([...chosenFamily, ...chosenDiff]).slice(0, count);
}

function computeScoreForSelection(grid, target, selectedSet) {
  const correctSet = new Set(grid.filter((g) => g.family === target.family).map((g) => g.id));

  let correct = 0;
  let wrong = 0;

  for (const id of selectedSet) {
    if (correctSet.has(id)) correct++;
    else wrong++;
  }

  const missed = Array.from(correctSet).filter((id) => !selectedSet.has(id)).length;

  const points = Math.max(0, correct * 100 - wrong * 40 - missed * 20);

  return { points, correct, wrong, missed };
}

/* ---------------------- Component ---------------------- */

export default function GuessFamily() {
  const [initialPool] = useState(() => shuffle(members));
  const poolRef = useRef(initialPool);
  const poolIndexRef = useRef(0);

  const initialTarget = initialPool[0];

  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);

  const [target, setTarget] = useState(initialTarget);
  const [grid, setGrid] = useState(() => buildGridForTarget(initialTarget));

  const [selectedIds, setSelectedIds] = useState(new Set());
  const [locked, setLocked] = useState(false);
  const [message, setMessage] = useState("");
  const [, setShowResult] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(() => ROUND_TIME);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);

  const mountedRef = useRef(true);

  /* ---------------------- Pool rotation ---------------------- */

  const nextTargetFromPool = useCallback(() => {
    poolIndexRef.current += 1;

    if (poolIndexRef.current >= poolRef.current.length) {
      poolRef.current = shuffle(members);
      poolIndexRef.current = 0;
    }

    return poolRef.current[poolIndexRef.current];
  }, []);

  /* ---------------------- Start new round ---------------------- */

  const startNewRound = useCallback(
    (advance = true) => {
      if (advance) setRound((r) => Math.min(TOTAL_ROUNDS, r + 1));

      setSelectedIds(new Set());
      setLocked(false);
      setMessage("");
      setShowResult(false);

      const newTarget = nextTargetFromPool();
      setTarget(newTarget);
      setGrid(buildGridForTarget(newTarget));
      setSecondsLeft(ROUND_TIME);
    },
    [nextTargetFromPool]
  );

  /* ---------------------- Cleanup on unmount ---------------------- */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  /* ---------------------- handleLock BEFORE onTimeUp ---------------------- */

  const handleLock = useCallback(
    (fromTimer = false) => {
      if (locked) return;

      setLocked(true);

      const { points, correct, wrong, missed } =
        computeScoreForSelection(grid, target, selectedIds);

      setScore((s) => s + points);

      const msg = fromTimer
        ? `Time ended. +${points} pts — ${correct} correct, ${wrong} wrong`
        : `Locked in: +${points} pts — ${correct} correct, ${wrong} wrong, ${missed} missed`;

      setMessage(msg);
      setShowResult(true);

      timeoutRef.current = setTimeout(() => {
        if (round >= TOTAL_ROUNDS) {
          setMessage("Session complete 🎉");

          // REDIRECT AFTER FINAL ROUND
          timeoutRef.current = setTimeout(() => {
            window.location.href = "/";
          }, 1500);

        } else {
          startNewRound(true);
        }

        timeoutRef.current = null;
      }, LOCK_DELAY_MS);
    },
    [grid, target, selectedIds, round, startNewRound, locked]
  );

  /* ---------------------- onTimeUp AFTER handleLock ---------------------- */

  const onTimeUp = useCallback(() => {
    setMessage("Time's up — auto-locking");
    handleLock(true);
  }, [handleLock]);

  /* ---------------------- Timer Effect ---------------------- */

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;

          if (!locked) onTimeUp();

          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [target, onTimeUp, locked]);

  /* ---------------------- Selection ---------------------- */

  function toggleSelect(id) {
    if (locked) return;

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  /* ---------------------- Skip ---------------------- */

  function handleSkip() {
    if (locked) return;

    setMessage("Skipped");
    setLocked(true);

    timeoutRef.current = setTimeout(() => {
      if (round >= TOTAL_ROUNDS) {
        setMessage("Session complete 🎉");

        timeoutRef.current = setTimeout(() => {
          window.location.href = "/";
        }, 1500);

      } else {
        startNewRound(true);
      }

      timeoutRef.current = null;
    }, 300);
  }

  /* ---------------------- Derived UI ---------------------- */

  const progressPercent = Math.round(((round - 1) / TOTAL_ROUNDS) * 100);

  /* ---------------------- Render ---------------------- */

  return (
    <div className="guess-family-page">
      {/* HEADER */}
      <div className="gf-top">
        <div className="gf-back">← Church Picnic Games</div>

        <div className="gf-header-pill">
          <div className="gf-left">
            <div className="pill-item">
              <div className="pill-label">CURRENT ROUND</div>
              <div className="pill-value">
                {Math.min(round, TOTAL_ROUNDS)} of {TOTAL_ROUNDS}
              </div>
            </div>
          </div>

          <div className="gf-center">
            <div className="pill-value-big">{score}</div>
            <div className="pill-label">SCORE</div>
          </div>

          <div className="gf-right">
            <div className="pill-timer">
              <div className="timer-bar-outer">
                <div
                  className="timer-bar-inner"
                  style={{ width: `${(secondsLeft / ROUND_TIME) * 100}%` }}
                />
              </div>
              <div className="high-score">High Score: 450</div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div className="gf-main">
        <div className="gf-target">
          <div className="target-avatar">
            <img src={target?.img} alt={target?.name} />
            <div className="target-badge">🔍</div>
          </div>

          <h2 className="gf-title">
            Who belongs to <span className="target-name">{target?.name}</span>?
          </h2>
          <p className="gf-sub">Select her family members from the crowd below.</p>
        </div>

        <div className="gf-grid">
          {grid.map((person) => {
            const isSelected = selectedIds.has(person.id);
            const isCorrect = person.family === target.family;
            const showAsCorrect = locked && isCorrect;
            const showAsWrong = locked && !isCorrect && isSelected;

            return (
              <button
                key={person.id}
                className={`gf-card ${isSelected ? "selected" : ""} ${
                  showAsCorrect ? "correct" : ""
                } ${showAsWrong ? "wrong" : ""}`}
                onClick={() => toggleSelect(person.id)}
                disabled={locked}
              >
                <div className="gf-card-inner">
                  <img src={person.img} alt={person.name} />
                  {isSelected && <div className="checkmark">✓</div>}
                </div>
                <div className="gf-name">{person.name.split(" ")[0]}</div>
              </button>
            );
          })}
        </div>

        <div className="gf-controls">
          <button className="btn-ghost" onClick={handleSkip} disabled={locked}>
            ⏭ Skip
          </button>

          <button className="btn-lock" onClick={() => handleLock(false)} disabled={locked}>
            🔒 Lock in Answer
          </button>
        </div>

        <div className="gf-footer">
          <div className="gf-progress">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="status-text">{message}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
