"use client";

import { useState } from "react";

const reorderAt = 4;
const shelfSize = 12;

type Move = { what: string; who: string; change: string; left: number };
const history: Move[] = [
  { what: "Opening stock", who: "Manager", change: "+10", left: 10 },
  { what: "Used on WO-1042", who: "Technician", change: "−4", left: 6 },
  { what: "Used on WO-1043", who: "Technician", change: "−3", left: 3 },
  { what: "Delivery received", who: "Manager", change: "+9", left: 12 },
];

const steps = [
  { tab: "Set up", title: "Add the part once", who: "Manager", where: "Inventory → Add a part",
    text: "Enter its name, how many are on the shelf and the level at which you want a warning.",
    screen: { heading: "Add a part", rows: [["Name", "Bearing 6204"], ["In stock", "10"], ["Reorder at", "4"]], button: "Add part" },
    result: "The shelf shows 10. Nothing to do yet." },
  { tab: "Use", title: "Book what the job took", who: "Technician", where: "Work order → Parts used",
    text: "While on the job, pick the part and the quantity. There is no separate stock sheet to update.",
    screen: { heading: "WO-1042 · Replace drive bearings", rows: [["Part", "Bearing 6204"], ["Quantity", "4"]], button: "Record part used" },
    result: "Stock drops from 10 to 6, linked to WO-1042." },
  { tab: "Reorder", title: "The shortage shows itself", who: "Everyone", where: "Dashboard → Stock watch",
    text: "A second job uses 3 more. Stock is now at or below 4, so the part is flagged. You place the order with your supplier.",
    screen: { heading: "Stock watch", rows: [["Bearing 6204", "3 left"], ["Reorder level", "4"]], button: "" },
    result: "Flagged for reorder while you still have 3 in hand." },
  { tab: "Receive", title: "Book the delivery in", who: "Manager", where: "Inventory → Add",
    text: "When the box arrives, add what you received. The warning clears by itself.",
    screen: { heading: "Bearing 6204", rows: [["Quantity received", "9"]], button: "Add" },
    result: "Stock is 12, and every change is on record." },
];

export function StockStory() {
  const [active, setActive] = useState(0);
  const step = steps[active];
  const stock = history[active].left;
  const low = stock <= reorderAt;
  const last = active === steps.length - 1;

  return (
    <div className="story">
      <ol className="story-steps">
        {steps.map((s, i) => (
          <li key={s.tab} className={i < active ? "done" : ""}>
            <button type="button" aria-current={i === active ? "step" : undefined} onClick={() => setActive(i)}>
              <span className="num">{i < active ? "✓" : i + 1}</span>{s.tab}
            </button>
          </li>
        ))}
      </ol>

      <div className="story-body">
        <div className="story-text" key={`text-${active}`}>
          <p className="who-tag">{step.who} · {step.where}</p>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
          <p className={`outcome ${low ? "low" : ""}`}>{step.result}</p>
        </div>

        <figure className="screen" key={`screen-${active}`}>
          <figcaption>What you see</figcaption>
          <strong>{step.screen.heading}</strong>
          <dl>
            {step.screen.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {step.screen.button ? <span className="fake-button">{step.screen.button}</span> : <span className="badge warn">Reorder</span>}
        </figure>

        <div className="gauge">
          <p><span>Bin A-07</span><span className={`badge ${low ? "warn" : "ok"}`}>{low ? "Reorder" : "OK"}</span></p>
          <strong className="mono">{stock}<small> in stock</small></strong>
          <div className={`slots ${low ? "low" : ""}`} aria-hidden="true">
            {Array.from({ length: shelfSize }, (_, i) => (
              <span key={i} className={`${i < stock ? "full" : ""} ${i === reorderAt - 1 ? "mark" : ""}`} />
            ))}
          </div>
          <p className="gauge-key">The line marks the reorder level of {reorderAt}</p>
        </div>
      </div>

      <table className="ledger">
        <thead><tr><th>Movement</th><th>By</th><th>Change</th><th>Stock after</th></tr></thead>
        <tbody>
          {history.slice(0, active + 1).map((m) => (
            <tr key={m.what}><td>{m.what}</td><td>{m.who}</td><td className="mono">{m.change}</td><td className="mono">{m.left}</td></tr>
          ))}
        </tbody>
      </table>

      <div className="story-nav">
        <button type="button" className="secondary" disabled={active === 0} onClick={() => setActive(active - 1)}>Back</button>
        <span>Step {active + 1} of {steps.length}</span>
        <button type="button" onClick={() => setActive(last ? 0 : active + 1)}>{last ? "Start again" : `Next: ${steps[active + 1].tab}`}</button>
      </div>
    </div>
  );
}
