export function getUserRole(user) {
  const role = typeof user?.role === 'string' ? user.role : user?.role?.name;
  return role?.trim().toLowerCase() || '';
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('sipgo_user') || 'null');
  } catch {
    return null;
  }
}
