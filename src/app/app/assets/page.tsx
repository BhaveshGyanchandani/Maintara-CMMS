import { ActionForm } from "@/components/action-form";
import { can } from "@/lib/permissions";
import { listAssets, listOrders } from "@/lib/queries";
import { requireMember } from "@/lib/session";
import { saveAsset, setAssetStatus } from "../actions";

type Asset = Awaited<ReturnType<typeof listAssets>>[number];

function AssetForm({ asset }: { asset?: Asset }) {
  return (
    <ActionForm action={saveAsset} className="form" reset={!asset}>
      {asset && <input type="hidden" name="id" value={asset.id} />}
      <label>Code<input name="code" required defaultValue={asset?.code} /></label>
      <label>Name<input name="name" required defaultValue={asset?.name} /></label>
      <label>Location<input name="location" required defaultValue={asset?.location} /></label>
      <label>Criticality
        <select name="criticality" defaultValue={asset?.criticality ?? "medium"}>
          <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
      </label>
      <button type="submit">{asset ? "Save" : "Add asset"}</button>
    </ActionForm>
  );
}

export default async function Assets() {
  const { actor } = await requireMember();
  const [assets, rows] = await Promise.all([listAssets(actor.organisationId), listOrders(actor.organisationId)]);
  const edit = can(actor.role, "asset.edit");
  const flip = can(actor.role, "asset.status");

  return (
    <>
      <header className="page-head">
        <h1>Assets</h1>
        <p>The machines and equipment you maintain.</p>
      </header>
      {edit && <details className="panel"><summary>Add an asset</summary><AssetForm /></details>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Code</th><th>Name</th><th>Location</th><th>Criticality</th><th>Open orders</th><th>Status</th>{flip && <th>Action</th>}</tr></thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id}>
                <td className="mono">{a.code}</td>
                <td>{a.name}</td>
                <td>{a.location}</td>
                <td>{a.criticality}</td>
                <td>{rows.filter((r) => r.order.assetId === a.id && r.order.status !== "done").length}</td>
                <td><span className={`badge ${a.status === "down" ? "danger" : "ok"}`}>{a.status}</span></td>
                {flip && (
                  <td>
                    <ActionForm action={setAssetStatus}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="status" value={a.status === "down" ? "running" : "down"} />
                      <button type="submit" className="secondary">Mark {a.status === "down" ? "running" : "down"}</button>
                    </ActionForm>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && assets.map((a) => (
        <details key={a.id} className="panel"><summary>Edit {a.code}: {a.name}</summary><AssetForm asset={a} /></details>
      ))}
    </>
  );
}
