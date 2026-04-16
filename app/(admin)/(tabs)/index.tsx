import { getStats } from "@/lib/firestore";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from "react-native";

interface Stats {
  totalUsers: number;
  totalSongs: number;
  pendingSongs: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      setError(false);
      const data = await getStats();
      setStats(data);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    fetchStats().finally(() => setLoading(false));
  }, [fetchStats]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  const cards: {
    label: string;
    value: number;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
  }[] = [
    {
      label: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: "people",
      color: "#1DB954",
    },
    {
      label: "Total Songs",
      value: stats?.totalSongs ?? 0,
      icon: "musical-notes",
      color: "#4A90D9",
    },
    {
      label: "Pending Review",
      value: stats?.pendingSongs ?? 0,
      icon: "time",
      color: "#FFAA00",
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-[#121212]"
      contentContainerStyle={{ paddingBottom: 140 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#1DB954"
        />
      }
    >
      <View className="px-5 pt-14">
        <Text className="text-sm font-medium text-[#B3B3B3]">Admin</Text>
        <Text className="text-2xl font-bold text-white">Dashboard</Text>
      </View>

      {error ? (
        <View className="mt-20 items-center">
          <Ionicons name="alert-circle-outline" size={48} color="#535353" />
          <Text className="mt-4 text-[#B3B3B3]">
            Something went wrong. Pull to retry.
          </Text>
        </View>
      ) : (
        <View className="mt-6 px-5">
          {cards.map((c) => (
            <View
              key={c.label}
              className="mb-3 flex-row items-center rounded-2xl bg-[#1E1E1E] p-5"
            >
              <View
                className="h-14 w-14 items-center justify-center rounded-2xl"
                style={{ backgroundColor: c.color + "20" }}
              >
                <Ionicons name={c.icon} size={28} color={c.color} />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-3xl font-bold text-white">
                  {c.value}
                </Text>
                <Text className="text-sm text-[#B3B3B3]">{c.label}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
