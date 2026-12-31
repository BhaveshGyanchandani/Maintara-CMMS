export const roles = ["admin", "manager", "technician", "viewer"] as const;
export type Role = (typeof roles)[number];

const staff: Role[] = ["admin", "manager"];
const hands: Role[] = ["admin", "manager", "technician"];

const rules = {
  view: roles as readonly Role[],
  "workOrder.create": hands,
  "workOrder.update": hands, // technicians: only their own, see canUpdateOrder
  "workOrder.assign": staff,
  "asset.edit": staff,
  "asset.status": hands,
  "schedule.edit": staff,
  "part.use": hands,
  "part.manage": staff,
  "users.manage": ["admin"] as Role[],
};

export type Permission = keyof typeof rules;

export const can = (role: Role, permission: Permission) => rules[permission].includes(role);

export function canUpdateOrder(actor: { userId: string; role: Role }, order: { assigneeId: string | null }) {
  if (!can(actor.role, "workOrder.update")) return false;
  return actor.role !== "technician" || order.assigneeId === actor.userId;
}
