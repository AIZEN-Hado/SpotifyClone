import { useAuth } from "@/contexts/auth-context";
import { createPlaylist, getUserPlaylists, updatePlaylist } from "@/lib/firestore";
import type { Playlist } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";

interface Props {
  visible: boolean;
  songId: string;
  onClose: () => void;
}

export function AddToPlaylistModal({ visible, songId, onClose }: Props) {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");

  const fetchPlaylists = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const pls = await getUserPlaylists(user.id);
      setPlaylists(pls);
    } catch {}
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (visible) fetchPlaylists();
  }, [visible, fetchPlaylists]);

  const handleAdd = async (playlist: Playlist) => {
    if (playlist.songIds.includes(songId)) {
      Alert.alert("Already added", "This song is already in the playlist.");
      return;
    }
    try {
      await updatePlaylist(playlist.id, {
        songIds: [...playlist.songIds, songId],
      });
      Alert.alert("Added!", `Added to "${playlist.name}"`);
      onClose();
    } catch {
      Alert.alert("Error", "Could not add song to playlist.");
    }
  };

  const handleCreate = async () => {
    const name = newName.trim();
    if (!name || !user) return;
    try {
      const plId = await createPlaylist({
        name,
        userId: user.id,
        songIds: [songId],
        isPublic: false,
      });
      Alert.alert("Created!", `"${name}" created with this song.`);
      setNewName("");
      setShowCreate(false);
      onClose();
    } catch {
      Alert.alert("Error", "Could not create playlist.");
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 justify-end"
        style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        onPress={onClose}
      >
        <Pressable
          className="max-h-[70%] rounded-t-3xl bg-[#282828] px-5 pb-8 pt-4"
          onPress={() => {}}
        >
          {/* Handle */}
          <View className="mb-4 h-1 w-10 self-center rounded-full bg-[#535353]" />

          <Text className="mb-4 text-lg font-bold text-white">
            Add to Playlist
          </Text>

          {/* New playlist row */}
          {showCreate ? (
            <View className="mb-4 flex-row items-center">
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="Playlist name"
                placeholderTextColor="#535353"
                autoFocus
                className="mr-3 flex-1 rounded-lg bg-[#1E1E1E] px-4 py-2.5 text-sm text-white"
              />
              <Pressable
                onPress={handleCreate}
                disabled={!newName.trim()}
                className="rounded-full px-4 py-2.5"
                style={{
                  backgroundColor: newName.trim() ? "#1DB954" : "#535353",
                }}
              >
                <Text className="text-sm font-bold text-black">Add</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => setShowCreate(true)}
              className="mb-3 flex-row items-center rounded-lg py-2"
            >
              <View className="h-11 w-11 items-center justify-center rounded bg-[#1E1E1E]">
                <Ionicons name="add" size={24} color="#B3B3B3" />
              </View>
              <Text className="ml-3 text-base font-semibold text-white">
                New Playlist
              </Text>
            </Pressable>
          )}

          {loading ? (
            <ActivityIndicator color="#1DB954" className="mt-4" />
          ) : (
            <FlatList
              data={playlists}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => handleAdd(item)}
                  className="flex-row items-center py-3"
                >
                  <View className="h-11 w-11 items-center justify-center rounded bg-[#1E1E1E]">
                    <Ionicons
                      name="musical-notes"
                      size={18}
                      color="#535353"
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="text-[15px] font-medium text-white">
                      {item.name}
                    </Text>
                    <Text className="text-xs text-[#B3B3B3]">
                      {item.songIds.length} song
                      {item.songIds.length !== 1 ? "s" : ""}
                    </Text>
                  </View>
                  {item.songIds.includes(songId) && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#1DB954"
                    />
                  )}
                </Pressable>
              )}
              ListEmptyComponent={
                <Text className="mt-4 text-center text-sm text-[#B3B3B3]">
                  No playlists yet
                </Text>
              }
            />
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
