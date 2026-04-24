import { getAllSongsByStatus, updateSongStatus } from "@/lib/firestore";
import type { Song, SongStatus } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    FlatList,
    Image,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";

const TABS: { label: string; value: SongStatus; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: "Pending", value: "pending", icon: "time-outline" },
  { label: "Approved", value: "approved", icon: "checkmark-circle-outline" },
  { label: "Rejected", value: "rejected", icon: "close-circle-outline" },
];

function SongRow({
  item,
  tab,
  onAction,
}: {
  item: Song;
  tab: SongStatus;
  onAction: (song: Song, status: SongStatus) => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPressIn={() =>
          Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 4 }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 4 }).start()
        }
        className="mb-2 rounded-2xl p-3.5"
        style={{ backgroundColor: "rgba(255,255,255,0.03)" }}
      >
        <View className="flex-row items-center">
          {item.coverUrl ? (
            <Image source={{ uri: item.coverUrl }} className="h-12 w-12 rounded-xl" />
          ) : (
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-[#282828]">
              <Ionicons name="musical-note" size={20} color="#B3B3B3" />
            </View>
          )}
          <View className="ml-3 flex-1">
            <Text className="text-[15px] font-semibold text-white" numberOfLines={1}>
              {item.title}
            </Text>
            <Text className="text-xs text-[#727272]" numberOfLines={1}>
              {item.artistName}
            </Text>
          </View>
          {item.plays !== undefined && item.plays > 0 && (
            <View className="flex-row items-center">
              <Ionicons name="play" size={10} color="#727272" />
              <Text className="ml-1 text-xs text-[#727272]">{item.plays}</Text>
            </View>
          )}
        </View>

        {tab === "pending" && (
          <View className="mt-3 flex-row gap-2">
            <Pressable
              onPress={() => onAction(item, "approved")}
              className="flex-1 flex-row items-center justify-center rounded-full bg-[#1DB954] py-2.5"
            >
              <Ionicons name="checkmark" size={16} color="#000" />
              <Text className="ml-1 text-sm font-bold text-black">Approve</Text>
            </Pressable>
            <Pressable
              onPress={() => onAction(item, "rejected")}
              className="flex-1 flex-row items-center justify-center rounded-full py-2.5"
              style={{ backgroundColor: "rgba(255,59,48,0.12)" }}
            >
              <Ionicons name="close" size={16} color="#FF3B30" />
              <Text className="ml-1 text-sm font-bold text-[#FF3B30]">Reject</Text>
            </Pressable>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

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
        <Text className="text-[11px] font-bold uppercase tracking-[2px] text-[#727272]">
          Admin
        </Text>
        <Text className="text-2xl font-extrabold text-white">Moderate Songs</Text>
      </View>

      {/* iOS Capsule Filter Tabs */}
      <View className="mt-4 flex-row px-5">
        {TABS.map((t) => (
          <Pressable
            key={t.value}
            onPress={() => setTab(t.value)}
            className="mr-2 flex-row items-center rounded-full px-4 py-2"
            style={{
              backgroundColor: tab === t.value ? "#FFFFFF" : "rgba(255,255,255,0.06)",
            }}
          >
            <Ionicons
              name={t.icon}
              size={13}
              color={tab === t.value ? "#000000" : "#727272"}
              style={{ marginRight: 4 }}
            />
            <Text
              className="text-sm font-bold"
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
            <SongRow item={item} tab={tab} onAction={handleAction} />
          )}
        />
      )}
    </View>
  );
}
