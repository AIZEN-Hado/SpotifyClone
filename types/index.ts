import { FirebaseFirestoreTypes } from "@react-native-firebase/firestore";

export type Role = "admin" | "artist" | "listener";

export type SongStatus = "pending" | "approved" | "rejected";

export const GENRES = [
  "Pop",
  "Hip-Hop",
  "R&B",
  "Rock",
  "Electronic",
  "Jazz",
  "Classical",
  "Country",
  "Latin",
  "Indie",
  "Metal",
  "Folk",
  "Blues",
  "Reggae",
  "Afrobeats",
  "K-Pop",
  "Lo-fi",
  "Other",
] as const;

export type Genre = (typeof GENRES)[number];

export type SubscriptionTier = "free" | "premium";

export interface User {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
  role: Role;
  bio?: string;
  followerCount?: number;
  banned?: boolean;
  banReason?: string;
  subscriptionTier?: SubscriptionTier;
  subscriptionExpiresAt?: FirebaseFirestoreTypes.Timestamp;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}

export interface Song {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  audioUrl: string;
  coverUrl: string;
  duration: number;
  genre?: Genre;
  plays?: number;
  status: SongStatus;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}

export interface Favorite {
  userId: string;
  songId: string;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  coverUrl?: string;
  userId: string;
  songIds: string[];
  isPublic: boolean;
  createdAt: FirebaseFirestoreTypes.Timestamp;
  updatedAt: FirebaseFirestoreTypes.Timestamp;
}

export interface Follow {
  followerId: string;
  artistId: string;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}

export interface PlayHistory {
  userId: string;
  songId: string;
  playedAt: FirebaseFirestoreTypes.Timestamp;
}
