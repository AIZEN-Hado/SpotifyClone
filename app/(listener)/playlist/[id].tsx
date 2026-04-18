import { SongCard } from "@/components/songs/song-card";
import { useAuth } from "@/contexts/auth-context";
import {
    deletePlaylist,
    getPlaylistById,
    getSongsByIds,
    getUserFavorites,
    updatePlaylist,
} from "@/lib/firestore";
import type { Playlist, Song } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    Text,
    View,
} from "react-native";

export default function PlaylistDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      const pl = await getPlaylistById(id);
      setPlaylist(pl);
      if (pl && pl.songIds.length > 0) {
        const songList = await getSongsByIds(pl.songIds);
        setSongs(songList);
      }
      if (user) {
        const favs = await getUserFavorites(user.id);
        setFavIds(new Set(favs.map((f) => f.songId)));
      }
    } catch {}
  }, [id, user]);

  useEffect(() => {
    fetchData().finally(() => setLoading(false));
  }, [fetchData]);

  const handleFavoriteToggle = (songId: string, isFav: boolean) => {
    setFavIds((prev) => {
      const next = new Set(prev);
      if (isFav) next.add(songId);
      else next.delete(songId);
      return next;
    });
  };

  const handleRemoveSong = async (songId: string) => {
    if (!playlist) return;
    const newIds = playlist.songIds.filter((s) => s !== songId);
    await updatePlaylist(playlist.id, { songIds: newIds });
    setPlaylist({ ...playlist, songIds: newIds });
    setSongs((prev) => prev.filter((s) => s.id !== songId));
  };

  const handleDelete = () => {
    Alert.alert("Delete Playlist", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (!playlist) return;
          await deletePlaylist(playlist.id);
          router.back();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  if (!playlist) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <Text className="text-base text-[#B3B3B3]">Playlist not found</Text>
      </View>
    );
  }

  const isOwner = user?.id === playlist.userId;

  return (
    <View className="flex-1 bg-[#121212]">
      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 140 }}
        ListHeaderComponent={
          <>
            <View className="flex-row items-center justify-between px-4 pt-12">
              <Pressable onPress={() => router.back()} hitSlop={12}>
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
              </Pressable>
              {isOwner && (
                <Pressable onPress={handleDelete} hitSlop={12}>
                  <Ionicons name="trash-outline" size={22} color="#B3B3B3" />
                </Pressable>
              )}
            </View>

            <View className="items-center px-5 pt-4 pb-6">
              <View className="h-48 w-48 items-center justify-center rounded-lg bg-[#282828]">
                <Ionicons name="musical-notes" size={60} color="#535353" />
              </View>
              <Text className="mt-4 text-2xl font-bold text-white">
                {playlist.name}
              </Text>
              {playlist.description ? (
                <Text className="mt-1 text-sm text-[#B3B3B3]">
                  {playlist.description}
                </Text>
              ) : null}
              <Text className="mt-1 text-sm text-[#B3B3B3]">
                {songs.length} song{songs.length !== 1 ? "s" : ""}
              </Text>
            </View>

            {songs.length > 0 && (
              <View className="mb-2 px-5">
                <Text className="text-lg font-bold text-white">Songs</Text>
              </View>
            )}
          </>
        }
        ListEmptyComponent={
          <View className="mt-8 items-center">
            <Ionicons name="musical-notes-outline" size={48} color="#535353" />
            <Text className="mt-3 text-base text-[#B3B3B3]">
              No songs in this playlist yet
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="px-3">
            <SongCard
              song={item}
              songs={songs}
              isFavorite={favIds.has(item.id)}
              onFavoriteToggle={handleFavoriteToggle}
            />
          </View>
        )}
      />
    </View>
  );
}
