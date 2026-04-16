import { getAllSongsByStatus, updateSongStatus } from "@/lib/firestore";
import type { Song, SongStatus } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";

const TABS: { label: string; value: SongStatus }[] = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

export default function Songs() {
  const [tab, setTab] = useState<SongStatus>("pending");
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchSongs = useCallback(async () => {
    try {
      setError(false);
      const list = await getAllSongsByStatus(tab);
      setSongs(list);
    } catch {
      setError(true);
    }
  }, [tab]);

  useEffect(() => {
    setLoading(true);
    fetchSongs().finally(() => setLoading(false));
  }, [fetchSongs]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSongs();
    setRefreshing(false);
  };

  const handleAction = (song: Song, status: SongStatus) => {
    const label = status === "approved" ? "Approve" : "Reject";
    Alert.alert(label, `${label} "${song.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: label,
        style: status === "rejected" ? "destructive" : "default",
        onPress: async () => {
          try {
            await updateSongStatus(song.id, status);
            setSongs((prev) => prev.filter((s) => s.id !== song.id));
          } catch {
            Alert.alert("Error", "Failed to update song status.");
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-[#121212] pt-14">
      <Text className="px-5 text-2xl font-bold text-white">Moderate Songs</Text>

      {/* Tabs */}
      <View className="mt-4 flex-row px-5">
        {TABS.map((t) => (
          <Pressable
            key={t.value}
            onPress={() => setTab(t.value)}
            className={`mr-2 rounded-full px-4 py-2 ${tab === t.value ? "bg-[#1DB954]" : "bg-[#282828]"}`}
          >
            <Text className={`text-sm font-medium ${tab === t.value ? "text-white" : "text-[#B3B3B3]"}`}>
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1DB954" />
        </View>
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 12, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1DB954" />
          }
          ListEmptyComponent={
            <Text className="mt-20 text-center text-[#B3B3B3]">
              {error ? "Something went wrong. Pull to retry." : `No ${tab} songs`}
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
                <Text className="text-xs text-[#B3B3B3]" numberOfLines={1}>
                  by {item.artistName}
                </Text>
              </View>

              {tab === "pending" && (
                <View className="flex-row gap-2">
                  <Pressable
                    onPress={() => handleAction(item, "approved")}
                    className="h-9 w-9 items-center justify-center rounded-full bg-[#1DB954]"
                  >
                    <Ionicons name="checkmark" size={18} color="#FFF" />
                  </Pressable>
                  <Pressable
                    onPress={() => handleAction(item, "rejected")}
                    className="h-9 w-9 items-center justify-center rounded-full bg-[#FF4444]"
                  >
                    <Ionicons name="close" size={18} color="#FFF" />
                  </Pressable>
                </View>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}
