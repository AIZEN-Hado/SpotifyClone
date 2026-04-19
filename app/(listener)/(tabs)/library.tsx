import { SongCard } from "@/components/songs/song-card";
import { useAuth } from "@/contexts/auth-context";
import { usePlayer } from "@/contexts/player-context";
import {
    createPlaylist,
    getRecentlyPlayed,
    getSongsByIds,
    getUserFavorites,
    getUserPlaylists,
} from "@/lib/firestore";
import type { Playlist, Song } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";

type Tab = "playlists" | "liked" | "recent";

export default function Library() {
  const { user } = useAuth();
  const router = useRouter();
  const { recentlyPlayed } = usePlayer();
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [recentSongs, setRecentSongs] = useState<Song[]>([]);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("playlists");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [favList, pls, recent] = await Promise.all([
        getUserFavorites(user.id),
        getUserPlaylists(user.id),
        getRecentlyPlayed(user.id),
      ]);
      const ids = favList.map((f) => f.songId);
      setFavIds(new Set(ids));
      const songList = await getSongsByIds(ids);
      setLikedSongs(songList);
      setPlaylists(pls);
      setRecentSongs(recent);
    } catch {}
  }, [user]);

  useEffect(() => {
    fetchData().finally(() => setLoading(false));
  }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleFavoriteToggle = (songId: string, isFav: boolean) => {
    if (!isFav) {
      setLikedSongs((prev) => prev.filter((s) => s.id !== songId));
    }
    setFavIds((prev) => {
      const next = new Set(prev);
      if (isFav) next.add(songId);
      else next.delete(songId);
      return next;
    });
  };

  const handleCreatePlaylist = async () => {
    const name = newPlaylistName.trim();
    if (!name || !user) return;
    try {
      const plId = await createPlaylist({
        name,
        userId: user.id,
        songIds: [],
        isPublic: false,
      });
      setPlaylists((prev) => [
        {
          id: plId,
          name,
          userId: user.id,
          songIds: [],
          isPublic: false,
        } as Playlist,
        ...prev,
      ]);
    } catch {}
    setNewPlaylistName("");
    setShowCreateModal(false);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "playlists", label: "Playlists" },
    { key: "liked", label: "Liked" },
    { key: "recent", label: "Recent" },
  ];

  const activeSongs =
    activeTab === "liked"
      ? likedSongs
      : activeTab === "recent"
        ? recentSongs.length > 0
          ? recentSongs
          : recentlyPlayed
        : [];

  return (
    <View className="flex-1 bg-[#121212]">
      {/* Header */}
      <View className="px-5 pt-14 pb-2">
        <Text className="text-2xl font-bold text-white">Your Library</Text>
      </View>

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="px-4"
        contentContainerStyle={{ paddingRight: 16 }}
      >
        {tabs.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            className={`mr-2 rounded-full px-4 py-1.5 ${
              activeTab === tab.key ? "bg-[#1DB954]" : "bg-[#282828]"
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                activeTab === tab.key ? "text-black" : "text-white"
              }`}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {activeTab === "playlists" ? (
        <FlatList
          data={playlists}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 140, paddingTop: 12 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1DB954" />
          }
          ListHeaderComponent={
            <View className="px-3">
              {/* Liked Songs shortcut */}
              <Pressable
                onPress={() => setActiveTab("liked")}
                className="mb-3 flex-row items-center rounded-lg bg-[#1E1E1E] p-3"
              >
                <View
                  className="h-12 w-12 items-center justify-center rounded"
                  style={{ backgroundColor: "#450AF5" }}
                >
                  <Ionicons name="heart" size={24} color="#FFFFFF" />
                </View>
                <View className="ml-3">
                  <Text className="text-base font-bold text-white">
                    Liked Songs
                  </Text>
                  <Text className="text-sm text-[#B3B3B3]">
                    {likedSongs.length} song{likedSongs.length !== 1 ? "s" : ""}
                  </Text>
                </View>
              </Pressable>

              {/* Create playlist button */}
              <Pressable
                onPress={() => setShowCreateModal(true)}
                className="mb-4 flex-row items-center rounded-lg py-2"
              >
                <View className="h-12 w-12 items-center justify-center rounded bg-[#282828]">
                  <Ionicons name="add" size={28} color="#B3B3B3" />
                </View>
                <Text className="ml-3 text-base font-semibold text-white">
                  Create Playlist
                </Text>
              </Pressable>
            </View>
          }
          ListEmptyComponent={
            <View className="mt-8 items-center">
              <Text className="text-base text-[#B3B3B3]">
                No playlists yet
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                router.push(`/(listener)/playlist/${item.id}` as any)
              }
              className="mx-3 mb-1 flex-row items-center rounded-lg py-2"
            >
              <View className="h-12 w-12 items-center justify-center rounded bg-[#282828]">
                <Ionicons name="musical-notes" size={20} color="#535353" />
              </View>
              <View className="ml-3">
                <Text className="text-[15px] font-medium text-white">
                  {item.name}
                </Text>
                <Text className="text-[13px] text-[#B3B3B3]">
                  Playlist · {item.songIds.length} songs
                </Text>
              </View>
            </Pressable>
          )}
        />
      ) : (
        <FlatList
          data={activeSongs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 140, paddingTop: 12 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1DB954" />
          }
          ListEmptyComponent={
            <View className="mt-20 items-center px-10">
              <Ionicons
                name={activeTab === "liked" ? "heart-outline" : "time-outline"}
                size={64}
                color="#535353"
              />
              <Text className="mt-4 text-center text-base font-semibold text-white">
                {activeTab === "liked"
                  ? "Songs you like will appear here"
                  : "Songs you've played will appear here"}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="px-3">
              <SongCard
                song={item}
                songs={activeSongs}
                isFavorite={favIds.has(item.id)}
                onFavoriteToggle={handleFavoriteToggle}
              />
            </View>
          )}
        />
      )}

      {/* Create Playlist Modal */}
      <Modal
        visible={showCreateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <Pressable
          className="flex-1 items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
          onPress={() => setShowCreateModal(false)}
        >
          <Pressable
            className="mx-8 w-[85%] rounded-2xl bg-[#282828] p-6"
            onPress={() => {}}
          >
            <Text className="text-lg font-bold text-white">New Playlist</Text>
            <Text className="mt-1 text-sm text-[#B3B3B3]">
              Enter a name for your playlist
            </Text>
            <TextInput
              value={newPlaylistName}
              onChangeText={setNewPlaylistName}
              placeholder="Playlist name"
              placeholderTextColor="#535353"
              autoFocus
              className="mt-4 rounded-lg bg-[#1E1E1E] px-4 py-3 text-base text-white"
            />
            <View className="mt-5 flex-row justify-end">
              <Pressable
                onPress={() => {
                  setNewPlaylistName("");
                  setShowCreateModal(false);
                }}
                className="rounded-full px-5 py-2.5"
              >
                <Text className="text-sm font-semibold text-white">
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleCreatePlaylist}
                disabled={!newPlaylistName.trim()}
                className="ml-2 rounded-full px-5 py-2.5"
                style={{
                  backgroundColor: newPlaylistName.trim()
                    ? "#1DB954"
                    : "#535353",
                }}
              >
                <Text className="text-sm font-bold text-black">Create</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
