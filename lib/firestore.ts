import type { Favorite, Follow, Genre, PlayHistory, Playlist, Role, Song, User } from "@/types";
import firestore from "@react-native-firebase/firestore";

export const usersRef = firestore().collection<User>("users");
export const songsRef = firestore().collection<Song>("songs");
export const favoritesRef = firestore().collection<Favorite>("favorites");
export const playlistsRef = firestore().collection<Playlist>("playlists");
export const followsRef = firestore().collection<Follow>("follows");
export const historyRef = firestore().collection<PlayHistory>("playHistory");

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

export async function updateUserProfile(
  userId: string,
  data: { name?: string; bio?: string }
): Promise<void> {
  await usersRef.doc(userId).update(data);
}

export async function banUser(
  userId: string,
  reason: string
): Promise<void> {
  await usersRef.doc(userId).update({ banned: true, banReason: reason });
}

export async function unbanUser(userId: string): Promise<void> {
  await usersRef.doc(userId).update({ banned: false, banReason: "" });
}

export async function getStats(): Promise<{
  totalUsers: number;
  totalSongs: number;
  pendingSongs: number;
  approvedSongs: number;
  rejectedSongs: number;
  totalArtists: number;
  totalPlays: number;
}> {
  const withTimeout = <T>(p: Promise<T>, ms: number, label: string): Promise<T> =>
    Promise.race([
      p,
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error(`${label} timed out after ${ms}ms`)), ms)),
    ]);

  const db = firestore();
  const usersSnap = await withTimeout(db.collection("users").get(), 10000, "users.get()");
  const songsSnap = await withTimeout(db.collection("songs").get(), 10000, "songs.get()");

  const users = usersSnap.docs.map((d) => d.data());
  const songs = songsSnap.docs.map((d) => d.data() as Song);

  let totalPlays = 0;
  let pendingSongs = 0;
  let approvedSongs = 0;
  let rejectedSongs = 0;

  for (const s of songs) {
    if (s.status === "pending") pendingSongs++;
    else if (s.status === "approved") {
      approvedSongs++;
      totalPlays += s.plays ?? 0;
    } else if (s.status === "rejected") rejectedSongs++;
  }

  return {
    totalUsers: users.length,
    totalSongs: songs.length,
    pendingSongs,
    approvedSongs,
    rejectedSongs,
    totalArtists: users.filter((u: any) => (u.role ?? "").trim() === "artist").length,
    totalPlays,
  };
}

// ─── Search ────────────────────────────────────────────────────────

export async function searchSongs(query: string): Promise<Song[]> {
  if (!query.trim()) return [];
  const q = query.trim().toLowerCase();
  const snap = await songsRef.where("status", "==", "approved").get();
  const songs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song);
  return songs.filter(
    (s) =>
      s.title.toLowerCase().includes(q) ||
      s.artistName.toLowerCase().includes(q) ||
      (s.genre && s.genre.toLowerCase().includes(q))
  );
}

export async function searchArtists(query: string): Promise<User[]> {
  if (!query.trim()) return [];
  const q = query.trim().toLowerCase();
  const snap = await usersRef.where("role", "==", "artist").get();
  const artists = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as User);
  return artists.filter((a) => a.name.toLowerCase().includes(q));
}

// ─── Songs by genre ────────────────────────────────────────────────

export async function getSongsByGenre(genre: Genre): Promise<Song[]> {
  const snap = await songsRef
    .where("status", "==", "approved")
    .where("genre", "==", genre)
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song);
}

// ─── Play count ────────────────────────────────────────────────────

export async function incrementPlayCount(songId: string): Promise<void> {
  await songsRef.doc(songId).update({
    plays: firestore.FieldValue.increment(1),
  } as any);
}

// ─── Play history ──────────────────────────────────────────────────

export async function recordPlay(
  userId: string,
  songId: string
): Promise<void> {
  await historyRef.add({
    userId,
    songId,
    playedAt: firestore.FieldValue.serverTimestamp(),
  } as any);
}

export async function getRecentlyPlayed(userId: string): Promise<Song[]> {
  const snap = await historyRef
    .where("userId", "==", userId)
    .get();
  const entries = snap.docs.map((d) => d.data() as PlayHistory);
  entries.sort((a, b) => {
    const ta = (a.playedAt as any)?.toMillis?.() ?? 0;
    const tb = (b.playedAt as any)?.toMillis?.() ?? 0;
    return tb - ta;
  });
  const seen = new Set<string>();
  const uniqueIds: string[] = [];
  for (const e of entries) {
    if (!seen.has(e.songId)) {
      seen.add(e.songId);
      uniqueIds.push(e.songId);
    }
    if (uniqueIds.length >= 20) break;
  }
  return getSongsByIds(uniqueIds);
}

// ─── Playlists ─────────────────────────────────────────────────────

export async function getUserPlaylists(userId: string): Promise<Playlist[]> {
  const snap = await playlistsRef.where("userId", "==", userId).get();
  const playlists = snap.docs.map(
    (d) => ({ id: d.id, ...d.data() }) as Playlist
  );
  return playlists.sort((a, b) => {
    const ta = (a.updatedAt as any)?.toMillis?.() ?? 0;
    const tb = (b.updatedAt as any)?.toMillis?.() ?? 0;
    return tb - ta;
  });
}

export async function createPlaylist(
  data: Omit<Playlist, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const doc = await playlistsRef.add({
    ...data,
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  } as any);
  return doc.id;
}

export async function updatePlaylist(
  playlistId: string,
  data: Partial<Pick<Playlist, "name" | "description" | "songIds" | "coverUrl" | "isPublic">>
): Promise<void> {
  await playlistsRef.doc(playlistId).update({
    ...data,
    updatedAt: firestore.FieldValue.serverTimestamp(),
  } as any);
}

export async function deletePlaylist(playlistId: string): Promise<void> {
  await playlistsRef.doc(playlistId).delete();
}

export async function getPlaylistById(
  playlistId: string
): Promise<Playlist | null> {
  const doc = await playlistsRef.doc(playlistId).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as Playlist;
}

// ─── Follows ───────────────────────────────────────────────────────

export async function toggleFollow(
  followerId: string,
  artistId: string
): Promise<boolean> {
  const docId = `${followerId}_${artistId}`;
  const ref = followsRef.doc(docId);
  const doc = await ref.get();
  if (doc.exists) {
    await ref.delete();
    await usersRef
      .doc(artistId)
      .update({ followerCount: firestore.FieldValue.increment(-1) } as any);
    return false;
  } else {
    await ref.set({
      followerId,
      artistId,
      createdAt: firestore.FieldValue.serverTimestamp(),
    } as any);
    await usersRef
      .doc(artistId)
      .update({ followerCount: firestore.FieldValue.increment(1) } as any);
    return true;
  }
}

export async function isFollowing(
  followerId: string,
  artistId: string
): Promise<boolean> {
  const docId = `${followerId}_${artistId}`;
  const doc = await followsRef.doc(docId).get();
  return doc.exists;
}

export async function getFollowedArtists(userId: string): Promise<User[]> {
  const snap = await followsRef.where("followerId", "==", userId).get();
  const artistIds = snap.docs.map((d) => d.data().artistId as string);
  if (artistIds.length === 0) return [];
  const chunks: string[][] = [];
  for (let i = 0; i < artistIds.length; i += 10) {
    chunks.push(artistIds.slice(i, i + 10));
  }
  const results: User[] = [];
  for (const chunk of chunks) {
    const s = await usersRef
      .where(firestore.FieldPath.documentId(), "in", chunk)
      .get();
    results.push(...s.docs.map((d) => ({ id: d.id, ...d.data() }) as User));
  }
  return results;
}

// ─── Artist public profile ─────────────────────────────────────────

export async function getArtistProfile(
  artistId: string
): Promise<User | null> {
  const doc = await usersRef.doc(artistId).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as User;
}

export async function getArtistApprovedSongs(
  artistId: string
): Promise<Song[]> {
  const snap = await songsRef
    .where("artistId", "==", artistId)
    .where("status", "==", "approved")
    .get();
  const songs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song);
  return songs.sort((a, b) => {
    const ta = a.createdAt?.toMillis?.() ?? 0;
    const tb = b.createdAt?.toMillis?.() ?? 0;
    return tb - ta;
  });
}

// ─── Trending / New Releases ───────────────────────────────────────

export async function getTrendingSongs(limit = 20): Promise<Song[]> {
  const snap = await songsRef.where("status", "==", "approved").get();
  const songs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song);
  songs.sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0));
  return songs.slice(0, limit);
}

export async function getNewReleases(limit = 20): Promise<Song[]> {
  const snap = await songsRef.where("status", "==", "approved").get();
  const songs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song);
  songs.sort((a, b) => {
    const ta = a.createdAt?.toMillis?.() ?? 0;
    const tb = b.createdAt?.toMillis?.() ?? 0;
    return tb - ta;
  });
  return songs.slice(0, limit);
}

export async function getAllArtists(): Promise<User[]> {
  const snap = await usersRef.where("role", "==", "artist").get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as User);
}

// ─── Analytics ──────────────────────────────────────────────────────

export async function getNewUsersOverTime(): Promise<
  { label: string; value: number }[]
> {
  const snap = await usersRef.get();
  const users = snap.docs.map((d) => d.data() as User);
  const weeks: Record<string, number> = {};
  for (const u of users) {
    const ms = (u.createdAt as any)?.toMillis?.() ?? 0;
    if (!ms) continue;
    const d = new Date(ms);
    const weekStart = new Date(d);
    weekStart.setDate(d.getDate() - d.getDay());
    const key = `${weekStart.getMonth() + 1}/${weekStart.getDate()}`;
    weeks[key] = (weeks[key] ?? 0) + 1;
  }
  return Object.entries(weeks)
    .slice(-12)
    .map(([label, value]) => ({ label, value }));
}

export async function getTopPlayedSongs(
  limit = 10
): Promise<{ label: string; value: number }[]> {
  const snap = await songsRef.where("status", "==", "approved").get();
  const songs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Song);
  songs.sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0));
  return songs.slice(0, limit).map((s) => ({
    label: s.title.length > 12 ? s.title.slice(0, 12) + "…" : s.title,
    value: s.plays ?? 0,
  }));
}

export async function getPlaysOverTime(): Promise<
  { label: string; value: number }[]
> {
  const snap = await historyRef.get();
  const entries = snap.docs.map((d) => d.data() as PlayHistory);
  const days: Record<string, number> = {};
  for (const e of entries) {
    const ms = (e.playedAt as any)?.toMillis?.() ?? 0;
    if (!ms) continue;
    const d = new Date(ms);
    const key = `${d.getMonth() + 1}/${d.getDate()}`;
    days[key] = (days[key] ?? 0) + 1;
  }
  return Object.entries(days)
    .slice(-30)
    .map(([label, value]) => ({ label, value }));
}

export async function getGenreDistribution(): Promise<
  { label: string; value: number }[]
> {
  const snap = await songsRef.where("status", "==", "approved").get();
  const songs = snap.docs.map((d) => d.data() as Song);
  const genres: Record<string, number> = {};
  for (const s of songs) {
    const g = s.genre ?? "Other";
    genres[g] = (genres[g] ?? 0) + 1;
  }
  return Object.entries(genres)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({ label, value }));
}
