import { asc, eq } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { db } from "@/db";
import { parts } from "@/db/schema";
import { can } from "@/lib/permissions";
import { requireMember } from "@/lib/session";
import { addPart, moveStock } from "../actions";

export default async function Inventory() {
  const { actor } = await requireMember();
  const list = await db.select().from(parts).where(eq(parts.organisationId, actor.organisationId)).orderBy(asc(parts.name));
  const use = can(actor.role, "part.use");
  const manage = can(actor.role, "part.manage");

  return (
    <>
      <h1>Spare parts</h1>
      {manage && (
        <ActionForm action={addPart} className="card form" reset>
          <label>Name<input name="name" required /></label>
          <label>In stock<input name="stock" type="number" min={0} defaultValue={0} required /></label>
          <label>Reorder at<input name="reorderAt" type="number" min={0} defaultValue={0} required /></label>
          <button type="submit">Add part</button>
        </ActionForm>
      )}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>In stock</th><th>Reorder at</th><th>State</th>{use && <th>Quantity</th>}</tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.stock}</td>
                <td>{p.reorderAt}</td>
                <td><span className={`badge ${p.stock <= p.reorderAt ? "danger" : "ok"}`}>{p.stock <= p.reorderAt ? "Reorder" : "OK"}</span></td>
                {use && (
                  <td>
                    <ActionForm action={moveStock} className="inline" reset>
                      <input type="hidden" name="partId" value={p.id} />
                      <input name="quantity" type="number" min={1} defaultValue={1} required aria-label={`Quantity of ${p.name}`} />
                      <button type="submit" name="direction" value="use" className="secondary">Use</button>
                      {manage && <button type="submit" name="direction" value="add" className="secondary">Add</button>}
                    </ActionForm>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
