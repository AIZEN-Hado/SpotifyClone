import { usePlayer } from "@/contexts/player-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";

export function MiniPlayer() {
  const { currentSong, isPlaying, pause, resume, next, position, duration } =
    usePlayer();
  const router = useRouter();

  if (!currentSong) return null;

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <Pressable
      onPress={() => router.push("/player")}
      className="mx-2 mb-1 overflow-hidden rounded-xl"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
      }}
    >
      <LinearGradient
        colors={["#3E2D1C", "#2A1F14"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View className="flex-row items-center px-3 py-2.5">
          {currentSong.coverUrl ? (
            <Image
              source={{ uri: currentSong.coverUrl }}
              className="h-11 w-11 rounded-lg"
            />
          ) : (
            <View className="h-11 w-11 items-center justify-center rounded-lg bg-[#535353]">
              <Ionicons name="musical-note" size={18} color="#B3B3B3" />
            </View>
          )}

          <View className="ml-3 flex-1">
            <Text className="text-[13px] font-bold text-white" numberOfLines={1}>
              {currentSong.title}
            </Text>
            <Text className="text-[11px] text-[#B3B3B3]" numberOfLines={1}>
              {currentSong.artistName}
            </Text>
          </View>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              isPlaying ? pause() : resume();
            }}
            hitSlop={12}
            className="ml-2 h-9 w-9 items-center justify-center"
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={24}
              color="#FFFFFF"
            />
          </Pressable>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              next();
            }}
            hitSlop={12}
            className="ml-1 h-9 w-9 items-center justify-center"
          >
            <Ionicons name="play-skip-forward" size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Progress bar */}
        <View className="h-[2.5px] w-full" style={{ backgroundColor: "rgba(255,255,255,0.08)" }}>
          <View
            className="h-full rounded-full bg-[#1DB954]"
            style={{ width: `${progress}%` }}
          />
        </View>
      </LinearGradient>
    </Pressable>
  );
}
