import { AddToPlaylistModal } from "@/components/add-to-playlist-modal";
import { useAuth } from "@/contexts/auth-context";
import { usePlayer } from "@/contexts/player-context";
import { getUserFavorites, toggleFavorite } from "@/lib/firestore";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Slider from "@react-native-community/slider";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, Text, View } from "react-native";

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function FullPlayer() {
  const router = useRouter();
  const { user } = useAuth();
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
    addToQueue,
  } = usePlayer();

  const [isFav, setIsFav] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  useEffect(() => {
    if (!user || !currentSong) return;
    getUserFavorites(user.id).then((favs) => {
      setIsFav(favs.some((f) => f.songId === currentSong.id));
    }).catch(() => {});
  }, [user, currentSong?.id]);

  const handleFavorite = async () => {
    if (!user || !currentSong) return;
    try {
      const newState = await toggleFavorite(user.id, currentSong.id);
      setIsFav(newState);
    } catch {}
  };

  const handleOptions = () => {
    if (!currentSong) return;
    Alert.alert(currentSong.title, "", [
      { text: "Add to Queue", onPress: () => addToQueue(currentSong) },
      { text: "Add to Playlist", onPress: () => setShowPlaylistModal(true) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  useEffect(() => {
    if (!currentSong) router.back();
  }, [currentSong]);

  if (!currentSong) {
    return null;
  }

  return (
    <LinearGradient
      colors={["#2a1a3a", "#1a1a2e", "#121212"]}
      locations={[0, 0.4, 1]}
      className="flex-1 px-6 pt-14"
    >
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-down" size={28} color="#FFFFFF" />
        </Pressable>
        <View className="flex-1 items-center">
          <Text className="text-[10px] font-bold uppercase tracking-[3px] text-[#B3B3B3]">
            Playing from
          </Text>
          <Text className="mt-0.5 text-xs font-bold text-white" numberOfLines={1}>
            {queue.length > 0
              ? `Queue · ${queueIndex + 1} of ${queue.length}`
              : "Now Playing"}
          </Text>
        </View>
        <Pressable onPress={handleOptions} hitSlop={12}>
          <Ionicons name="ellipsis-horizontal" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Cover Art */}
      <View className="mt-10 items-center">
        {currentSong.coverUrl ? (
          <Image
            source={{ uri: currentSong.coverUrl }}
            className="h-80 w-80 rounded-2xl"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.6,
              shadowRadius: 20,
              elevation: 20,
            }}
          />
        ) : (
          <View
            className="h-80 w-80 items-center justify-center rounded-2xl bg-[#282828]"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.6,
              shadowRadius: 20,
              elevation: 20,
            }}
          >
            <Ionicons name="musical-note" size={80} color="#535353" />
          </View>
        )}
      </View>

      {/* Song Info */}
      <View className="mt-10 flex-row items-center">
        <View className="flex-1">
          <Text className="text-2xl font-extrabold text-white" numberOfLines={1}>
            {currentSong.title}
          </Text>
          <Text className="mt-1 text-base font-medium text-[#B3B3B3]" numberOfLines={1}>
            {currentSong.artistName}
          </Text>
        </View>
        <Pressable onPress={handleFavorite} hitSlop={10}>
          <Ionicons
            name={isFav ? "heart" : "heart-outline"}
            size={26}
            color={isFav ? "#1DB954" : "#B3B3B3"}
          />
        </Pressable>
      </View>

      {/* Progress Slider */}
      <View className="mt-8">
        <Slider
          style={{ width: "100%", height: 20 }}
          minimumValue={0}
          maximumValue={duration || 1}
          value={position}
          onSlidingComplete={(val) => seekTo(val)}
          minimumTrackTintColor="#1DB954"
          maximumTrackTintColor="rgba(255,255,255,0.15)"
          thumbTintColor="#FFFFFF"
        />
        <View className="mt-1 flex-row justify-between">
          <Text className="text-[11px] font-medium text-[#B3B3B3]">
            {formatTime(position)}
          </Text>
          <Text className="text-[11px] font-medium text-[#B3B3B3]">
            {formatTime(duration)}
          </Text>
        </View>
      </View>

      {/* Controls */}
      <View className="mt-4 flex-row items-center justify-between px-2">
        <Pressable onPress={toggleShuffle} hitSlop={12}>
          <Ionicons
            name="shuffle"
            size={24}
            color={shuffle ? "#1DB954" : "#B3B3B3"}
          />
        </Pressable>

        <Pressable onPress={previous} hitSlop={12}>
          <Ionicons name="play-skip-back" size={34} color="#FFFFFF" />
        </Pressable>

        <Pressable
          onPress={isPlaying ? pause : resume}
          className="h-[68px] w-[68px] items-center justify-center rounded-full bg-white"
          style={{
            shadowColor: "#fff",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 8,
          }}
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={32}
            color="#000000"
            style={!isPlaying ? { marginLeft: 3 } : undefined}
          />
        </Pressable>

        <Pressable onPress={next} hitSlop={12}>
          <Ionicons name="play-skip-forward" size={34} color="#FFFFFF" />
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

      {currentSong && (
        <AddToPlaylistModal
          visible={showPlaylistModal}
          songId={currentSong.id}
          onClose={() => setShowPlaylistModal(false)}
        />
      )}
    </LinearGradient>
  );
}
