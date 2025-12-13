import React, { useMemo, useState, useRef, useEffect } from "react";
import members from "/src/data/mockMembers.js";

/* ---------- helpers ---------- */
function ensureLength(arr, n) {
  if (!arr || arr.length === 0) {
    return Array.from({ length: n }, (_, i) => ({
      id: 10000 + i,
      name: `Person ${i + 1}`,
      family: `F${Math.floor(i / 3)}`,
      img: "",
    }));
  }
  if (arr.length >= n) return arr.slice(0, n);
  const out = [];
  let idx = 0;
  while (out.length < n) {
    out.push({ ...arr[idx % arr.length] });
    idx++;
  }
  return out.slice(0, n);
}

/* ---------- Component ---------- */
export default function GuessFamilyBoard({ onHome }) {
  /* ---------- DATA ---------- */
  const gridMembers = useMemo(() => ensureLength(members, 12), []);

  const targetFamily = useMemo(() => {
    const families = Array.from(new Set(gridMembers.map((m) => m.family || "F0")));
    const sumIds = gridMembers.reduce((a, m) => a + (Number(m.id) || 0), 0);
    return families[sumIds % families.length];
  }, [gridMembers]);

  const familyMembers = useMemo(
    () => gridMembers.filter((m) => m.family === targetFamily),
    [gridMembers, targetFamily]
  );

  /* ---------- STATE ---------- */
  const [selectedIds, setSelectedIds] = useState([]);
  const [revealedNameId, setRevealedNameId] = useState(null);
  const [attemptsLeft, setAttemptsLeft] = useState(6);
  const [message, setMessage] = useState("");
  const [lastCheckResult, setLastCheckResult] = useState(null);

  /* ---------- DRAG ---------- */
  function onDragStart(e, id) {
    e.dataTransfer.setData("text/member-id", String(id));
  }
  function onDragOverField(e) {
    e.preventDefault();
  }
  function onDropToField(e) {
    e.preventDefault();
    const id = Number(e.dataTransfer.getData("text/member-id"));
    if (!id || selectedIds.includes(id)) return;
    setSelectedIds((s) => [...s, id]);
    setMessage("");
    setLastCheckResult(null);
  }

  function removeSelected(id) {
    setSelectedIds((s) => s.filter((x) => x !== id));
    setLastCheckResult(null);
  }

  function revealName(id) {
    setRevealedNameId((p) => (p === id ? null : id));
  }

  /* ---------- CHECK ---------- */
  function checkFamily() {
    const sel = new Set(selectedIds);
    const fam = new Set(familyMembers.map((m) => m.id));

    const correct = [...sel].filter((id) => fam.has(id));
    const wrong = [...sel].filter((id) => !fam.has(id));
    const missing = [...fam].filter((id) => !sel.has(id));

    if (wrong.length > 0) {
      setAttemptsLeft((a) => Math.max(0, a - 1));
      setMessage("Some selections are wrong. Try again!");
    } else if (missing.length === 0) {
      setMessage("Correct — family found!");
    } else {
      setMessage(`Missing ${missing.length} family member(s).`);
    }

    setLastCheckResult({ correct, wrong, missing });
  }

  function revealAll() {
    setSelectedIds(familyMembers.map((m) => m.id));
    setMessage("Family revealed");
    setLastCheckResult(null);
  }

  /* ---------- STATUS HELPER ---------- */
  function getStatus(id) {
    if (!lastCheckResult) return null;
    if (lastCheckResult.correct.includes(id)) return "correct";
    if (lastCheckResult.wrong.includes(id)) return "wrong";
    return null;
  }

  /* ---------- RENDER ---------- */
  return (
    <div
      style={{
        height: "100vh",
        background: "linear-gradient(180deg,#fffaf3,#fff6ec)",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Inter, system-ui",
      }}
    >
      {/* HEADER */}
      <header
        style={{
          height: 88,
          padding: "10px 22px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(0,0,0,0.05)",
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div
            onClick={onHome}
            style={{
              width: 46,
              height: 46,
              borderRadius: "50%",
              background: "linear-gradient(180deg,#f59e0b,#f97316)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              color: "#fff",
              fontWeight: 900,
              cursor: "pointer",
            }}
          >
            ⛪
          </div>
          <div>
            <div style={{ fontWeight: 900 }}>Guess the Family</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              Drag & drop photos to form a family
            </div>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 12, color: "#6b7280" }}>Target Family</div>
          <div style={{ fontWeight: 900 }}>{targetFamily}</div>
        </div>
      </header>

      {/* BODY */}
      <div style={{ flex: 1, display: "flex", gap: 24, padding: 22 }}>
        {/* LEFT */}
        <div style={{ flex: 1 }}>
          {/* DROP ZONE */}
          <div
            onDragOver={onDragOverField}
            onDrop={onDropToField}
            style={{
              minHeight: 110,
              border: "2px dashed rgba(159,120,60,0.3)",
              borderRadius: 12,
              padding: 12,
              display: "flex",
              gap: 12,
              background: "#fffaf0",
            }}
          >
            {selectedIds.map((id) => {
              const m = gridMembers.find((x) => x.id === id);
              const status = getStatus(id);

              return (
                <div key={id} style={{ position: "relative" }}>
                  {/* ICON OVERLAY */}
                  {status && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          status === "correct"
                            ? "rgba(16,185,129,0.85)"
                            : "rgba(239,68,68,0.85)",
                        borderRadius: 8,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 40,
                        fontWeight: 900,
                        color: "#fff",
                        zIndex: 2,
                      }}
                    >
                      {status === "correct" ? "✔" : "✖"}
                    </div>
                  )}

                  <div
                    onClick={() => revealName(id)}
                    style={{
                      width: 90,
                      height: 70,
                      background: "#fff",
                      borderRadius: 8,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    {m?.img ? (
                      <img
                        src={m.img}
                        alt={m.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          borderRadius: 8,
                        }}
                      />
                    ) : (
                      m?.name
                    )}
                  </div>

                  <button
                    onClick={() => removeSelected(id)}
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      borderRadius: "50%",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>

          {/* GRID */}
          <div
            style={{
              marginTop: 20,
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 16,
            }}
          >
            {gridMembers.map((m) => (
              <div
                key={m.id}
                draggable={!selectedIds.includes(m.id)}
                onDragStart={(e) => onDragStart(e, m.id)}
                style={{
                  background: "#fff",
                  borderRadius: 12,
                  padding: 10,
                  cursor: "grab",
                }}
              >
                <div
                  style={{
                    height: 80,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#6b7280",
                  }}
                >
                  {m.img ? (
                    <img
                      src={m.img}
                      alt={m.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    m.name
                  )}
                </div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>
                  {m.name.split(" ")[0]}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <aside style={{ width: 260 }}>
          <button
            onClick={checkFamily}
            style={{
              width: "100%",
              padding: 12,
              background: "linear-gradient(90deg,#f59e0b,#f97316)",
              color: "#fff",
              border: "none",
              borderRadius: 12,
              fontWeight: 900,
              cursor: "pointer",
            }}
          >
            Check Family
          </button>

          <button
            onClick={revealAll}
            style={{
              marginTop: 10,
              width: "100%",
              padding: 12,
              background: "#fff",
              borderRadius: 12,
              border: "1px solid rgba(0,0,0,0.1)",
            }}
          >
            Reveal
          </button>

          <div style={{ marginTop: 12, fontWeight: 800 }}>
            Attempts left: {attemptsLeft}
          </div>

          {message && (
            <div
              style={{
                marginTop: 10,
                fontWeight: 800,
                color: message.includes("Correct") ? "#10b981" : "#ef4444",
              }}
            >
              {message}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
