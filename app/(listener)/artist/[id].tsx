import { SongCard } from "@/components/songs/song-card";
import { useAuth } from "@/contexts/auth-context";
import {
    getArtistApprovedSongs,
    getArtistProfile,
    getUserFavorites,
    isFollowing,
    toggleFollow,
} from "@/lib/firestore";
import type { Song, User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    Text,
    View,
} from "react-native";

export default function ArtistProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [artist, setArtist] = useState<User | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      const [profile, songList] = await Promise.all([
        getArtistProfile(id),
        getArtistApprovedSongs(id),
      ]);
      setArtist(profile);
      setSongs(songList);
      if (user) {
        const [favs, follows] = await Promise.all([
          getUserFavorites(user.id),
          isFollowing(user.id, id),
        ]);
        setFavIds(new Set(favs.map((f) => f.songId)));
        setFollowing(follows);
      }
    } catch {}
  }, [id, user]);

  useEffect(() => {
    fetchData().finally(() => setLoading(false));
  }, [fetchData]);

  const handleToggleFollow = async () => {
    if (!user || !id) return;
    try {
      const newState = await toggleFollow(user.id, id);
      setFollowing(newState);
      if (artist) {
        setArtist({
          ...artist,
          followerCount: (artist.followerCount ?? 0) + (newState ? 1 : -1),
        });
      }
    } catch {}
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

  if (!artist) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <Text className="text-base text-[#B3B3B3]">Artist not found</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#121212]">
      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 140 }}
        ListHeaderComponent={
          <>
            {/* Header with gradient */}
            <LinearGradient
              colors={["#1a3a2a", "#162218", "#121212"]}
              locations={[0, 0.5, 1]}
            >
              <View className="px-4 pt-12">
                <Pressable onPress={() => router.back()} hitSlop={12}>
                  <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </Pressable>
              </View>

              {/* Artist info */}
              <View className="items-center px-5 pt-6 pb-8">
                {artist.photoUrl ? (
                  <Image
                    source={{ uri: artist.photoUrl }}
                    className="h-44 w-44 rounded-full"
                    style={{
                      borderWidth: 3,
                      borderColor: "rgba(29, 185, 84, 0.3)",
                      shadowColor: "#1DB954",
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.3,
                      shadowRadius: 12,
                      elevation: 10,
                    }}
                  />
                ) : (
                  <View
                    className="h-44 w-44 items-center justify-center rounded-full bg-[#282828]"
                    style={{
                      borderWidth: 3,
                      borderColor: "rgba(29, 185, 84, 0.3)",
                    }}
                  >
                    <Ionicons name="person" size={60} color="#535353" />
                  </View>
                )}
                <Text className="mt-5 text-3xl font-extrabold text-white">
                  {artist.name}
                </Text>
                <Text className="mt-1 text-sm font-medium text-[#B3B3B3]">
                  {artist.followerCount ?? 0} followers · {songs.length} songs
                </Text>
                {artist.bio ? (
                  <Text className="mt-3 text-center text-sm leading-5 text-[#B3B3B3]">
                    {artist.bio}
                  </Text>
                ) : null}

                {/* Follow button */}
                {user?.id !== id && (
                  <Pressable
                    onPress={handleToggleFollow}
                    className={`mt-5 rounded-full px-10 py-2.5 ${
                      following
                        ? "border border-[#B3B3B3] bg-transparent"
                        : "bg-[#1DB954]"
                    }`}
                    style={
                      !following
                        ? {
                            shadowColor: "#1DB954",
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.4,
                            shadowRadius: 8,
                            elevation: 5,
                          }
                        : undefined
                    }
                  >
                    <Text
                      className={`text-sm font-bold ${
                        following ? "text-white" : "text-black"
                      }`}
                    >
                      {following ? "Following" : "Follow"}
                  </Text>
                </Pressable>
              )}
            </View>
            </LinearGradient>

            {songs.length > 0 && (
              <Text className="mb-2 px-5 text-xl font-extrabold text-white">
                Popular
              </Text>
            )}
          </>
        }
        ListEmptyComponent={
          <View className="mt-8 items-center">
            <Text className="text-base text-[#B3B3B3]">No songs yet</Text>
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
