import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { can, roles } from "@/lib/permissions";
import { listMembers } from "@/lib/queries";
import { requireMember } from "@/lib/session";
import { invite, resetLink, updateMember } from "../actions";

const roleOptions = roles.map((r) => <option key={r} value={r}>{r}</option>);

export default async function Users() {
  const { actor } = await requireMember();
  if (!can(actor.role, "users.manage")) notFound();
  const members = await listMembers(actor.organisationId);

  return (
    <>
      <header className="page-head">
        <h1>Users</h1>
        <p>Invite people and set what they can do.</p>
      </header>
      <ActionForm action={invite} className="card form" reset>
        <label>Email<input name="email" type="email" required /></label>
        <label>Role<select name="role" defaultValue="technician">{roleOptions}</select></label>
        <button type="submit">Create invite link</button>
      </ActionForm>
      {members.map((m) => (
        <section key={m.id} className="card">
          <h2>{m.name} {!m.active && <span className="badge danger">Deactivated</span>}</h2>
          <p className="empty">{m.email} · {m.role}{m.id === actor.userId && " · you"}</p>
          {m.id !== actor.userId && (
            <div className="member">
              <ActionForm action={updateMember} className="inline">
                <input type="hidden" name="userId" value={m.id} />
                <select name="role" aria-label={`Role of ${m.name}`} key={m.role} defaultValue={m.role}>{roleOptions}</select>
                <label className="inline"><input type="checkbox" name="active" key={String(m.active)} defaultChecked={m.active} /> Active</label>
                <button type="submit" className="secondary">Save</button>
              </ActionForm>
              <ActionForm action={resetLink}>
                <input type="hidden" name="userId" value={m.id} />
                <button type="submit" className="secondary">Password reset link</button>
              </ActionForm>
            </div>
          )}
        </section>
      ))}
    </>
  );
}
