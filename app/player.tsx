import { usePlayer } from "@/contexts/player-context";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { useRouter } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function FullPlayer() {
  const router = useRouter();
  const {
    currentSong,
    isPlaying,
    position,
    duration,
    pause,
    resume,
    seekTo,
    next,
    previous,
    shuffle,
    repeat,
    toggleShuffle,
    toggleRepeat,
    queue,
    queueIndex,
  } = usePlayer();

  if (!currentSong) {
    router.back();
    return null;
  }

  return (
    <View className="flex-1 bg-[#121212] px-6 pt-14">
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-down" size={28} color="#FFFFFF" />
        </Pressable>
        <View className="flex-1 items-center">
          <Text className="text-xs font-semibold uppercase tracking-widest text-[#B3B3B3]">
            Playing from
          </Text>
          <Text className="text-xs font-bold text-white" numberOfLines={1}>
            {queue.length > 0
              ? `Queue · ${queueIndex + 1} of ${queue.length}`
              : "Now Playing"}
          </Text>
        </View>
        <Pressable hitSlop={12}>
          <Ionicons name="ellipsis-horizontal" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Cover Art */}
      <View className="mt-8 items-center">
        {currentSong.coverUrl ? (
          <Image
            source={{ uri: currentSong.coverUrl }}
            className="h-80 w-80 rounded-lg"
            style={{ shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16 }}
          />
        ) : (
          <View className="h-80 w-80 items-center justify-center rounded-lg bg-[#282828]">
            <Ionicons name="musical-note" size={80} color="#535353" />
          </View>
        )}
      </View>

      {/* Song Info */}
      <View className="mt-8 flex-row items-center">
        <View className="flex-1">
          <Text className="text-xl font-bold text-white" numberOfLines={1}>
            {currentSong.title}
          </Text>
          <Text className="mt-1 text-base text-[#B3B3B3]" numberOfLines={1}>
            {currentSong.artistName}
          </Text>
        </View>
        <Ionicons name="heart-outline" size={24} color="#B3B3B3" />
      </View>

      {/* Progress Slider */}
      <View className="mt-6">
        <Slider
          style={{ width: "100%", height: 20 }}
          minimumValue={0}
          maximumValue={duration || 1}
          value={position}
          onSlidingComplete={(val) => seekTo(val)}
          minimumTrackTintColor="#1DB954"
          maximumTrackTintColor="#535353"
          thumbTintColor="#FFFFFF"
        />
        <View className="mt-1 flex-row justify-between">
          <Text className="text-xs text-[#B3B3B3]">
            {formatTime(position)}
          </Text>
          <Text className="text-xs text-[#B3B3B3]">
            {formatTime(duration)}
          </Text>
        </View>
      </View>

      {/* Controls */}
      <View className="mt-4 flex-row items-center justify-between">
        <Pressable onPress={toggleShuffle} hitSlop={12}>
          <Ionicons
            name="shuffle"
            size={24}
            color={shuffle ? "#1DB954" : "#B3B3B3"}
          />
        </Pressable>

        <Pressable onPress={previous} hitSlop={12}>
          <Ionicons name="play-skip-back" size={32} color="#FFFFFF" />
        </Pressable>

        <Pressable
          onPress={isPlaying ? pause : resume}
          className="h-16 w-16 items-center justify-center rounded-full bg-white"
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={30}
            color="#000000"
            style={!isPlaying ? { marginLeft: 3 } : undefined}
          />
        </Pressable>

        <Pressable onPress={next} hitSlop={12}>
          <Ionicons name="play-skip-forward" size={32} color="#FFFFFF" />
        </Pressable>

        <Pressable onPress={toggleRepeat} hitSlop={12}>
          <Ionicons
            name={repeat === "one" ? "repeat" : "repeat"}
            size={24}
            color={repeat !== "off" ? "#1DB954" : "#B3B3B3"}
          />
          {repeat === "one" && (
            <View className="absolute -right-1 -top-1 h-3 w-3 items-center justify-center rounded-full bg-[#1DB954]">
              <Text style={{ fontSize: 7, color: "#000", fontWeight: "bold" }}>
                1
              </Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
}
