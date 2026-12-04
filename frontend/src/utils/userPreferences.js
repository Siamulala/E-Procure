export function userPreferenceKey(user, preference) {
  const identity = user?.email ? `email:${user.email.trim().toLowerCase()}` : user?.id != null ? `id:${user.id}` : "";
  return identity ? `user-${preference}:${user?.apiAuthenticated ? "api" : "local"}:${identity}` : "";
}
