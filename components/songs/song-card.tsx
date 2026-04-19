import { AddToPlaylistModal } from "@/components/add-to-playlist-modal";
import { useAuth } from "@/contexts/auth-context";
import { usePlayer } from "@/contexts/player-context";
import { toggleFavorite } from "@/lib/firestore";
import type { Song } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, Text, View } from "react-native";

interface Props {
  song: Song;
  songs?: Song[];
  isFavorite?: boolean;
  onFavoriteToggle?: (songId: string, isFav: boolean) => void;
}

export function SongCard({ song, songs, isFavorite = false, onFavoriteToggle }: Props) {
  const { play, currentSong, isPlaying, pause, resume, addToQueue } = usePlayer();
  const { user } = useAuth();
  const router = useRouter();
  const [fav, setFav] = useState(isFavorite);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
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
      await play(song, songs);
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

  const handleLongPress = () => {
    Alert.alert(song.title, "", [
      {
        text: "Add to Queue",
        onPress: () => addToQueue(song),
      },
      {
        text: "Add to Playlist",
        onPress: () => setShowPlaylistModal(true),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <>
    <Pressable
      onPress={handlePress}
      onLongPress={handleLongPress}
      className="flex-row items-center rounded-xl px-2 py-2.5"
      style={isActive ? { backgroundColor: "rgba(29, 185, 84, 0.08)" } : undefined}
    >
      {song.coverUrl ? (
        <Image
          source={{ uri: song.coverUrl }}
          className="h-12 w-12 rounded-lg"
        />
      ) : (
        <View className="h-12 w-12 items-center justify-center rounded-lg bg-[#282828]">
          <Ionicons name="musical-note" size={20} color="#535353" />
        </View>
      )}

      <View className="ml-3 flex-1">
        <Text
          className={`text-[15px] font-semibold ${isActive ? "text-[#1DB954]" : "text-white"}`}
          numberOfLines={1}
        >
          {song.title}
        </Text>
        <Pressable
          onPress={() =>
            router.push(`/(listener)/artist/${song.artistId}` as any)
          }
          hitSlop={4}
        >
          <Text
            className="mt-0.5 text-[13px] text-[#B3B3B3]"
            numberOfLines={1}
          >
            {song.artistName}
          </Text>
        </Pressable>
      </View>

      {isActive && (
        <View className="mr-3 h-6 w-6 items-center justify-center rounded-full bg-[#1DB954]">
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={12}
            color="#000"
            style={!isPlaying ? { marginLeft: 1 } : undefined}
          />
        </View>
      )}

      <Pressable onPress={handleFavorite} hitSlop={10}>
        <Ionicons
          name={fav ? "heart" : "heart-outline"}
          size={20}
          color={fav ? "#1DB954" : "#535353"}
        />
      </Pressable>
    </Pressable>

    <AddToPlaylistModal
      visible={showPlaylistModal}
      songId={song.id}
      onClose={() => setShowPlaylistModal(false)}
    />
    </>
  );
}
