export function getAuth() {
  try {
    return JSON.parse(localStorage.getItem("auth") || "null");
  } catch {
    return null;
  }
}

export function hasPermission(permission) {
  const auth = getAuth();
  if (!auth) return false;
  if (auth.permissions?.includes("*")) return true;
  return auth.permissions?.includes(permission) || false;
}

export function canView(module) {
  return ["view", "create", "edit", "delete", "manage"]
    .some((action) => hasPermission(`${module}.${action}`));
}

export function canCreate(module) {
  return hasPermission(`${module}.create`) || hasPermission(`${module}.manage`);
}

export function canEdit(module) {
  return hasPermission(`${module}.edit`) || hasPermission(`${module}.manage`);
}

export function canDelete(module) {
  return hasPermission(`${module}.delete`) || hasPermission(`${module}.manage`);
}
