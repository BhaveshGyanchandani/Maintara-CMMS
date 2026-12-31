"use client";

import { useEffect, useState } from "react";

const reorderAt = 4;
const steps = [
  { bearing: 7, order: "Open", note: "WO-1042 raised for the infeed conveyor" },
  { bearing: 7, order: "In progress", note: "Technician starts the job" },
  { bearing: 3, order: "In progress", note: "4 bearings recorded against WO-1042" },
  { bearing: 3, order: "Done", note: "Bearing 6204 is at its reorder level: flagged" },
  { bearing: 11, order: "Done", note: "Delivery booked in: 8 added to stock" },
];

/** Looping example of how using a part moves stock. Illustrative data only. */
export function LiveBoard() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % steps.length), 2600);
    return () => clearInterval(timer);
  }, [playing]);

  const now = steps[step];
  const rows = [
    ["Bearing 6204", now.bearing, reorderAt],
    ["V-belt B42", 9, 3],
    ["Hydraulic seal kit", 5, 2],
  ] as const;

  return (
    <figure className="board">
      <div className="board-head">
        <span className="mono">WO-1042</span>
        <strong>Replace drive bearings</strong>
        <span className={`pill ${now.order === "Done" ? "ok" : now.order === "Open" ? "" : "warn"}`}>{now.order}</span>
      </div>
      <ul className="levels">
        {rows.map(([name, stock, min]) => (
          <li key={name} className={stock <= min ? "low" : ""}>
            <span>{name}</span>
            <span className="meter" style={{ "--fill": stock / 12, "--mark": min / 12 } as React.CSSProperties}><i /></span>
            <span className="mono">{stock}</span>
            <span className="flag">{stock <= min ? "Reorder" : "OK"}</span>
          </li>
        ))}
      </ul>
      <p className="ticker" key={step}>{now.note}</p>
      <figcaption>
        Example data
        <button type="button" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>
      </figcaption>
    </figure>
  );
}
