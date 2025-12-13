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

  const longPressTimer = useRef(null);
  useEffect(() => () => longPressTimer.current && clearTimeout(longPressTimer.current), []);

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
  }

  /* ---------- STYLES ---------- */
  const pageStyle = {
    height: "100vh",
    background: "linear-gradient(180deg,#fffaf3,#fff6ec)",
    display: "flex",
    flexDirection: "column",
    fontFamily: "Inter, system-ui",
    color: "#1f2937",
  };

  /* ---------- RENDER ---------- */
  return (
    <div style={pageStyle}>
      {/* HEADER */}
      <header
        style={{
          height: 88,
          padding: "10px 22px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(96,94,30,0.04)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            onClick={onHome}
            style={{
              width: 46,
              height: 46,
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
            <div style={{ fontWeight: 900, fontSize: 18 }}>Guess the Family</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              Drag & drop photos to form a family
            </div>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 12, color: "#6b7280" }}>Target family</div>
          <div style={{ fontWeight: 900 }}>{targetFamily}</div>
        </div>
      </header>

      {/* BODY */}
      <div style={{ flex: 1, display: "flex", gap: 24, padding: "16px 22px" }}>
        {/* LEFT */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
          {/* DROP ZONE */}
          <div
            onDragOver={onDragOverField}
            onDrop={onDropToField}
            style={{
              height: 110,
              borderRadius: 12,
              border: "2px dashed rgba(159,120,60,0.25)",
              background: "#fffaf0",
              padding: 12,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            {selectedIds.length === 0 && (
              <div style={{ color: "#6b7280", fontWeight: 700 }}>
                Drop photos here
              </div>
            )}
            {selectedIds.map((id) => {
              const m = gridMembers.find((x) => x.id === id);
              return (
                <div key={id} style={{ position: "relative" }}>
                  <div
                    onClick={() => revealName(id)}
                    style={{
                      width: 88,
                      height: 66,
                      borderRadius: 8,
                      background: "#fff",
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
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <div style={{ color: "#6b7280" }}>{m?.name}</div>
                    )}
                  </div>

                  <button
                    onClick={() => removeSelected(id)}
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      borderRadius: 999,
                      border: "none",
                      background: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>

          {/* 4 × 3 GRID */}
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gridTemplateRows: "repeat(3, 1fr)",
              gap: 20,
            }}
          >
            {gridMembers.map((m) => (
              <div
                key={m.id}
                draggable={!selectedIds.includes(m.id)}
                onDragStart={(e) => onDragStart(e, m.id)}
                onClick={() => revealName(m.id)}
                style={{
                  background: "#fff",
                  borderRadius: 12,
                  padding: 10,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  cursor: "grab",
                }}
              >
                {m.img ? (
                  <img
                    src={m.img}
                    alt={m.name}
                    style={{
                      width: "100%",
                      height: 84,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      height: 84,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#6b7280",
                    }}
                  >
                    {m.name}
                  </div>
                )}

                <div style={{ fontWeight: 800, fontSize: 13 }}>
                  {m.name.split(" ")[0]}
                </div>

                {revealedNameId === m.id && (
                  <div style={{ fontSize: 12, fontWeight: 800 }}>
                    {m.name}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <aside style={{ width: 280, display: "flex", flexDirection: "column", gap: 12 }}>
          <button
            onClick={checkFamily}
            style={{
              background: "linear-gradient(90deg,#f59e0b,#f97316)",
              color: "#fff",
              border: "none",
              padding: "12px",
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
              background: "#fff",
              border: "1px solid rgba(96,94,30,0.06)",
              padding: "12px",
              borderRadius: 12,
              cursor: "pointer",
            }}
          >
            Reveal
          </button>

          <div style={{ fontWeight: 800 }}>Attempts left: {attemptsLeft}</div>

          {message && (
            <div
              style={{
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
