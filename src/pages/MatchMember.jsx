import React, { useMemo, useState, useRef, useEffect } from "react";
import members from "/src/data/mockMembers.js";

/* ---------- helpers ---------- */
function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function ensureLength(arr, n) {
  if (!arr || arr.length === 0) {
    return Array.from({ length: n }, (_, i) => ({
      id: 1000 + i,
      name: `Person ${i + 1}`,
      gender: i % 2 === 0 ? "male" : "female",
      img: "",
    }));
  }
  const out = [];
  let idx = 0;
  while (out.length < n) {
    out.push({ ...arr[idx % arr.length] });
    idx++;
  }
  return out.slice(0, n);
}

/* ---------- Component ---------- */
export default function MatchMember({ onHome }) {
  /* -------- STATE -------- */
  const [genderFilter, setGenderFilter] = useState("male");
  const [errors, setErrors] = useState(0);
  const [revealAll, setRevealAll] = useState(false);
  const [wrongMarks, setWrongMarks] = useState({});
  const wrongTimersRef = useRef({});

  /* -------- FILTERED MEMBERS -------- */
  const gridMembers = useMemo(() => {
    const filtered = members.filter(
      (m) => m.gender === (genderFilter === "male" ? "male" : "female")
    );
    return shuffle(ensureLength(filtered, 12));
  }, [genderFilter]);

  const initialLabels = useMemo(
    () => shuffle(gridMembers.map((m) => ({ id: m.id, name: m.name }))),
    [gridMembers]
  );

  const [labelPool, setLabelPool] = useState(initialLabels);
  const [assignments, setAssignments] = useState(
    () => Object.fromEntries(gridMembers.map((m) => [m.id, null]))
  );

  /* -------- RESET ON TOGGLE -------- */
  useEffect(() => {
    setLabelPool(initialLabels);
    setAssignments(Object.fromEntries(gridMembers.map((m) => [m.id, null])));
    setErrors(0);
    setRevealAll(false);
    setWrongMarks({});
  }, [initialLabels, gridMembers]);

  useEffect(() => {
    return () => {
      Object.values(wrongTimersRef.current).forEach(clearTimeout);
      wrongTimersRef.current = {};
    };
  }, []);

  const namedCount = Object.values(assignments).filter(Boolean).length;

  /* -------- DRAG LOGIC -------- */
  function onDragOverPhoto(e) {
    e.preventDefault();
  }

  function onDropOnPhoto(e, photo) {
    e.preventDefault();
    const raw = e.dataTransfer.getData("application/json");
    if (!raw || assignments[photo.id]) return;

    const label = JSON.parse(raw);

    if (label.id === photo.id) {
      setAssignments((p) => ({ ...p, [photo.id]: label }));
      setLabelPool((p) => p.filter((l) => l.id !== label.id));
    } else {
      setErrors((c) => c + 1);
      setWrongMarks((p) => ({ ...p, [photo.id]: true }));
      clearTimeout(wrongTimersRef.current[photo.id]);
      wrongTimersRef.current[photo.id] = setTimeout(() => {
        setWrongMarks((p) => {
          const cp = { ...p };
          delete cp[photo.id];
          return cp;
        });
      }, 900);
    }
  }

  function unassign(photoId) {
    const assigned = assignments[photoId];
    if (!assigned) return;
    setAssignments((p) => ({ ...p, [photoId]: null }));
    setLabelPool((p) => shuffle([assigned, ...p]));
  }

  function handleEnd() {
    const filled = { ...assignments };
    gridMembers.forEach((m) => {
      if (!filled[m.id]) filled[m.id] = { id: m.id, name: m.name };
    });
    setAssignments(filled);
    setLabelPool([]);
    setRevealAll(true);
  }

  /* -------- HELPERS -------- */
  function isCorrectAssignment(photoId) {
    const assigned = assignments[photoId];
    return assigned && assigned.id === photoId;
  }

  /* -------- LAYOUT -------- */
  const headerHeight = 110;
  const gridGap = 28;
  const rows = 3;

  const rowHeightCalc = `calc((100vh - ${headerHeight}px - ${
    (rows - 1) * gridGap
  }px - 40px) / ${rows})`;

  const pageStyle = {
    height: "100vh",
    overflow: "hidden",
    background: "linear-gradient(180deg,#fffaf3,#fff6ec)",
    fontFamily: "Inter, system-ui",
    display: "flex",
    flexDirection: "column",
    color: "#1f2937",
  };

  /* -------- RENDER -------- */
  return (
    <div style={pageStyle}>
      {/* HEADER */}
      <header
        style={{
          height: headerHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 20px",
          borderBottom: "1px solid rgba(96,94,30,0.04)",
        }}
      >
        {/* LEFT */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            onClick={onHome}
            style={{
              width: 52,
              height: 52,
              borderRadius: 999,
              background: "linear-gradient(180deg,#f59e0b,#f97316)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 900,
              cursor: "pointer",
            }}
          >
            ⛪
          </div>

          <div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>
              Church Picnic Games
            </div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              Drag-to-Name — single round
            </div>
          </div>

          {/* TOGGLE */}
          <div
            style={{
              display: "flex",
              background: "#e6c39a",
              borderRadius: 999,
              padding: 4,
              marginLeft: 24,
              minWidth: 260,
            }}
          >
            {["male", "female"].map((g) => (
              <button
                key={g}
                onClick={() => setGenderFilter(g)}
                style={{
                  flex: 1,
                  padding: "10px 16px",
                  borderRadius: 999,
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 900,
                  background:
                    genderFilter === g ? "#f59e0b" : "transparent",
                }}
              >
                {g === "male" ? "Brothers" : "Sisters"}
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "#6b7280" }}>Errors</div>
            <div style={{ fontWeight: 900, color: "#ef4444" }}>{errors}</div>
          </div>

          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "#6b7280" }}>Named</div>
            <div style={{ fontWeight: 900 }}>
              {namedCount} / {gridMembers.length}
            </div>
          </div>

          <button
            onClick={handleEnd}
            style={{
              background: "linear-gradient(90deg,#ef6b61,#ff7a7a)",
              color: "#fff",
              border: "none",
              padding: "8px 12px",
              borderRadius: 10,
              fontWeight: 900,
            }}
          >
            End (Reveal)
          </button>
        </div>
      </header>

      {/* BODY */}
      <div style={{ flex: 1, display: "flex", gap: 32, padding: 20 }}>
        {/* GRID */}
        <section
          style={{
            width: "68%",
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gridTemplateRows: `repeat(${rows}, ${rowHeightCalc})`,
            gap: gridGap,
          }}
        >
          {gridMembers.map((m) => {
            const assigned = assignments[m.id];
            const wrong = wrongMarks[m.id];
            const correct = isCorrectAssignment(m.id);

            return (
              <div
                key={m.id}
                onDragOver={onDragOverPhoto}
                onDrop={(e) => onDropOnPhoto(e, m)}
                style={{
                  background: "#fff",
                  borderRadius: 12,
                  padding: 10,
                  position: "relative",
                }}
              >
                {/* PHOTO */}
                <div
                  style={{
                    height: "65%",
                    borderRadius: 10,
                    background: "#f8f6f3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {m.img ? (
                    <img
                      src={m.img}
                      alt={m.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: 10,
                      }}
                    />
                  ) : (
                    <div style={{ color: "#6b7280" }}>{m.name}</div>
                  )}
                </div>

                {/* PILL */}
                <div style={{ marginTop: 8, textAlign: "center" }}>
                  {assigned ? (
                    <div
                      style={{
                        background: correct ? "#dcfce7" : "#fde6c8",
                        color: correct ? "#166534" : "#1f2937",
                        padding: "6px 12px",
                        borderRadius: 999,
                        fontWeight: 900,
                        fontSize: 13,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        border: correct
                          ? "1px solid #22c55e"
                          : "1px solid transparent",
                      }}
                    >
                      {assigned.name}
                      {correct && <span>✔</span>}
                      {!revealAll && (
                        <button
                          onClick={() => unassign(m.id)}
                          style={{
                            marginLeft: 6,
                            border: "none",
                            background: "transparent",
                            cursor: "pointer",
                            fontWeight: 900,
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ) : (
                    <div
                      style={{
                        fontSize: 13,
                        color: "#6b7280",
                        background: "#fff7ed",
                        padding: "6px 12px",
                        borderRadius: 999,
                      }}
                    >
                      Drop name here
                    </div>
                  )}
                </div>

                {/* WRONG OVERLAY */}
                {wrong && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 28,
                      color: "#ef4444",
                      fontWeight: 900,
                    }}
                  >
                    ✕
                  </div>
                )}

                {/* REVEAL */}
                {revealAll && (
                  <div
                    style={{
                      position: "absolute",
                      bottom: 6,
                      left: 6,
                      right: 6,
                      background: "#fff",
                      padding: 6,
                      borderRadius: 6,
                      fontSize: 12,
                      fontWeight: 900,
                      textAlign: "center",
                    }}
                  >
                    {m.name}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* NAME POOL */}
        <aside style={{ width: "32%" }}>
          <div
            style={{
              background: "#fff",
              padding: 12,
              borderRadius: 12,
              height: "100%",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              {labelPool.map((label) => (
                <div
                  key={label.id}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData(
                      "application/json",
                      JSON.stringify(label)
                    )
                  }
                  style={{
                    background: "#fff",
                    borderRadius: 999,
                    padding: "8px 10px",
                    textAlign: "center",
                    cursor: "grab",
                    fontWeight: 800,
                    border: "1px solid rgba(96,94,30,0.06)",
                  }}
                >
                  {label.name}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
