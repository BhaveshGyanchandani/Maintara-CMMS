import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { db } from "@/db";
import { parts, stockMovements, user, workOrderEvents } from "@/db/schema";
import { can, canUpdateOrder } from "@/lib/permissions";
import { listMembers, listOrders } from "@/lib/queries";
import { statusLabels } from "@/lib/service/work-orders";
import { requireMember } from "@/lib/session";
import { assign, comment, moveStock, setStatus } from "../../actions";

export default async function WorkOrder({ params }: PageProps<"/app/work-orders/[number]">) {
  const { actor, organisation } = await requireMember();
  const number = Number((await params).number);
  if (!Number.isInteger(number) || number < 1 || number > 2_000_000_000) notFound();
  const [row] = await listOrders(actor.organisationId, number);
  if (!row) notFound();
  const { order, asset, assignee } = row;

  const [history, members, stock, used] = await Promise.all([
    db.select({ event: workOrderEvents, name: user.name }).from(workOrderEvents)
      .innerJoin(user, eq(user.id, workOrderEvents.userId))
      .where(eq(workOrderEvents.workOrderId, order.id)).orderBy(asc(workOrderEvents.id)),
    listMembers(actor.organisationId),
    db.select().from(parts).where(eq(parts.organisationId, actor.organisationId)).orderBy(asc(parts.name)),
    db.select({ id: stockMovements.id, change: stockMovements.change, name: parts.name }).from(stockMovements)
      .innerJoin(parts, eq(parts.id, stockMovements.partId)).where(eq(stockMovements.workOrderId, order.id)),
  ]);
  const mayUpdate = canUpdateOrder(actor, order);
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: organisation.timezone });
  const hidden = <input type="hidden" name="orderId" value={order.id} />;

  return (
    <>
      <h1>WO-{order.number}: {order.title}</h1>
      <p className="empty">{asset} · {order.priority} priority · due {order.due} · {assignee ?? "unassigned"}</p>

      <div className="grid">
        <section className="card">
          <h2>Status</h2>
          {mayUpdate ? (
            <ActionForm action={setStatus} className="stack">
              {hidden}
              <select name="status" aria-label="Status" key={order.status} defaultValue={order.status}>
                {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <button type="submit">Update status</button>
            </ActionForm>
          ) : <p>{statusLabels[order.status]}</p>}
        </section>

        {can(actor.role, "workOrder.assign") && (
          <section className="card">
            <h2>Assignee</h2>
            <ActionForm action={assign} className="stack">
              {hidden}
              <select name="assigneeId" aria-label="Assignee" key={order.assigneeId} defaultValue={order.assigneeId ?? ""}>
                <option value="">Unassigned</option>
                {members.filter((m) => m.active && m.role !== "viewer").map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <button type="submit">Save assignee</button>
            </ActionForm>
          </section>
        )}

        <section className="card">
          <h2>Parts used</h2>
          {used.length === 0 && <p className="empty">None recorded.</p>}
          <ul>{used.map((u) => <li key={u.id}>{-u.change} × {u.name}</li>)}</ul>
          {can(actor.role, "part.use") && stock.length > 0 && (
            <ActionForm action={moveStock} className="stack" reset>
              <input type="hidden" name="orderNumber" value={order.number} />
              <input type="hidden" name="direction" value="use" />
              <select name="partId" aria-label="Part">
                {stock.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stock} in stock)</option>)}
              </select>
              <input name="quantity" type="number" min={1} defaultValue={1} required aria-label="Quantity" />
              <button type="submit">Record part used</button>
            </ActionForm>
          )}
        </section>
      </div>

      <section className="card">
        <h2>History</h2>
        <ul className="history">
          {history.map(({ event, name }) => (
            <li key={event.id}>
              <span className="empty">{when.format(event.createdAt)} · {name}</span>
              <p>{event.detail}</p>
            </li>
          ))}
        </ul>
        {mayUpdate && (
          <ActionForm action={comment} className="stack" reset>
            {hidden}
            <label>Comment<input name="body" required maxLength={2000} /></label>
            <button type="submit">Add comment</button>
          </ActionForm>
        )}
      </section>
    </>
  );
}
