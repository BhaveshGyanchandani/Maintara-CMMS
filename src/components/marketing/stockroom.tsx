"use client";

import { useEffect, useRef, useState } from "react";
import { StockMeter } from "../stock-meter";

type Item = { name: string; bin: string; stock: number; reorderAt: number; pack: number };
type Business = { label: string; verb: string; job: string; items: Item[] };

const item = (name: string, bin: string, stock: number, reorderAt: number, pack: number): Item =>
  ({ name, bin, stock, reorderAt, pack });

const businesses: Business[] = [
  { label: "Factory", verb: "Use", job: "on a repair job", items: [
    item("Bearing 6204", "A-01", 14, 6, 10), item("V-belt B42", "A-02", 9, 4, 6), item("Seal kit", "A-03", 5, 3, 5),
    item("Oil filter", "B-01", 11, 5, 12), item("Contactor 24V", "B-02", 4, 2, 4), item("Grease cartridge", "B-03", 18, 8, 24),
  ] },
  { label: "Local shop", verb: "Take", job: "off the shelf", items: [
    item("Rice 5 kg", "S-01", 16, 6, 10), item("Cooking oil 1 L", "S-02", 12, 8, 24), item("Sugar 1 kg", "S-03", 20, 8, 20),
    item("Tea 500 g", "S-04", 7, 4, 12), item("Bath soap", "S-05", 22, 10, 36), item("Matchboxes", "S-06", 9, 6, 20),
  ] },
  { label: "Garage", verb: "Fit", job: "to a vehicle", items: [
    item("Brake pad set", "G-01", 8, 4, 8), item("Spark plug", "G-02", 24, 10, 40), item("Engine oil 1 L", "G-03", 15, 8, 24),
    item("Air filter", "G-04", 6, 3, 10), item("Wiper blade", "G-05", 10, 4, 10), item("Headlight bulb", "G-06", 5, 4, 12),
  ] },
  { label: "Facility", verb: "Issue", job: "for upkeep", items: [
    item("LED tube", "F-01", 18, 8, 20), item("Tap washer", "F-02", 30, 12, 50), item("AC filter", "F-03", 7, 4, 8),
    item("Door closer", "F-04", 3, 2, 3), item("Fuse 16A", "F-05", 12, 6, 20), item("Cleaner 5 L", "F-06", 6, 4, 6),
  ] },
];

type Entry = { id: number; text: string; kind: "out" | "in" | "warn" };

/** A practice stockroom that follows the app's rules: never below zero, flagged at the reorder level. */
export function Stockroom() {
  const [type, setType] = useState(0);
  const [stock, setStock] = useState(() => businesses.map((b) => b.items.map((i) => i.stock)));
  const [picked, setPicked] = useState(0);
  const [log, setLog] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const counts = useRef(stock);
  const nextId = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  const business = businesses[type];
  const item = business.items[picked];
  const low = business.items.map((i, n) => ({ ...i, n, now: stock[type][n] })).filter((i) => i.now <= i.reorderAt);

  function stop() {
    clearInterval(timer.current);
    setBusy(false);
  }
  useEffect(() => () => clearInterval(timer.current), []);

  function record(text: string, kind: Entry["kind"]) {
    const id = nextId.current++;
    setLog((l) => [{ id, text, kind }, ...l].slice(0, 6));
  }

  function move(n: number, change: number) {
    const target = business.items[n];
    const before = counts.current[type][n];
    const after = before + change;
    if (after < 0) return record(`Only ${before} × ${target.name} left, so that was refused`, "warn");
    counts.current = counts.current.map((row, t) => (t === type ? row.map((v, i) => (i === n ? after : v)) : row));
    setStock(counts.current);
    record(change < 0 ? `${-change} × ${target.name} ${business.job}` : `${change} × ${target.name} received`, change < 0 ? "out" : "in");
    if (before > target.reorderAt && after <= target.reorderAt) record(`${target.name} reached its reorder level`, "warn");
  }

  function busyDay() {
    if (busy) return stop();
    setBusy(true);
    let left = 14;
    timer.current = setInterval(() => {
      const n = Math.floor(Math.random() * business.items.length);
      const have = counts.current[type][n];
      if (have > 0) {
        setPicked(n);
        move(n, -Math.min(have, 1 + Math.floor(Math.random() * 3)));
      }
      if (--left === 0) stop();
    }, 520);
  }

  function choose(t: number) {
    stop();
    setType(t);
    setPicked(0);
    setLog([]);
  }

  function reset() {
    stop();
    counts.current = businesses.map((b) => b.items.map((i) => i.stock));
    setStock(counts.current);
    setLog([]);
  }

  return (
    <div className="room">
      <div className="room-bar">
        <div role="group" aria-label="Kind of business" className="room-types">
          {businesses.map((b, t) => (
            <button key={b.label} type="button" aria-pressed={t === type} onClick={() => choose(t)}>{b.label}</button>
          ))}
        </div>
        <div className="room-tools">
          <button type="button" onClick={busyDay}>{busy ? "Stop" : "Run a busy day"}</button>
          <button type="button" className="quiet" onClick={reset}>Reset</button>
        </div>
      </div>

      <div className="room-body">
        <div className="racks">
          {business.items.map((i, n) => {
            const now = stock[type][n];
            const state = now === 0 ? "out" : now <= i.reorderAt ? "low" : "";
            return (
              <button key={`${type}-${i.bin}`} type="button" className={`rack ${state}`} aria-pressed={n === picked} onClick={() => setPicked(n)}>
                <span className="rack-top"><span className="mono">{i.bin}</span><em>{state === "out" ? "Out" : state === "low" ? "Reorder" : "OK"}</em></span>
                <strong>{i.name}</strong>
                <span className="rack-count"><b className="mono" key={now}>{now}</b> in stock</span>
                <StockMeter stock={now} reorderAt={i.reorderAt} />
                <span className="rack-min">Reorder at {i.reorderAt}</span>
              </button>
            );
          })}
        </div>

        <aside className="desk">
          <div>
            <p className="desk-label">Selected</p>
            <h3>{item.name}</h3>
            <div className="desk-buttons">
              <button type="button" onClick={() => move(picked, -1)}>{business.verb} 1</button>
              <button type="button" onClick={() => move(picked, -5)}>{business.verb} 5</button>
              <button type="button" className="quiet" onClick={() => move(picked, item.pack)}>Receive {item.pack}</button>
            </div>
          </div>
          <div>
            <p className="desk-label">To reorder ({low.length})</p>
            {low.length === 0 ? <p className="desk-empty">Everything is above its reorder level.</p> : (
              <ul className="order-list">
                {low.map((i) => (
                  <li key={i.bin}><span>{i.name}</span><button type="button" className="quiet" onClick={() => move(i.n, i.pack)}>+{i.pack}</button></li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className="desk-label">Movements</p>
            <ol className="moves" aria-live="polite">
              {log.length === 0 && <li className="desk-empty">Pick a shelf, or run a busy day.</li>}
              {log.map((e) => <li key={e.id} className={e.kind}>{e.text}</li>)}
            </ol>
          </div>
        </aside>
      </div>
      <p className="room-note">A practice stockroom with made-up figures. Nothing here is saved.</p>
    </div>
  );
}
