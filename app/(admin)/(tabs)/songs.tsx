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
    <View className="flex-1 bg-[#121212]">
      <View className="px-5 pt-14">
        <Text className="text-sm font-medium text-[#B3B3B3]">Admin</Text>
        <Text className="text-2xl font-bold text-white">Moderate Songs</Text>
      </View>

      {/* Filter Chips */}
      <View className="mt-4 flex-row px-5">
        {TABS.map((t) => (
          <Pressable
            key={t.value}
            onPress={() => setTab(t.value)}
            className="mr-2 rounded-full px-5 py-2"
            style={{
              backgroundColor: tab === t.value ? "#FFFFFF" : "#282828",
            }}
          >
            <Text
              className="text-sm font-semibold"
              style={{ color: tab === t.value ? "#000000" : "#B3B3B3" }}
            >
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
          contentContainerStyle={{
            paddingHorizontal: 12,
            paddingTop: 16,
            paddingBottom: 140,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#1DB954"
            />
          }
          ListEmptyComponent={
            <View className="mt-20 items-center">
              <Ionicons
                name={
                  tab === "pending"
                    ? "time-outline"
                    : tab === "approved"
                      ? "checkmark-circle-outline"
                      : "close-circle-outline"
                }
                size={48}
                color="#535353"
              />
              <Text className="mt-4 text-[#B3B3B3]">
                {error
                  ? "Something went wrong. Pull to retry."
                  : `No ${tab} songs`}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="mb-2 rounded-xl bg-[#1E1E1E] p-3">
              <View className="flex-row items-center">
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
                    className="text-base font-semibold text-white"
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text
                    className="text-xs text-[#727272]"
                    numberOfLines={1}
                  >
                    {item.artistName}
                  </Text>
                </View>
              </View>

              {tab === "pending" && (
                <View className="mt-3 flex-row gap-2">
                  <Pressable
                    onPress={() => handleAction(item, "approved")}
                    className="flex-1 flex-row items-center justify-center rounded-full bg-[#1DB954] py-2.5"
                  >
                    <Ionicons name="checkmark" size={16} color="#000" />
                    <Text className="ml-1 text-sm font-bold text-black">
                      Approve
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleAction(item, "rejected")}
                    className="flex-1 flex-row items-center justify-center rounded-full py-2.5"
                    style={{ backgroundColor: "rgba(255,68,68,0.15)" }}
                  >
                    <Ionicons name="close" size={16} color="#FF4444" />
                    <Text className="ml-1 text-sm font-bold text-[#FF4444]">
                      Reject
                    </Text>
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
