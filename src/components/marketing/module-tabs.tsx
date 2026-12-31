"use client";

import { useState } from "react";
import { Icon, type IconName } from "../icons";

const modules: { id: string; icon: IconName; label: string; title: string; points: string[]; head: string[]; rows: string[][] }[] = [
  {
    id: "orders", icon: "order", label: "Work orders", title: "Every job has an owner and a date",
    points: ["Priority, due date and assignee on each order", "Open, in progress and done", "Comments and history kept with the job"],
    head: ["Order", "Task", "Status"],
    rows: [["WO-1042", "Replace drive bearings", "In progress"], ["WO-1041", "Grease gearbox", "Open"], ["WO-1039", "Change hydraulic filter", "Done"]],
  },
  {
    id: "assets", icon: "asset", label: "Assets", title: "Know what you look after",
    points: ["A code, location and criticality for each machine", "Mark a machine down or running", "Open orders counted per asset"],
    head: ["Code", "Asset", "State"],
    rows: [["CNV-01", "Infeed conveyor", "Running"], ["PRS-02", "Hydraulic press", "Down"], ["CMP-01", "Air compressor", "Running"]],
  },
  {
    id: "schedules", icon: "calendar", label: "Preventive", title: "Planned work that comes back by itself",
    points: ["An interval in days for each task", "Overdue and due-soon are marked", "Finishing the order moves the next date on"],
    head: ["Task", "Every", "Next due"],
    rows: [["Lubricate chain", "14 days", "Due soon"], ["Inspect belts", "30 days", "Scheduled"], ["Service compressor", "90 days", "Overdue"]],
  },
  {
    id: "parts", icon: "parts", label: "Spare parts", title: "Stock that matches the shelf",
    points: ["A reorder level for each part", "Usage booked against the work order", "Shortages flagged on the dashboard"],
    head: ["Part", "In stock", "State"],
    rows: [["Bearing 6204", "3", "Reorder"], ["V-belt B42", "9", "OK"], ["Seal kit", "5", "OK"]],
  },
];

export function ModuleTabs() {
  const [id, setId] = useState(modules[0].id);
  const current = modules.find((m) => m.id === id)!;
  return (
    <div className="modules">
      <div className="module-tabs" role="group" aria-label="Choose a module">
        {modules.map((m) => (
          <button key={m.id} type="button" aria-pressed={m.id === id} onClick={() => setId(m.id)}>
            <Icon name={m.icon} /> {m.label}
          </button>
        ))}
      </div>
      <div className="module-body" key={id}>
        <div>
          <h3>{current.title}</h3>
          <ul>{current.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
        <table className="mock">
          <caption>Example data</caption>
          <thead><tr>{current.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {current.rows.map((r) => <tr key={r[0]}>{r.map((c) => <td key={c}>{c}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
