import type { Favorite, Role, Song, User } from "@/types";
import firestore from "@react-native-firebase/firestore";

export const usersRef = firestore().collection<User>("users");
export const songsRef = firestore().collection<Song>("songs");
export const favoritesRef = firestore().collection<Favorite>("favorites");

export async function getApprovedSongs(): Promise<Song[]> {
  const snap = await songsRef
    .where("status", "==", "approved")
    .get();
  const songs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song);
  return songs.sort((a, b) => {
    const ta = a.createdAt?.toMillis?.() ?? 0;
    const tb = b.createdAt?.toMillis?.() ?? 0;
    return tb - ta;
  });
}

export async function getUserFavorites(userId: string): Promise<Favorite[]> {
  const snap = await favoritesRef
    .where("userId", "==", userId)
    .get();
  const favs = snap.docs.map((d) => ({ ...d.data() }) as Favorite);
  return favs.sort((a, b) => {
    const ta = (a as any).createdAt?.toMillis?.() ?? 0;
    const tb = (b as any).createdAt?.toMillis?.() ?? 0;
    return tb - ta;
  });
}

export async function toggleFavorite(
  userId: string,
  songId: string
): Promise<boolean> {
  const docId = `${userId}_${songId}`;
  const ref = favoritesRef.doc(docId);
  const doc = await ref.get();

  if (doc.exists) {
    await ref.delete();
    return false;
  } else {
    await ref.set({
      userId,
      songId,
      createdAt: firestore.FieldValue.serverTimestamp(),
    } as any);
    return true;
  }
}

export async function getSongsByIds(ids: string[]): Promise<Song[]> {
  if (ids.length === 0) return [];
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += 10) {
    chunks.push(ids.slice(i, i + 10));
  }
  const results: Song[] = [];
  for (const chunk of chunks) {
    const snap = await songsRef.where(firestore.FieldPath.documentId(), "in", chunk).get();
    results.push(...snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song));
  }
  return results;
}

export async function getArtistSongs(artistId: string): Promise<Song[]> {
  const snap = await songsRef
    .where("artistId", "==", artistId)
    .get();
  const songs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song);
  return songs.sort((a, b) => {
    const ta = a.createdAt?.toMillis?.() ?? 0;
    const tb = b.createdAt?.toMillis?.() ?? 0;
    return tb - ta;
  });
}

export async function createSong(
  data: Omit<Song, "id" | "createdAt">
): Promise<string> {
  const doc = await songsRef.add({
    ...data,
    createdAt: firestore.FieldValue.serverTimestamp(),
  } as any);
  return doc.id;
}

// Admin queries

export async function getAllSongsByStatus(
  status: Song["status"]
): Promise<Song[]> {
  const snap = await songsRef
    .where("status", "==", status)
    .get();
  const songs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song);
  return songs.sort((a, b) => {
    const ta = a.createdAt?.toMillis?.() ?? 0;
    const tb = b.createdAt?.toMillis?.() ?? 0;
    return tb - ta;
  });
}

export async function updateSongStatus(
  songId: string,
  status: Song["status"]
): Promise<void> {
  await songsRef.doc(songId).update({ status });
}

export async function getAllUsers(): Promise<User[]> {
  const snap = await usersRef.get();
  const users = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as User);
  return users.sort((a, b) => {
    const ta = (a.createdAt as any)?.toMillis?.() ?? 0;
    const tb = (b.createdAt as any)?.toMillis?.() ?? 0;
    return tb - ta;
  });
}

export async function updateUserRole(
  userId: string,
  role: Role
): Promise<void> {
  await usersRef.doc(userId).update({ role });
}

export async function getStats(): Promise<{
  totalUsers: number;
  totalSongs: number;
  pendingSongs: number;
}> {
  const [usersSnap, songsSnap, pendingSnap] = await Promise.all([
    usersRef.count().get(),
    songsRef.count().get(),
    songsRef.where("status", "==", "pending").count().get(),
  ]);
  return {
    totalUsers: usersSnap.data().count,
    totalSongs: songsSnap.data().count,
    pendingSongs: pendingSnap.data().count,
  };
}
