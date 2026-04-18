import { usePlayer } from "@/contexts/player-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";

export function MiniPlayer() {
  const { currentSong, isPlaying, pause, resume, position, duration } =
    usePlayer();
  const router = useRouter();

  if (!currentSong) return null;

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <Pressable
      onPress={() => router.push("/player")}
      className="mx-2 mb-1 overflow-hidden rounded-lg"
      style={{ backgroundColor: "#372C20" }}
    >
      <View className="flex-row items-center px-3 py-2.5">
        {currentSong.coverUrl ? (
          <Image
            source={{ uri: currentSong.coverUrl }}
            className="h-10 w-10 rounded"
          />
        ) : (
          <View className="h-10 w-10 items-center justify-center rounded bg-[#535353]">
            <Ionicons name="musical-note" size={18} color="#B3B3B3" />
          </View>
        )}

        <View className="ml-3 flex-1">
          <Text className="text-[13px] font-semibold text-white" numberOfLines={1}>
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
          className="ml-3 h-8 w-8 items-center justify-center"
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={22}
            color="#FFFFFF"
          />
        </Pressable>
      </View>

      {/* Progress bar */}
      <View className="h-[2px] w-full" style={{ backgroundColor: "#4A3B2E" }}>
        <View
          className="h-full bg-[#1DB954]"
          style={{ width: `${progress}%` }}
        />
      </View>
    </Pressable>
  );
}
