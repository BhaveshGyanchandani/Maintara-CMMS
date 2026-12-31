import { eq } from "drizzle-orm";
import Link from "next/link";
import { StockMeter } from "@/components/stock-meter";
import { db } from "@/db";
import { parts, schedules } from "@/db/schema";
import { day } from "@/lib/dates";
import { listAssets, listOrders } from "@/lib/queries";
import { requireMember } from "@/lib/session";

export default async function Dashboard() {
  const { actor, organisation, today } = await requireMember();
  const org = actor.organisationId;
  const [rows, assets, planned, stock] = await Promise.all([
    listOrders(org),
    listAssets(org),
    db.select().from(schedules).where(eq(schedules.organisationId, org)),
    db.select().from(parts).where(eq(parts.organisationId, org)),
  ]);
  const open = rows.filter((r) => r.order.status !== "done").sort((a, b) => a.order.due.localeCompare(b.order.due));
  const week = day(organisation.timezone, 7);
  const stats = [
    ["Open work orders", open.length, "/app/work-orders"],
    ["Overdue", open.filter((r) => r.order.due < today).length, "/app/work-orders"],
    ["Assigned to me", open.filter((r) => r.order.assigneeId === actor.userId).length, "/app/work-orders?show=mine"],
    ["Assets down", assets.filter((a) => a.status === "down").length, "/app/assets"],
    ["Maintenance due in 7 days", planned.filter((s) => s.nextDue <= week).length, "/app/maintenance"],
    ["Parts to reorder", stock.filter((p) => p.stock <= p.reorderAt).length, "/app/inventory"],
  ] as const;

  return (
    <>
      <header className="page-head">
        <h1>Dashboard</h1>
        <p>{organisation.name}, {today}</p>
      </header>
      <div className="stats">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className={value && /Overdue|down|reorder/.test(label) ? "stat alert" : "stat"}><strong>{value}</strong>{label}</Link>
        ))}
      </div>
      <div className="split">
      <section>
        <h2>Next up</h2>
        {open.length === 0 ? <p className="empty">No open work orders.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Task</th><th>Asset</th><th>Assignee</th><th>Due</th></tr></thead>
              <tbody>
                {open.slice(0, 5).map(({ order, asset, assignee }) => (
                  <tr key={order.id}>
                    <td><Link className="link" href={`/app/work-orders/${order.number}`}>WO-{order.number}</Link></td>
                    <td>{order.title}</td>
                    <td>{asset}</td>
                    <td>{assignee ?? "—"}</td>
                    <td>{order.due} {order.due < today && <span className="badge danger">Overdue</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="card">
        <h2>Stock watch</h2>
        {stock.length === 0 ? <p className="empty">No spare parts yet.</p> : (
          <ul className="stock-list">
            {[...stock].sort((a, b) => a.stock - a.reorderAt - (b.stock - b.reorderAt)).slice(0, 5).map((p) => (
              <li key={p.id} className={p.stock <= p.reorderAt ? "low" : ""}>
                <span>{p.name}{p.stock <= p.reorderAt && <> <span className="badge danger">Reorder</span></>}</span>
                <span className="mono">{p.stock}</span>
                <StockMeter stock={p.stock} reorderAt={p.reorderAt} />
              </li>
            ))}
          </ul>
        )}
        <p><Link className="link" href="/app/inventory">All spare parts</Link></p>
      </section>
      </div>
    </>
  );
}
