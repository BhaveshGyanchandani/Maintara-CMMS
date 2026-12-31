"use client";

import { useState } from "react";

const fields = [
  { key: "daily", label: "Used or sold per day", min: 1, max: 40, unit: "units" },
  { key: "wait", label: "Days for a delivery to arrive", min: 1, max: 30, unit: "days" },
  { key: "spare", label: "Safety cushion", min: 0, max: 14, unit: "days" },
] as const;

export function ReorderCalculator() {
  const [v, setV] = useState({ daily: 6, wait: 5, spare: 2 });
  const during = v.daily * v.wait;
  const cushion = v.daily * v.spare;
  const level = during + cushion;

  return (
    <div className="calc">
      <div className="calc-inputs">
        {fields.map((f) => (
          <label key={f.key}>
            <span>{f.label}<output className="mono">{v[f.key]} {f.unit}</output></span>
            <input type="range" min={f.min} max={f.max} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) })} />
          </label>
        ))}
      </div>
      <div className="calc-result">
        <p>Set the reorder level to</p>
        <strong className="mono">{level}</strong>
        <div className="calc-bar" aria-hidden="true">
          <i style={{ flexGrow: during }} />
          <i style={{ flexGrow: cushion }} />
        </div>
        <p className="calc-key"><span>{during} used while you wait</span><span>{cushion} kept as cushion</span></p>
      </div>
    </div>
  );
}
