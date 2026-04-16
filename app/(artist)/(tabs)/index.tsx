import { useAuth } from "@/contexts/auth-context";
import { usePlayer } from "@/contexts/player-context";
import { getArtistSongs } from "@/lib/firestore";
import type { Song } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";

const STATUS_CONFIG: Record<
  string,
  { color: string; bg: string; label: string }
> = {
  pending: { color: "#FFAA00", bg: "rgba(255,170,0,0.15)", label: "Pending" },
  approved: {
    color: "#1DB954",
    bg: "rgba(29,185,84,0.15)",
    label: "Approved",
  },
  rejected: {
    color: "#FF4444",
    bg: "rgba(255,68,68,0.15)",
    label: "Rejected",
  },
};

export default function MySongs() {
  const { user } = useAuth();
  const { play, currentSong, isPlaying, pause, resume } = usePlayer();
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

  const handlePlay = async (song: Song) => {
    if (song.status !== "approved") return;
    const isActive = currentSong?.id === song.id;
    if (isActive && isPlaying) await pause();
    else if (isActive) await resume();
    else await play(song);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  const approved = songs.filter((s) => s.status === "approved").length;
  const pending = songs.filter((s) => s.status === "pending").length;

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
            <Text className="text-2xl font-bold text-white">My Songs</Text>
            {songs.length > 0 && (
              <View className="mt-4 flex-row gap-3">
                <View className="flex-1 rounded-xl bg-[#1E1E1E] p-4">
                  <Text className="text-2xl font-bold text-[#1DB954]">
                    {approved}
                  </Text>
                  <Text className="text-xs text-[#B3B3B3]">Published</Text>
                </View>
                <View className="flex-1 rounded-xl bg-[#1E1E1E] p-4">
                  <Text className="text-2xl font-bold text-[#FFAA00]">
                    {pending}
                  </Text>
                  <Text className="text-xs text-[#B3B3B3]">In Review</Text>
                </View>
                <View className="flex-1 rounded-xl bg-[#1E1E1E] p-4">
                  <Text className="text-2xl font-bold text-white">
                    {songs.length}
                  </Text>
                  <Text className="text-xs text-[#B3B3B3]">Total</Text>
                </View>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View className="mt-20 items-center px-10">
            <Ionicons name="cloud-upload-outline" size={64} color="#535353" />
            <Text className="mt-4 text-center text-base font-semibold text-white">
              No songs uploaded yet
            </Text>
            <Text className="mt-2 text-center text-sm text-[#B3B3B3]">
              Go to the Upload tab to share your music!
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const status = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.pending;
          const isActive = currentSong?.id === item.id;
          return (
            <Pressable
              onPress={() => handlePlay(item)}
              className="mx-3 mb-2 flex-row items-center rounded-xl bg-[#1E1E1E] p-3"
              style={
                isActive
                  ? { borderLeftWidth: 3, borderLeftColor: "#1DB954" }
                  : undefined
              }
            >
              {item.coverUrl ? (
                <Image
                  source={{ uri: item.coverUrl }}
                  className="h-12 w-12 rounded-lg"
                />
              ) : (
                <View className="h-12 w-12 items-center justify-center rounded-lg bg-[#282828]">
                  <Ionicons name="musical-note" size={20} color="#B3B3B3" />
                </View>
              )}
              <View className="ml-3 flex-1">
                <Text
                  className={`text-base font-semibold ${
                    isActive ? "text-[#1DB954]" : "text-white"
                  }`}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <View
                  className="mt-1 self-start rounded-full px-2.5 py-0.5"
                  style={{ backgroundColor: status.bg }}
                >
                  <Text
                    className="text-[10px] font-bold"
                    style={{ color: status.color }}
                  >
                    {status.label}
                  </Text>
                </View>
              </View>
              {isActive && item.status === "approved" && (
                <Ionicons
                  name={isPlaying ? "pause" : "play"}
                  size={20}
                  color="#1DB954"
                />
              )}
            </Pressable>
          );
        }}
      />
    </View>
  );
}
