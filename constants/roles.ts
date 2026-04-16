import type { Role } from "@/types";

export const ROLES: Record<Role, Role> = {
  admin: "admin",
  artist: "artist",
  listener: "listener",
} as const;

export const SELECTABLE_ROLES: { label: string; value: Role }[] = [
  { label: "🎧 Listener", value: "listener" },
  { label: "🎵 Song Maker", value: "artist" },
];
