import { Icon, type IconName } from "../icons";
import { StockMeter } from "../stock-meter";

const nav: [string, IconName][] = [["Dashboard", "dashboard"], ["Work orders", "order"], ["Assets", "asset"], ["Maintenance", "calendar"], ["Inventory", "parts"]];
const stats = [["Parts tracked", "48"], ["To reorder", "3"], ["Open jobs", "7"]];
const parts = [["Bearing 6204", 3, 4], ["V-belt B42", 9, 3], ["Oil filter", 11, 5], ["Seal kit", 5, 2]] as const;

/** A picture of the inventory screen, drawn in HTML. Example figures only. */
export function HeroPreview() {
  return (
    <figure className="preview" aria-label="Example of the Maintara inventory screen">
      <div className="window" aria-hidden="true">
        <div className="window-side">
          {nav.map(([label, icon]) => (
            <span key={label} className={icon === "parts" ? "on" : ""}><Icon name={icon} size={14} />{label}</span>
          ))}
        </div>
        <div className="window-main">
          <b>Inventory</b>
          <div className="window-stats">
            {stats.map(([label, value]) => <div key={label}><strong>{value}</strong>{label}</div>)}
          </div>
          {parts.map(([name, stock, min]) => (
            <div key={name} className={`window-row ${stock <= min ? "low" : ""}`}>
              <span>{name}</span>
              <StockMeter stock={stock} reorderAt={min} />
              <span className="mono">{stock}</span>
              <span className={`badge ${stock <= min ? "warn" : "ok"}`}>{stock <= min ? "Reorder" : "OK"}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="float float-alert" aria-hidden="true">
        <Icon name="alert" /><span><b>Bearing 6204 is low</b>3 left, reorder at 4</span>
      </div>
      <div className="float float-done" aria-hidden="true">
        <Icon name="order" /><span><b>WO-1042</b>4 bearings recorded</span>
      </div>
      <figcaption>Example data</figcaption>
    </figure>
  );
}
