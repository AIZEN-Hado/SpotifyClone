import { SongCard } from "@/components/songs/song-card";
import { useAuth } from "@/contexts/auth-context";
import { getApprovedSongs, getUserFavorites } from "@/lib/firestore";
import type { Song } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    Text,
    View,
} from "react-native";

export default function Home() {
  const { user } = useAuth();
  const [songs, setSongs] = useState<Song[]>([]);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setError(false);
      const [songList, favList] = await Promise.all([
        getApprovedSongs(),
        user ? getUserFavorites(user.id) : Promise.resolve([]),
      ]);
      setSongs(songList);
      setFavIds(new Set(favList.map((f) => f.songId)));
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
          <View className="px-5 pb-4 pt-14">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-sm font-medium text-[#B3B3B3]">
                  {getGreeting()}
                </Text>
                <Text className="text-2xl font-bold text-white">
                  {user?.name?.split(" ")[0] ?? "there"}
                </Text>
              </View>
              {user?.photoUrl ? (
                <Image
                  source={{ uri: user.photoUrl }}
                  className="h-9 w-9 rounded-full"
                />
              ) : (
                <View className="h-9 w-9 items-center justify-center rounded-full bg-[#535353]">
                  <Ionicons name="person" size={16} color="#B3B3B3" />
                </View>
              )}
            </View>
            {songs.length > 0 && (
              <Text className="mt-6 text-lg font-bold text-white">
                All Songs
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <View className="mt-20 items-center px-10">
            <Ionicons name="musical-notes-outline" size={64} color="#535353" />
            <Text className="mt-4 text-center text-base text-[#B3B3B3]">
              {error
                ? "Couldn't load songs. Pull to retry."
                : "No songs available yet.\nCheck back soon!"}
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

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
