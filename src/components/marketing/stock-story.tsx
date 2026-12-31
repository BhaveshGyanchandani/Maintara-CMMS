"use client";

import { useEffect, useRef, useState } from "react";

const chapters = [
  { title: "Give every part a reorder level", text: "Add the part, how many are on the shelf and the point at which you want to hear about it.", stock: 10, note: "10 on the shelf, reorder at 4" },
  { title: "Record what the job used", text: "Technicians book parts against the work order they are on. The count drops as they do it.", stock: 6, note: "4 used on WO-1042" },
  { title: "See the shortage before the breakdown", text: "At or below the reorder level the part is flagged on the dashboard and the spare parts list.", stock: 3, note: "Flagged: reorder" },
  { title: "Book the delivery in", text: "A manager adds what arrived. The flag clears, and the movement stays on record.", stock: 12, note: "9 added, flag cleared" },
];

export function StockStory() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.index))),
      { rootMargin: "-55% 0px -40% 0px" },
    );
    list.current?.querySelectorAll("li").forEach((li) => observer.observe(li));
    return () => observer.disconnect();
  }, []);

  const { stock, note } = chapters[active];
  return (
    <div className="story">
      <div className="shelf" aria-hidden="true">
        <div className="shelf-label">
          <span className="mono">BIN A-07</span>
          <strong>Bearing 6204</strong>
        </div>
        <div className={`bin ${stock <= 4 ? "low" : ""}`}>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={i < stock ? "part" : "part gone"} style={{ transitionDelay: `${i * 35}ms` }} />
          ))}
        </div>
        <div className="shelf-count">
          <span className="count mono">{stock}</span>
          <span>{note}</span>
        </div>
      </div>
      <ol ref={list}>
        {chapters.map((c, i) => (
          <li key={c.title} data-index={i} className={i === active ? "on" : ""}>
            <span className="mono">0{i + 1}</span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
