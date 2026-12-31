import { eq } from "drizzle-orm";
import Link from "next/link";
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
      <h1>Dashboard</h1>
      <div className="grid">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className="card stat"><strong>{value}</strong>{label}</Link>
        ))}
      </div>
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
    </>
  );
}
