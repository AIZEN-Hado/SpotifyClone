import { useAuth } from "@/contexts/auth-context";
import { usePlayer } from "@/contexts/player-context";
import { toggleFavorite } from "@/lib/firestore";
import type { Song } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Image, Pressable, Text, View } from "react-native";

interface Props {
  song: Song;
  isFavorite?: boolean;
  onFavoriteToggle?: (songId: string, isFav: boolean) => void;
}

export function SongCard({ song, isFavorite = false, onFavoriteToggle }: Props) {
  const { play, currentSong, isPlaying, pause, resume } = usePlayer();
  const { user } = useAuth();
  const [fav, setFav] = useState(isFavorite);
  const isActive = currentSong?.id === song.id;

  useEffect(() => {
    setFav(isFavorite);
  }, [isFavorite]);

  const handlePress = async () => {
    if (isActive && isPlaying) {
      await pause();
    } else if (isActive) {
      await resume();
    } else {
      await play(song);
    }
  };

  const handleFavorite = async () => {
    if (!user) return;
    try {
      const newState = await toggleFavorite(user.id, song.id);
      setFav(newState);
      onFavoriteToggle?.(song.id, newState);
    } catch {}
  };

  return (
    <Pressable
      onPress={handlePress}
      className={`flex-row items-center rounded-xl p-3 ${isActive ? "bg-[#282828]" : ""}`}
    >
      {song.coverUrl ? (
        <Image
          source={{ uri: song.coverUrl }}
          className="h-14 w-14 rounded-lg"
        />
      ) : (
        <View className="h-14 w-14 items-center justify-center rounded-lg bg-[#333]">
          <Ionicons name="musical-note" size={24} color="#B3B3B3" />
        </View>
      )}

      <View className="ml-3 flex-1">
        <Text
          className={`text-base font-semibold ${isActive ? "text-[#1DB954]" : "text-white"}`}
          numberOfLines={1}
        >
          {song.title}
        </Text>
        <Text className="mt-0.5 text-sm text-[#B3B3B3]" numberOfLines={1}>
          {song.artistName}
        </Text>
      </View>

      {isActive && (
        <Ionicons
          name={isPlaying ? "pause" : "play"}
          size={20}
          color="#1DB954"
          style={{ marginRight: 8 }}
        />
      )}

      <Pressable onPress={handleFavorite} hitSlop={8}>
        <Ionicons
          name={fav ? "heart" : "heart-outline"}
          size={22}
          color={fav ? "#1DB954" : "#B3B3B3"}
        />
      </Pressable>
    </Pressable>
  );
}
