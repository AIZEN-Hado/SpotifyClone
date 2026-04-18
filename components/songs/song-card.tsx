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
      className="flex-row items-center rounded-lg py-2"
    >
      {song.coverUrl ? (
        <Image
          source={{ uri: song.coverUrl }}
          className="h-12 w-12 rounded"
        />
      ) : (
        <View className="h-12 w-12 items-center justify-center rounded bg-[#282828]">
          <Ionicons name="musical-note" size={20} color="#535353" />
        </View>
      )}

      <View className="ml-3 flex-1">
        <Text
          className={`text-[15px] font-medium ${isActive ? "text-[#1DB954]" : "text-white"}`}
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
        <Ionicons
          name={isPlaying ? "volume-high" : "play"}
          size={16}
          color="#1DB954"
          style={{ marginRight: 12 }}
        />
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
