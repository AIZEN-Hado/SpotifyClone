import { useAuth } from "@/contexts/auth-context";
import { getArtistSongs } from "@/lib/firestore";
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

const STATUS_COLORS: Record<string, string> = {
  pending: "#FFAA00",
  approved: "#1DB954",
  rejected: "#FF4444",
};

export default function MySongs() {
  const { user } = useAuth();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchSongs = useCallback(async () => {
    if (!user) return;
    try {
      setError(false);
      const list = await getArtistSongs(user.id);
      setSongs(list);
    } catch {
      setError(true);
    }
  }, [user]);

  useEffect(() => {
    fetchSongs().finally(() => setLoading(false));
  }, [fetchSongs]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSongs();
    setRefreshing(false);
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
      <Text className="px-5 text-2xl font-bold text-white">My Songs</Text>

      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 16, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1DB954" />
        }
        ListEmptyComponent={
          <Text className="mt-20 text-center text-[#B3B3B3]">
            {error ? "Something went wrong. Pull to retry." : "No songs yet. Tap Upload to add your first track!"}
          </Text>
        }
        renderItem={({ item }) => (
          <View className="mb-2 flex-row items-center rounded-xl bg-[#1E1E1E] p-3">
            {item.coverUrl ? (
              <Image source={{ uri: item.coverUrl }} className="h-14 w-14 rounded-lg" />
            ) : (
              <View className="h-14 w-14 items-center justify-center rounded-lg bg-[#333]">
                <Ionicons name="musical-note" size={24} color="#B3B3B3" />
              </View>
            )}
            <View className="ml-3 flex-1">
              <Text className="text-base font-semibold text-white" numberOfLines={1}>
                {item.title}
              </Text>
              <View className="mt-1 flex-row items-center">
                <View
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: STATUS_COLORS[item.status] }}
                />
                <Text className="ml-1.5 text-xs capitalize text-[#B3B3B3]">
                  {item.status}
                </Text>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}
