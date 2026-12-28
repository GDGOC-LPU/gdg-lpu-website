export const ORGANIZER_PORTAL_ROLES = new Set([
  "super_admin",
  "admin",
  "organizer",
  "event_manager",
  "content_manager",
  "viewer",
]);

export const TEAM_PORTAL_ROLES = new Set([
  "team_member",
  "organizer",
  "admin",
  "super_admin",
]);

export function resolvePortalForRoles(
  roles: string[] = [],
  requestedNext?: string | null
): string {
  const roleSet = new Set(roles);
  const hasOrganizer = Array.from(roleSet).some((r) => ORGANIZER_PORTAL_ROLES.has(r));
  const hasTeam = Array.from(roleSet).some((r) => TEAM_PORTAL_ROLES.has(r));

  if (requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//")) {
    if (requestedNext.startsWith("/organizer") && hasOrganizer) {
      return requestedNext;
    }
    if (requestedNext.startsWith("/team") && hasTeam) {
      return requestedNext;
    }
    if (requestedNext.startsWith("/attendee")) {
      return requestedNext;
    }
  }

  if (hasOrganizer) return "/organizer";
  if (hasTeam) return "/team/dashboard";
  return "/attendee";
}
