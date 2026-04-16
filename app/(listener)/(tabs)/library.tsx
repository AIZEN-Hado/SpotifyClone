import { SongCard } from "@/components/songs/song-card";
import { useAuth } from "@/contexts/auth-context";
import { getSongsByIds, getUserFavorites } from "@/lib/firestore";
import type { Song } from "@/types";
import { Ionicons } from "@expo/vector-icons";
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
    <View className="flex-1 bg-[#121212]">
      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 140 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#1DB954"
          />
        }
        ListHeaderComponent={
          <View className="px-5 pb-2 pt-14">
            <Text className="text-2xl font-bold text-white">Your Library</Text>
            {songs.length > 0 && (
              <View className="mt-4 flex-row items-center rounded-lg bg-[#1E1E1E] p-4">
                <View
                  className="h-12 w-12 items-center justify-center rounded"
                  style={{ backgroundColor: "#450AF5" }}
                >
                  <Ionicons name="heart" size={24} color="#FFFFFF" />
                </View>
                <View className="ml-3">
                  <Text className="text-base font-bold text-white">
                    Liked Songs
                  </Text>
                  <Text className="text-sm text-[#B3B3B3]">
                    {songs.length} song{songs.length !== 1 ? "s" : ""}
                  </Text>
                </View>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View className="mt-20 items-center px-10">
            <Ionicons name="heart-outline" size={64} color="#535353" />
            <Text className="mt-4 text-center text-base font-semibold text-white">
              Songs you like will appear here
            </Text>
            <Text className="mt-2 text-center text-sm text-[#B3B3B3]">
              Save songs by tapping the heart icon.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="px-3">
            <SongCard
              song={item}
              isFavorite={favIds.has(item.id)}
              onFavoriteToggle={handleFavoriteToggle}
            />
          </View>
        )}
      />
    </View>
  );
}
