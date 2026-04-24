import { useTheme } from "@/contexts/theme-context";
import { getStats } from "@/lib/firestore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from "react-native";

interface Stats {
  totalUsers: number;
  totalSongs: number;
  pendingSongs: number;
  approvedSongs: number;
  rejectedSongs: number;
  totalArtists: number;
  totalPlays: number;
}

function StatCard({
  label,
  value,
  icon,
  color,
  subtitle,
  onPress,
  colors,
}: {
  label: string;
  value: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  subtitle?: string;
  onPress?: () => void;
  colors: ReturnType<typeof useTheme>["colors"];
}) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={() =>
          Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 4 }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 4 }).start()
        }
        className="mb-3 flex-row items-center rounded-2xl p-5"
        style={{ backgroundColor: colors.card }}
      >
        <View
          className="h-14 w-14 items-center justify-center rounded-2xl"
          style={{ backgroundColor: color + "20" }}
        >
          <Ionicons name={icon} size={28} color={color} />
        </View>
        <View className="ml-4 flex-1">
          <Text className="text-3xl font-extrabold" style={{ color: colors.text }}>{value}</Text>
          <Text className="text-sm" style={{ color: colors.textSecondary }}>{label}</Text>
          {subtitle && (
            <Text className="mt-0.5 text-xs" style={{ color: colors.textMuted }}>{subtitle}</Text>
          )}
        </View>
        {onPress && (
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        )}
      </Pressable>
    </Animated.View>
  );
}

function QuickAction({
  icon,
  label,
  color,
  onPress,
  colors,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
  colors: ReturnType<typeof useTheme>["colors"];
}) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }], flex: 1 }}>
      <Pressable
        onPress={onPress}
        onPressIn={() =>
          Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, speed: 50, bounciness: 4 }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 4 }).start()
        }
        className="items-center rounded-2xl p-4"
        style={{ backgroundColor: colors.card }}
      >
        <View
          className="h-11 w-11 items-center justify-center rounded-full"
          style={{ backgroundColor: color + "20" }}
        >
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <Text className="mt-2 text-xs font-bold" style={{ color: colors.textSecondary }}>
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <View className="mt-2 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: color + "20" }}>
      <View className="h-full rounded-full" style={{ backgroundColor: color, width: `${pct}%` }} />
    </View>
  );
}

export default function Dashboard() {
  const { colors } = useTheme();
  const router = useRouter();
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
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  const approvalRate =
    stats && stats.approvedSongs + stats.rejectedSongs > 0
      ? Math.round((stats.approvedSongs / (stats.approvedSongs + stats.rejectedSongs)) * 100)
      : 0;

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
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
        <Text className="text-[11px] font-bold uppercase tracking-[2px]" style={{ color: colors.textMuted }}>
          Admin
        </Text>
        <Text className="text-2xl font-extrabold" style={{ color: colors.text }}>Dashboard</Text>
      </View>

      {error ? (
        <View className="mt-20 items-center">
          <Ionicons name="alert-circle-outline" size={48} color={colors.textMuted} />
          <Text className="mt-4" style={{ color: colors.textSecondary }}>
            Something went wrong. Pull to retry.
          </Text>
        </View>
      ) : (
        <>
          {/* Quick Actions */}
          <View className="mt-6 flex-row gap-3 px-5">
            <QuickAction
              icon="musical-notes"
              label="Songs"
              color="#4A90D9"
              onPress={() => router.push("/(admin)/(tabs)/songs")}
              colors={colors}
            />
            <QuickAction
              icon="people"
              label="Users"
              color="#1DB954"
              onPress={() => router.push("/(admin)/(tabs)/users")}
              colors={colors}
            />
            <QuickAction
              icon="analytics"
              label="Analytics"
              color="#AF52DE"
              onPress={() => router.push("/(admin)/(tabs)/analytics")}
              colors={colors}
            />
            <QuickAction
              icon="time"
              label="Pending"
              color="#FFAA00"
              onPress={() => router.push("/(admin)/(tabs)/songs")}
              colors={colors}
            />
          </View>

          {/* Overview Stats */}
          <View className="mt-6 px-5">
            <Text className="mb-3 text-[11px] font-bold uppercase tracking-[2px]" style={{ color: colors.textMuted }}>
              Overview
            </Text>
            <StatCard
              label="Total Users"
              value={stats?.totalUsers ?? 0}
              icon="people"
              color="#1DB954"
              subtitle={`${stats?.totalArtists ?? 0} artists`}
              onPress={() => router.push("/(admin)/(tabs)/users")}
              colors={colors}
            />
            <StatCard
              label="Total Songs"
              value={stats?.totalSongs ?? 0}
              icon="musical-notes"
              color="#4A90D9"
              subtitle={`${stats?.approvedSongs ?? 0} approved · ${stats?.rejectedSongs ?? 0} rejected`}
              onPress={() => router.push("/(admin)/(tabs)/songs")}
              colors={colors}
            />
            <StatCard
              label="Total Plays"
              value={stats?.totalPlays ?? 0}
              icon="play-circle"
              color="#AF52DE"
              onPress={() => router.push("/(admin)/(tabs)/analytics")}
              colors={colors}
            />
          </View>

          {/* Moderation */}
          <View className="mt-4 px-5">
            <Text className="mb-3 text-[11px] font-bold uppercase tracking-[2px]" style={{ color: colors.textMuted }}>
              Moderation
            </Text>
            <StatCard
              label="Pending Review"
              value={stats?.pendingSongs ?? 0}
              icon="time"
              color="#FFAA00"
              subtitle={stats?.pendingSongs ? "Songs waiting for approval" : "All caught up!"}
              onPress={() => router.push("/(admin)/(tabs)/songs")}
              colors={colors}
            />

            {/* Approval Rate */}
            <View className="mb-3 rounded-2xl p-5" style={{ backgroundColor: colors.card }}>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-semibold" style={{ color: colors.text }}>
                  Approval Rate
                </Text>
                <Text className="text-2xl font-extrabold" style={{ color: "#1DB954" }}>
                  {approvalRate}%
                </Text>
              </View>
              <ProgressBar
                value={stats?.approvedSongs ?? 0}
                max={(stats?.approvedSongs ?? 0) + (stats?.rejectedSongs ?? 0)}
                color="#1DB954"
              />
              <View className="mt-2 flex-row justify-between">
                <Text className="text-xs" style={{ color: colors.textMuted }}>
                  {stats?.approvedSongs ?? 0} approved
                </Text>
                <Text className="text-xs" style={{ color: colors.textMuted }}>
                  {stats?.rejectedSongs ?? 0} rejected
                </Text>
              </View>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}
