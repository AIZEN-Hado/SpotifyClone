import {
    getGenreDistribution,
    getNewUsersOverTime,
    getPlaysOverTime,
    getTopPlayedSongs,
} from "@/lib/firestore";
import { Ionicons } from "@expo/vector-icons";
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
import { BarChart, LineChart, PieChart } from "react-native-gifted-charts";

interface ChartData {
  label: string;
  value: number;
}

const CHART_COLORS = ["#1DB954", "#4A90D9", "#AF52DE", "#FF9500", "#FF3B30", "#5AC8FA", "#FFCC00", "#34C759", "#FF2D55", "#8E8E93"];

const PIE_COLORS = ["#1DB954", "#4A90D9", "#AF52DE", "#FF9500", "#FF3B30", "#5AC8FA", "#FFCC00", "#34C759", "#FF2D55", "#8E8E93", "#30B0C7", "#A2845E", "#636366", "#48484A", "#D1D1D6", "#AEAEB2", "#FF6482", "#007AFF"];

function SectionHeader({ title }: { title: string }) {
  return (
    <Text className="mb-3 mt-8 px-5 text-[11px] font-bold uppercase tracking-[2px] text-[#727272]">
      {title}
    </Text>
  );
}

function ChartCard({
  children,
  title,
  icon,
  color,
}: {
  children: React.ReactNode;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={{ transform: [{ scale }], marginHorizontal: 20, marginBottom: 12 }}>
      <Pressable
        onPressIn={() =>
          Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 4 }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 4 }).start()
        }
        className="rounded-2xl p-5"
        style={{ backgroundColor: "rgba(255,255,255,0.03)" }}
      >
        <View className="mb-4 flex-row items-center">
          <View
            className="mr-3 h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: color + "20" }}
          >
            <Ionicons name={icon} size={17} color={color} />
          </View>
          <Text className="text-[15px] font-bold text-white">{title}</Text>
        </View>
        {children}
      </Pressable>
    </Animated.View>
  );
}

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [usersData, setUsersData] = useState<ChartData[]>([]);
  const [topSongs, setTopSongs] = useState<ChartData[]>([]);
  const [playsData, setPlaysData] = useState<ChartData[]>([]);
  const [genreData, setGenreData] = useState<ChartData[]>([]);

  const fetchAll = useCallback(async () => {
    try {
      setError(false);
      const [u, s, p, g] = await Promise.all([
        getNewUsersOverTime(),
        getTopPlayedSongs(10),
        getPlaysOverTime(),
        getGenreDistribution(),
      ]);
      setUsersData(u);
      setTopSongs(s);
      setPlaysData(p);
      setGenreData(g);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    fetchAll().finally(() => setLoading(false));
  }, [fetchAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  const pieData = genreData.map((g, i) => ({
    value: g.value,
    color: PIE_COLORS[i % PIE_COLORS.length],
    text: g.label,
    textColor: "#B3B3B3",
    textSize: 9,
  }));

  return (
    <ScrollView
      className="flex-1 bg-[#121212]"
      contentContainerStyle={{ paddingBottom: 140 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1DB954" />
      }
    >
      <View className="px-5 pt-14">
        <Text className="text-[11px] font-bold uppercase tracking-[2px] text-[#727272]">
          Admin
        </Text>
        <Text className="text-2xl font-extrabold text-white">Analytics</Text>
      </View>

      {error ? (
        <View className="mt-20 items-center">
          <Ionicons name="alert-circle-outline" size={48} color="#535353" />
          <Text className="mt-4 text-[#B3B3B3]">Something went wrong. Pull to retry.</Text>
        </View>
      ) : (
        <>
          <SectionHeader title="User Growth" />
          <ChartCard title="New Users per Week" icon="people" color="#1DB954">
            {usersData.length > 0 ? (
              <LineChart
                data={usersData.map((d) => ({ value: d.value, label: d.label }))}
                height={160}
                spacing={40}
                color="#1DB954"
                thickness={2}
                dataPointsColor="#1DB954"
                dataPointsRadius={4}
                startFillColor="rgba(29,185,84,0.2)"
                endFillColor="rgba(29,185,84,0)"
                areaChart
                yAxisColor="transparent"
                xAxisColor="#333"
                yAxisTextStyle={{ color: "#727272", fontSize: 10 }}
                xAxisLabelTextStyle={{ color: "#727272", fontSize: 8 }}
                hideRules
                curved
                initialSpacing={10}
                endSpacing={10}
              />
            ) : (
              <Text className="py-8 text-center text-sm text-[#535353]">No data yet</Text>
            )}
          </ChartCard>

          <SectionHeader title="Top Songs" />
          <ChartCard title="Most Played" icon="musical-notes" color="#4A90D9">
            {topSongs.length > 0 ? (
              <BarChart
                data={topSongs.map((d, i) => ({
                  value: d.value,
                  label: d.label,
                  frontColor: CHART_COLORS[i % CHART_COLORS.length],
                }))}
                height={160}
                barWidth={22}
                spacing={14}
                yAxisColor="transparent"
                xAxisColor="#333"
                yAxisTextStyle={{ color: "#727272", fontSize: 10 }}
                xAxisLabelTextStyle={{ color: "#727272", fontSize: 7 }}
                hideRules
                barBorderRadius={4}
                noOfSections={4}
                initialSpacing={10}
              />
            ) : (
              <Text className="py-8 text-center text-sm text-[#535353]">No data yet</Text>
            )}
          </ChartCard>

          <SectionHeader title="Listening Activity" />
          <ChartCard title="Plays per Day" icon="headset" color="#AF52DE">
            {playsData.length > 0 ? (
              <BarChart
                data={playsData.map((d) => ({
                  value: d.value,
                  label: d.label,
                  frontColor: "#AF52DE",
                }))}
                height={160}
                barWidth={16}
                spacing={8}
                yAxisColor="transparent"
                xAxisColor="#333"
                yAxisTextStyle={{ color: "#727272", fontSize: 10 }}
                xAxisLabelTextStyle={{ color: "#727272", fontSize: 7 }}
                hideRules
                barBorderRadius={4}
                noOfSections={4}
                initialSpacing={10}
              />
            ) : (
              <Text className="py-8 text-center text-sm text-[#535353]">No data yet</Text>
            )}
          </ChartCard>

          <SectionHeader title="Genre Distribution" />
          <ChartCard title="By Genre" icon="disc" color="#FF9500">
            {pieData.length > 0 ? (
              <View className="items-center">
                <PieChart
                  data={pieData}
                  radius={90}
                  innerRadius={50}
                  innerCircleColor="#1E1E1E"
                  centerLabelComponent={() => (
                    <View className="items-center">
                      <Text className="text-lg font-bold text-white">
                        {pieData.reduce((a, b) => a + b.value, 0)}
                      </Text>
                      <Text className="text-[10px] text-[#727272]">songs</Text>
                    </View>
                  )}
                />
                <View className="mt-4 flex-row flex-wrap justify-center gap-x-4 gap-y-2">
                  {genreData.slice(0, 8).map((g, i) => (
                    <View key={g.label} className="flex-row items-center">
                      <View
                        className="mr-1.5 h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      <Text className="text-[10px] text-[#B3B3B3]">
                        {g.label} ({g.value})
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : (
              <Text className="py-8 text-center text-sm text-[#535353]">No data yet</Text>
            )}
          </ChartCard>
        </>
      )}
    </ScrollView>
  );
}
