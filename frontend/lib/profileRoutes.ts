export type ProfileRole = "freelancer" | "client";

export function resolveRouteForRole(role: ProfileRole): string {
  return role === "client" ? "/gigs" : "/jobs";
}

