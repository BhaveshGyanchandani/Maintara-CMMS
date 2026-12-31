import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { can } from "@/lib/permissions";
import { listAssets, listMembers, listOrders } from "@/lib/queries";
import { statusLabels } from "@/lib/service/work-orders";
import { requireMember } from "@/lib/session";
import { createWorkOrder } from "../actions";

const filters = { all: "All", mine: "Assigned to me", open: "Open", in_progress: "In progress", done: "Done" };

export default async function WorkOrders({ searchParams }: PageProps<"/app/work-orders">) {
  const { actor, today } = await requireMember();
  const { show = "all" } = await searchParams;
  const [rows, assets, members] = await Promise.all([
    listOrders(actor.organisationId), listAssets(actor.organisationId), listMembers(actor.organisationId),
  ]);
  const shown = rows.filter(({ order }) =>
    show === "all" ? true : show === "mine" ? order.assigneeId === actor.userId : order.status === show,
  );

  return (
    <>
      <header className="page-head">
        <h1>Work orders</h1>
        <p>Raise, assign and follow every job.</p>
      </header>
      {can(actor.role, "workOrder.create") && (
        <details className="panel">
        <summary>New work order</summary>
        <ActionForm action={createWorkOrder} className="form" reset>
          <label>Task<input name="title" required maxLength={120} /></label>
          <label>Asset
            <select name="assetId">{assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
          </label>
          <label>Priority
            <select name="priority" defaultValue="medium">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label>Due date<input name="due" type="date" required defaultValue={today} /></label>
          {can(actor.role, "workOrder.assign") && (
            <label>Assignee
              <select name="assigneeId">
                <option value="">Unassigned</option>
                {members.filter((m) => m.active && m.role !== "viewer").map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
          )}
          <button type="submit">Create work order</button>
        </ActionForm>
        </details>
      )}
      <nav className="tabs" aria-label="Filter">
        {Object.entries(filters).map(([key, label]) => (
          <Link key={key} href={`/app/work-orders?show=${key}`} aria-current={show === key ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Task</th><th>Asset</th><th>Priority</th><th>Assignee</th><th>Due</th><th>Status</th></tr></thead>
          <tbody>
            {shown.map(({ order, asset, assignee }) => (
              <tr key={order.id}>
                <td><Link className="link" href={`/app/work-orders/${order.number}`}>WO-{order.number}</Link></td>
                <td>{order.title}</td>
                <td>{asset}</td>
                <td><span className={`badge ${order.priority === "high" ? "danger" : order.priority === "medium" ? "warn" : ""}`}>{order.priority}</span></td>
                <td>{assignee ?? "—"}</td>
                <td>{order.due} {order.status !== "done" && order.due < today && <span className="badge danger">Overdue</span>}</td>
                <td><span className={`badge ${order.status === "done" ? "ok" : order.status === "in_progress" ? "warn" : ""}`}>{statusLabels[order.status]}</span></td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={7} className="empty">No work orders here.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
