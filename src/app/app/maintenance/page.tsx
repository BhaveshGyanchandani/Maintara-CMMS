import { and, asc, eq } from "drizzle-orm";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { db } from "@/db";
import { schedules, workOrders } from "@/db/schema";
import { day } from "@/lib/dates";
import { can } from "@/lib/permissions";
import { listAssets } from "@/lib/queries";
import { requireMember } from "@/lib/session";
import { raiseFromSchedule, saveSchedule } from "../actions";

type Schedule = typeof schedules.$inferSelect;
type Asset = Awaited<ReturnType<typeof listAssets>>[number];

function ScheduleForm({ schedule, assets, today }: { schedule?: Schedule; assets: Asset[]; today: string }) {
  return (
    <ActionForm action={saveSchedule} className="form" reset={!schedule}>
      {schedule && <input type="hidden" name="id" value={schedule.id} />}
      <label>Task<input name="task" required defaultValue={schedule?.task} /></label>
      <label>Asset
        <select name="assetId" defaultValue={schedule?.assetId}>
          {assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </label>
      <label>Every (days)<input name="everyDays" type="number" min={1} max={3650} required defaultValue={schedule?.everyDays ?? 30} /></label>
      <label>Next due<input name="nextDue" type="date" required key={schedule?.nextDue} defaultValue={schedule?.nextDue ?? today} /></label>
      <button type="submit">{schedule ? "Save" : "Add schedule"}</button>
    </ActionForm>
  );
}

export default async function Maintenance() {
  const { actor, organisation, today } = await requireMember();
  const org = actor.organisationId;
  const [list, assets, raised] = await Promise.all([
    db.select().from(schedules).where(eq(schedules.organisationId, org)).orderBy(asc(schedules.nextDue)),
    listAssets(org),
    db.select().from(workOrders).where(and(eq(workOrders.organisationId, org), eq(workOrders.scheduleAdvanced, false))),
  ]);
  const week = day(organisation.timezone, 7);
  const edit = can(actor.role, "schedule.edit");

  return (
    <>
      <header className="page-head">
        <h1>Preventive maintenance</h1>
        <p>Completing a raised work order moves the next due date forward by the interval.</p>
      </header>
      {edit && <details className="panel"><summary>Add a schedule</summary><ScheduleForm assets={assets} today={today} /></details>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Task</th><th>Asset</th><th>Every</th><th>Next due</th><th>Work order</th></tr></thead>
          <tbody>
            {list.map((s) => {
              const order = raised.find((w) => w.scheduleId === s.id);
              return (
                <tr key={s.id}>
                  <td>{s.task}</td>
                  <td>{assets.find((a) => a.id === s.assetId)?.name}</td>
                  <td>{s.everyDays} days</td>
                  <td>
                    {s.nextDue}{" "}
                    {s.nextDue < today ? <span className="badge danger">Overdue</span>
                      : s.nextDue <= week && <span className="badge warn">Due soon</span>}
                  </td>
                  <td>
                    {order ? <Link className="link" href={`/app/work-orders/${order.number}`}>WO-{order.number}</Link>
                      : can(actor.role, "workOrder.create") ? (
                        <ActionForm action={raiseFromSchedule}>
                          <input type="hidden" name="scheduleId" value={s.id} />
                          <button type="submit" className="secondary">Create</button>
                        </ActionForm>
                      ) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {edit && list.map((s) => (
        <details key={s.id} className="panel"><summary>Edit: {s.task}</summary><ScheduleForm schedule={s} assets={assets} today={today} /></details>
      ))}
    </>
  );
}
