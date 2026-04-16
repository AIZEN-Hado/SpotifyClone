import { usePlayer } from "@/contexts/player-context";
import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, Text, View } from "react-native";

export function MiniPlayer() {
  const { currentSong, isPlaying, pause, resume, position, duration } =
    usePlayer();

  if (!currentSong) return null;

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <View className="border-t border-[#333] bg-[#1E1E1E]">
      <View className="h-0.5 w-full bg-[#333]">
        <View
          className="h-full bg-[#1DB954]"
          style={{ width: `${progress}%` }}
        />
      </View>

      <View className="flex-row items-center px-4 py-3">
        {currentSong.coverUrl ? (
          <Image
            source={{ uri: currentSong.coverUrl }}
            className="h-10 w-10 rounded"
          />
        ) : (
          <View className="h-10 w-10 items-center justify-center rounded bg-[#333]">
            <Ionicons name="musical-note" size={18} color="#B3B3B3" />
          </View>
        )}

        <View className="ml-3 flex-1">
          <Text className="text-sm font-semibold text-white" numberOfLines={1}>
            {currentSong.title}
          </Text>
          <Text className="text-xs text-[#B3B3B3]" numberOfLines={1}>
            {currentSong.artistName}
          </Text>
        </View>

        <Pressable
          onPress={isPlaying ? pause : resume}
          hitSlop={12}
          className="ml-2"
        >
          <Ionicons
            name={isPlaying ? "pause-circle" : "play-circle"}
            size={36}
            color="#FFFFFF"
          />
        </Pressable>
      </View>
    </View>
  );
}
