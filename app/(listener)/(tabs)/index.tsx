import { SongCard } from "@/components/songs/song-card";
import { useAuth } from "@/contexts/auth-context";
import { usePlayer } from "@/contexts/player-context";
import {
    getApprovedSongs,
    getNewReleases,
    getRecentlyPlayed,
    getTrendingSongs,
    getUserFavorites,
} from "@/lib/firestore";
import type { Song } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from "react-native";

function HorizontalSongRow({
  songs,
  allSongs,
  favIds,
  onFavoriteToggle,
}: {
  songs: Song[];
  allSongs: Song[];
  favIds: Set<string>;
  onFavoriteToggle: (id: string, fav: boolean) => void;
}) {
  const { play, currentSong, isPlaying, pause, resume } = usePlayer();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16 }}
    >
      {songs.map((song) => {
        const isActive = currentSong?.id === song.id;
        return (
          <Pressable
            key={song.id}
            onPress={async () => {
              if (isActive && isPlaying) await pause();
              else if (isActive) await resume();
              else await play(song, allSongs);
            }}
            className="mr-3"
            style={{ width: 150 }}
          >
            <View style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}>
              {song.coverUrl ? (
                <Image
                  source={{ uri: song.coverUrl }}
                  className="h-[150px] w-[150px] rounded-xl"
                />
              ) : (
                <View className="h-[150px] w-[150px] items-center justify-center rounded-xl bg-[#282828]">
                  <Ionicons name="musical-note" size={40} color="#535353" />
                </View>
              )}
              {isActive && (
                <View className="absolute bottom-2 right-2 h-7 w-7 items-center justify-center rounded-full bg-[#1DB954]"
                  style={{ shadowColor: "#1DB954", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.5, shadowRadius: 4, elevation: 4 }}>
                  <Ionicons name={isPlaying ? "pause" : "play"} size={14} color="#000" style={!isPlaying ? { marginLeft: 1 } : undefined} />
                </View>
              )}
            </View>
            <Text
              className={`mt-2 text-sm font-semibold ${isActive ? "text-[#1DB954]" : "text-white"}`}
              numberOfLines={1}
            >
              {song.title}
            </Text>
            <Text className="text-xs text-[#B3B3B3]" numberOfLines={1}>
              {song.artistName}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export default function Home() {
  const { user } = useAuth();
  const { setUserId } = usePlayer();
  const [songs, setSongs] = useState<Song[]>([]);
  const [trending, setTrending] = useState<Song[]>([]);
  const [newReleases, setNewReleases] = useState<Song[]>([]);
  const [recentSongs, setRecentSongs] = useState<Song[]>([]);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setError(false);
      const [songList, favList, trendList, newList] =
        await Promise.all([
          getApprovedSongs(),
          user ? getUserFavorites(user.id) : Promise.resolve([]),
          getTrendingSongs(10),
          getNewReleases(10),
        ]);
      setSongs(songList);
      setFavIds(new Set(favList.map((f) => f.songId)));
      setTrending(trendList);
      setNewReleases(newList);
    } catch {
      setError(true);
    }
    // Isolated so a missing Firestore rule on playHistory never kills the main fetch
    if (user) {
      try {
        const recentList = await getRecentlyPlayed(user.id);
        setRecentSongs(recentList);
      } catch {
        // silently skip recently played if unavailable
      }
    }
  }, [user]);

  useEffect(() => {
    if (user) setUserId(user.id);
    fetchData().finally(() => setLoading(false));
  }, [fetchData, user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleFavoriteToggle = (songId: string, isFav: boolean) => {
    setFavIds((prev) => {
      const next = new Set(prev);
      if (isFav) next.add(songId);
      else next.delete(songId);
      return next;
    });
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#121212]">
      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 140 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#1DB954"
          />
        }
        ListHeaderComponent={
          <View>
            {/* Greeting header with gradient */}
            <View
              className="px-5 pb-6 pt-14"
              style={{ backgroundColor: "#1a3a2a" }}
            >
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-sm font-medium text-[#B3B3B3]">
                    {getGreeting()}
                  </Text>
                  <Text className="mt-1 text-3xl font-extrabold text-white">
                    {user?.name?.split(" ")[0] ?? "there"}
                  </Text>
                </View>
                {user?.photoUrl ? (
                  <Image
                    source={{ uri: user.photoUrl }}
                    className="h-10 w-10 rounded-full"
                    style={{ borderWidth: 2, borderColor: "#1DB954" }}
                  />
                ) : (
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-[#535353]">
                    <Ionicons name="person" size={18} color="#B3B3B3" />
                  </View>
                )}
              </View>
            </View>

            {/* Recently Played */}
            {recentSongs.length > 0 && (
              <View className="mb-6">
              <View className="mb-4 flex-row items-center justify-between px-5">
                <Text className="text-xl font-extrabold text-white">
                  Recently Played
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#B3B3B3" />
              </View>
                <HorizontalSongRow
                  songs={recentSongs.slice(0, 10)}
                  allSongs={recentSongs}
                  favIds={favIds}
                  onFavoriteToggle={handleFavoriteToggle}
                />
              </View>
            )}

            {/* New Releases */}
            {newReleases.length > 0 && (
              <View className="mb-6">
              <View className="mb-4 flex-row items-center justify-between px-5">
                <Text className="text-xl font-extrabold text-white">
                  New Releases
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#B3B3B3" />
              </View>
                <HorizontalSongRow
                  songs={newReleases}
                  allSongs={newReleases}
                  favIds={favIds}
                  onFavoriteToggle={handleFavoriteToggle}
                />
              </View>
            )}

            {/* Trending */}
            {trending.length > 0 && (
              <View className="mb-6">
              <View className="mb-4 flex-row items-center justify-between px-5">
                <Text className="text-xl font-extrabold text-white">
                  Trending
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#B3B3B3" />
              </View>
                <HorizontalSongRow
                  songs={trending}
                  allSongs={trending}
                  favIds={favIds}
                  onFavoriteToggle={handleFavoriteToggle}
                />
              </View>
            )}

            {/* All Songs section header */}
            {songs.length > 0 && (
              <Text className="mb-2 px-5 text-xl font-extrabold text-white">
                All Songs
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <View className="mt-20 items-center px-10">
            <Ionicons name="musical-notes-outline" size={64} color="#535353" />
            <Text className="mt-4 text-center text-base text-[#B3B3B3]">
              {error
                ? "Couldn't load songs. Pull to retry."
                : "No songs available yet.\nCheck back soon!"}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="px-3">
            <SongCard
              song={item}
              songs={songs}
              isFavorite={favIds.has(item.id)}
              onFavoriteToggle={handleFavoriteToggle}
            />
          </View>
        )}
      />
    </View>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
