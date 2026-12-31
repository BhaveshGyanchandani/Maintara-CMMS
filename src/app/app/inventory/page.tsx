import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { StockMeter } from "@/components/stock-meter";
import { db } from "@/db";
import { parts } from "@/db/schema";
import { can } from "@/lib/permissions";
import { requireMember } from "@/lib/session";
import { addPart, moveStock } from "../actions";

export default async function Inventory({ searchParams }: PageProps<"/app/inventory">) {
  const { q, show } = await searchParams;
  const search = typeof q === "string" ? q.trim() : "";
  const { actor } = await requireMember();
  const list = await db.select().from(parts).where(eq(parts.organisationId, actor.organisationId)).orderBy(asc(parts.name));
  const use = can(actor.role, "part.use");
  const manage = can(actor.role, "part.manage");
  const shown = list.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) && (show !== "low" || p.stock <= p.reorderAt),
  );

  return (
    <>
      <header className="page-head">
        <h1>Inventory</h1>
        <p>A part is flagged when stock is at or below its reorder level, the mark on each bar.</p>
      </header>
      <div className="stats">
        <div className="stat"><strong>{list.length}</strong>Parts tracked</div>
        <div className="stat"><strong>{list.reduce((sum, p) => sum + p.stock, 0)}</strong>Units on the shelf</div>
        <div className={list.some((p) => p.stock <= p.reorderAt) ? "stat alert" : "stat"}><strong>{list.filter((p) => p.stock <= p.reorderAt).length}</strong>To reorder</div>
      </div>
      {manage && (
        <details className="panel">
        <summary>Add a part</summary>
        <ActionForm action={addPart} className="form" reset>
          <label>Name<input name="name" required /></label>
          <label>In stock<input name="stock" type="number" min={0} defaultValue={0} required /></label>
          <label>Reorder at<input name="reorderAt" type="number" min={0} defaultValue={0} required /></label>
          <button type="submit">Add part</button>
        </ActionForm>
        </details>
      )}
      <nav className="tabs" aria-label="Filter">
        <Link href="/app/inventory" aria-current={show !== "low" ? "page" : undefined}>All items</Link>
        <Link href="/app/inventory?show=low" aria-current={show === "low" ? "page" : undefined}>To reorder</Link>
      </nav>
      <form className="inline" role="search">
        {show === "low" && <input type="hidden" name="show" value="low" />}
        <input name="q" type="search" defaultValue={search} key={search} placeholder="Search by name" aria-label="Search by name" className="search" />
        <button type="submit" className="secondary">Search</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>In stock</th><th>Reorder at</th><th>State</th>{use && <th>Quantity</th>}</tr></thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className={p.stock <= p.reorderAt ? "low" : ""}>
                <td>{p.name}</td>
                <td><div className="stock-cell"><span className="mono">{p.stock}</span><StockMeter stock={p.stock} reorderAt={p.reorderAt} /></div></td>
                <td className="mono">{p.reorderAt}</td>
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
            {shown.length === 0 && <tr><td colSpan={use ? 5 : 4} className="empty">No items match.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
