import { SongCard } from "@/components/songs/song-card";
import { useAuth } from "@/contexts/auth-context";
import { getSongsByIds, getUserFavorites } from "@/lib/firestore";
import type { Song } from "@/types";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    Text,
    View,
} from "react-native";

export default function Library() {
  const { user } = useAuth();
  const [songs, setSongs] = useState<Song[]>([]);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      setError(false);
      const favList = await getUserFavorites(user.id);
      const ids = favList.map((f) => f.songId);
      setFavIds(new Set(ids));
      const songList = await getSongsByIds(ids);
      setSongs(songList);
    } catch {
      setError(true);
    }
  }, [user]);

  useEffect(() => {
    fetchData().finally(() => setLoading(false));
  }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleFavoriteToggle = (songId: string, isFav: boolean) => {
    if (!isFav) {
      setSongs((prev) => prev.filter((s) => s.id !== songId));
    }
    setFavIds((prev) => {
      const next = new Set(prev);
      if (isFav) next.add(songId);
      else next.delete(songId);
      return next;
    });
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#121212] pt-14">
      <Text className="px-5 text-2xl font-bold text-white">Your Library</Text>

      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 16, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1DB954" />
        }
        ListEmptyComponent={
          <Text className="mt-20 text-center text-[#B3B3B3]">
            {error ? "Something went wrong. Pull to retry." : "No favorites yet. Tap ♡ on a song to save it!"}
          </Text>
        }
        renderItem={({ item }) => (
          <SongCard
            song={item}
            isFavorite={favIds.has(item.id)}
            onFavoriteToggle={handleFavoriteToggle}
          />
        )}
      />
    </View>
  );
}
