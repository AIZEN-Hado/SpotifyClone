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
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    FlatList,
    Modal,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SIDEBAR_WIDTH = SCREEN_WIDTH * 0.75;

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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Animated values
  const sidebarAnim = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;
  const pressedItems = useRef<Record<string, Animated.Value>>({}).current;

  const getItemScale = (id: string) => {
    if (!pressedItems[id]) pressedItems[id] = new Animated.Value(1);
    return pressedItems[id];
  };

  const animatePressIn = (id: string) => {
    Animated.spring(getItemScale(id), {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const animatePressOut = (id: string) => {
    Animated.spring(getItemScale(id), {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const openSidebar = () => {
    setSidebarOpen(true);
    Animated.parallel([
      Animated.spring(sidebarAnim, {
        toValue: 0,
        useNativeDriver: true,
        speed: 14,
        bounciness: 2,
      }),
      Animated.timing(overlayAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeSidebar = () => {
    Animated.parallel([
      Animated.spring(sidebarAnim, {
        toValue: -SIDEBAR_WIDTH,
        useNativeDriver: true,
        speed: 14,
        bounciness: 2,
      }),
      Animated.timing(overlayAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => setSidebarOpen(false));
  };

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

  const tabs: { key: Tab; label: string; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }[] = [
    { key: "playlists", label: "Playlists", icon: "list-outline", activeIcon: "list" },
    { key: "liked", label: "Liked", icon: "heart-outline", activeIcon: "heart" },
    { key: "recent", label: "Recent", icon: "time-outline", activeIcon: "time" },
  ];

  const activeSongs =
    activeTab === "liked"
      ? likedSongs
      : activeTab === "recent"
        ? recentSongs.length > 0
          ? recentSongs
          : recentlyPlayed
        : [];

  const sidebarMenuItems: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }[] = [
    { icon: "heart", label: `Liked Songs (${likedSongs.length})`, onPress: () => { setActiveTab("liked"); closeSidebar(); } },
    { icon: "list", label: `Playlists (${playlists.length})`, onPress: () => { setActiveTab("playlists"); closeSidebar(); } },
    { icon: "time", label: "Recently Played", onPress: () => { setActiveTab("recent"); closeSidebar(); } },
    { icon: "add-circle", label: "Create Playlist", onPress: () => { closeSidebar(); setTimeout(() => setShowCreateModal(true), 300); } },
  ];

  return (
    <View className="flex-1 bg-[#121212]">
      {/* Header - iOS style */}
      <View
        className="flex-row items-center justify-between px-5 pt-14 pb-3"
        style={{ backgroundColor: "rgba(18,18,18,0.97)" }}
      >
        <Pressable onPress={openSidebar} hitSlop={12}>
          <Ionicons name="menu" size={26} color="#FFFFFF" />
        </Pressable>
        <Text className="text-xl font-extrabold tracking-wide text-white">
          Your Library
        </Text>
        <Pressable onPress={() => setShowCreateModal(true)} hitSlop={12}>
          <Ionicons name="add-circle-outline" size={26} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Filter Tabs - iOS capsule style */}
      <View className="px-4 pb-3 pt-1">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                className="flex-row items-center rounded-full px-4 py-2"
                style={{
                  backgroundColor: isActive ? "#1DB954" : "rgba(255,255,255,0.07)",
                  borderWidth: isActive ? 0 : 1,
                  borderColor: "rgba(255,255,255,0.1)",
                }}
              >
                <Ionicons
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={15}
                  color={isActive ? "#000" : "#B3B3B3"}
                />
                <Text
                  className={`ml-1.5 text-[13px] font-bold ${
                    isActive ? "text-black" : "text-[#B3B3B3]"
                  }`}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Sort / info bar */}
      <View className="flex-row items-center justify-between px-5 pb-2">
        <Text className="text-xs font-medium text-[#727272]">
          {activeTab === "playlists"
            ? `${playlists.length} playlist${playlists.length !== 1 ? "s" : ""}`
            : activeTab === "liked"
              ? `${likedSongs.length} song${likedSongs.length !== 1 ? "s" : ""}`
              : `${(recentSongs.length || recentlyPlayed.length)} song${(recentSongs.length || recentlyPlayed.length) !== 1 ? "s" : ""}`}
        </Text>
        <Ionicons name="swap-vertical" size={16} color="#727272" />
      </View>

      {activeTab === "playlists" ? (
        <FlatList
          data={playlists}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 140, paddingTop: 4 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1DB954" />
          }
          ListHeaderComponent={
            <View className="px-4">
              {/* Liked Songs shortcut */}
              <Animated.View style={{ transform: [{ scale: getItemScale("liked-shortcut") }] }}>
                <Pressable
                  onPress={() => setActiveTab("liked")}
                  onPressIn={() => animatePressIn("liked-shortcut")}
                  onPressOut={() => animatePressOut("liked-shortcut")}
                  className="mb-3 flex-row items-center rounded-2xl p-3.5"
                  style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                >
                  <View
                    className="h-14 w-14 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: "#450AF5",
                      shadowColor: "#450AF5",
                      shadowOffset: { width: 0, height: 3 },
                      shadowOpacity: 0.4,
                      shadowRadius: 8,
                      elevation: 6,
                    }}
                  >
                    <Ionicons name="heart" size={26} color="#FFFFFF" />
                  </View>
                  <View className="ml-4 flex-1">
                    <Text className="text-base font-bold text-white">
                      Liked Songs
                    </Text>
                    <Text className="mt-0.5 text-[13px] text-[#727272]">
                      {likedSongs.length} song{likedSongs.length !== 1 ? "s" : ""} · Made for you
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#727272" />
                </Pressable>
              </Animated.View>

              {/* Create playlist button */}
              <Animated.View style={{ transform: [{ scale: getItemScale("create-pl") }] }}>
                <Pressable
                  onPress={() => setShowCreateModal(true)}
                  onPressIn={() => animatePressIn("create-pl")}
                  onPressOut={() => animatePressOut("create-pl")}
                  className="mb-4 flex-row items-center rounded-2xl p-3.5"
                  style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                >
                  <View
                    className="h-14 w-14 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                  >
                    <Ionicons name="add" size={30} color="#1DB954" />
                  </View>
                  <Text className="ml-4 text-base font-semibold text-white">
                    Create New Playlist
                  </Text>
                </Pressable>
              </Animated.View>

              {playlists.length > 0 && (
                <Text className="mb-2 mt-1 px-1 text-xs font-bold uppercase tracking-widest text-[#727272]">
                  Your Playlists
                </Text>
              )}
            </View>
          }
          ListEmptyComponent={
            <View className="mt-12 items-center px-10">
              <View
                className="h-20 w-20 items-center justify-center rounded-full"
                style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
              >
                <Ionicons name="musical-notes-outline" size={40} color="#535353" />
              </View>
              <Text className="mt-4 text-center text-base font-semibold text-white">
                Create your first playlist
              </Text>
              <Text className="mt-1 text-center text-sm text-[#727272]">
                It&apos;s easy, we&apos;ll help you
              </Text>
              <Pressable
                onPress={() => setShowCreateModal(true)}
                className="mt-5 rounded-full bg-[#1DB954] px-8 py-3"
              >
                <Text className="text-sm font-bold text-black">Create Playlist</Text>
              </Pressable>
            </View>
          }
          renderItem={({ item }) => (
            <Animated.View style={{ transform: [{ scale: getItemScale(item.id) }] }}>
              <Pressable
                onPress={() =>
                  router.push(`/(listener)/playlist/${item.id}` as any)
                }
                onPressIn={() => animatePressIn(item.id)}
                onPressOut={() => animatePressOut(item.id)}
                className="mx-4 mb-1 flex-row items-center rounded-2xl px-3.5 py-3"
                style={{ backgroundColor: "rgba(255,255,255,0.03)" }}
              >
                <View
                  className="h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                >
                  <Ionicons name="musical-notes" size={22} color="#B3B3B3" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-[15px] font-semibold text-white">
                    {item.name}
                  </Text>
                  <Text className="mt-0.5 text-[12px] text-[#727272]">
                    Playlist · {item.songIds.length} song{item.songIds.length !== 1 ? "s" : ""}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#535353" />
              </Pressable>
            </Animated.View>
          )}
        />
      ) : (
        <FlatList
          data={activeSongs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 140, paddingTop: 4 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1DB954" />
          }
          ListEmptyComponent={
            <View className="mt-20 items-center px-10">
              <View
                className="h-20 w-20 items-center justify-center rounded-full"
                style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
              >
                <Ionicons
                  name={activeTab === "liked" ? "heart-outline" : "time-outline"}
                  size={40}
                  color="#535353"
                />
              </View>
              <Text className="mt-4 text-center text-base font-semibold text-white">
                {activeTab === "liked"
                  ? "Songs you like will appear here"
                  : "Songs you've played will appear here"}
              </Text>
              <Text className="mt-1 text-center text-sm text-[#727272]">
                {activeTab === "liked"
                  ? "Tap the heart on any song to save it"
                  : "Start listening to build your history"}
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

      {/* Animated Sidebar Overlay */}
      {sidebarOpen && (
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.6)",
            opacity: overlayAnim,
            zIndex: 50,
          }}
        >
          <Pressable style={{ flex: 1 }} onPress={closeSidebar} />
        </Animated.View>
      )}

      {/* Animated Sidebar */}
      {sidebarOpen && (
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            width: SIDEBAR_WIDTH,
            backgroundColor: "#1a1a1a",
            zIndex: 51,
            transform: [{ translateX: sidebarAnim }],
            borderTopRightRadius: 24,
            borderBottomRightRadius: 24,
            shadowColor: "#000",
            shadowOffset: { width: 4, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 16,
            elevation: 20,
          }}
        >
          {/* Sidebar Header */}
          <View className="px-5 pt-16 pb-6" style={{ backgroundColor: "rgba(29,185,84,0.08)" }}>
            <View className="flex-row items-center justify-between">
              <Text className="text-2xl font-extrabold text-white">Library</Text>
              <Pressable onPress={closeSidebar} hitSlop={12}>
                <Ionicons name="close-circle" size={28} color="#727272" />
              </Pressable>
            </View>
            {user?.name && (
              <Text className="mt-1 text-sm text-[#727272]">{user.name}</Text>
            )}
          </View>

          {/* Sidebar Menu */}
          <View className="mt-4 px-3">
            {sidebarMenuItems.map((item, idx) => (
              <Pressable
                key={idx}
                onPress={item.onPress}
                className="mb-1 flex-row items-center rounded-2xl px-4 py-4"
                style={({ pressed }) => ({
                  backgroundColor: pressed ? "rgba(255,255,255,0.08)" : "transparent",
                })}
              >
                <View
                  className="h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
                >
                  <Ionicons name={item.icon} size={20} color="#1DB954" />
                </View>
                <Text className="ml-3 flex-1 text-[15px] font-semibold text-white">
                  {item.label}
                </Text>
                <Ionicons name="chevron-forward" size={16} color="#535353" />
              </Pressable>
            ))}
          </View>

          {/* Sidebar Footer */}
          <View className="absolute bottom-10 left-0 right-0 items-center px-5">
            <View className="h-px w-full" style={{ backgroundColor: "rgba(255,255,255,0.06)" }} />
            <Pressable
              onPress={() => { closeSidebar(); router.push("/(listener)/(tabs)/profile" as any); }}
              className="mt-4 flex-row items-center"
            >
              <Ionicons name="settings-outline" size={18} color="#727272" />
              <Text className="ml-2 text-sm text-[#727272]">Settings</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {/* Create Playlist Modal - iOS style */}
      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <Pressable
          className="flex-1 justify-end"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onPress={() => setShowCreateModal(false)}
        >
          <Pressable
            className="rounded-t-3xl bg-[#1E1E1E] px-6 pb-10 pt-4"
            onPress={() => {}}
          >
            {/* Drag indicator */}
            <View className="mb-4 self-center">
              <View
                className="h-1 w-10 rounded-full"
                style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
              />
            </View>

            <Text className="text-xl font-extrabold text-white">
              New Playlist
            </Text>
            <Text className="mt-1 text-sm text-[#727272]">
              Give your playlist a name
            </Text>
            <TextInput
              value={newPlaylistName}
              onChangeText={setNewPlaylistName}
              placeholder="My awesome playlist..."
              placeholderTextColor="#535353"
              autoFocus
              className="mt-5 rounded-2xl px-5 py-4 text-base text-white"
              style={{
                backgroundColor: "rgba(255,255,255,0.06)",
                borderWidth: 1,
                borderColor: newPlaylistName.trim()
                  ? "rgba(29,185,84,0.4)"
                  : "rgba(255,255,255,0.08)",
              }}
            />
            <View className="mt-6 flex-row justify-end gap-3">
              <Pressable
                onPress={() => {
                  setNewPlaylistName("");
                  setShowCreateModal(false);
                }}
                className="rounded-full px-6 py-3"
                style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
              >
                <Text className="text-sm font-semibold text-white">
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleCreatePlaylist}
                disabled={!newPlaylistName.trim()}
                className="rounded-full px-6 py-3"
                style={{
                  backgroundColor: newPlaylistName.trim()
                    ? "#1DB954"
                    : "#535353",
                  shadowColor: newPlaylistName.trim() ? "#1DB954" : "transparent",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 6,
                  elevation: 4,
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
