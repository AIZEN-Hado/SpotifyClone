import { FirebaseFirestoreTypes } from "@react-native-firebase/firestore";

export type Role = "admin" | "artist" | "listener";

export type SongStatus = "pending" | "approved" | "rejected";

export interface User {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
  role: Role;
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
  status: SongStatus;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}

export interface Favorite {
  userId: string;
  songId: string;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}
