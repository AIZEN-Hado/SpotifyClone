import { SongCard } from "@/components/songs/song-card";
import { useAuth } from "@/contexts/auth-context";
import {
    getUserFavorites,
    searchArtists,
    searchSongs,
} from "@/lib/firestore";
import type { Song, User } from "@/types";
import { GENRES } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";

const GENRE_COLORS = [
  "#E13300", "#1DB954", "#8400E7", "#E8115B", "#148A08",
  "#503750", "#DC148C", "#056952", "#E91429", "#8D67AB",
  "#1E3264", "#477D95", "#E1118B", "#509BF5", "#BA5D07",
  "#D84000", "#608108", "#7358FF",
];

export default function Search() {
  const { user } = useAuth();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [songResults, setSongResults] = useState<Song[]>([]);
  const [artistResults, setArtistResults] = useState<User[]>([]);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (user) {
      getUserFavorites(user.id).then((favs) =>
        setFavIds(new Set(favs.map((f) => f.songId)))
      );
    }
  }, [user]);

  const doSearch = useCallback(
    async (q: string) => {
      if (!q.trim()) {
        setSongResults([]);
        setArtistResults([]);
        setHasSearched(false);
        return;
      }
      setSearching(true);
      try {
        const [songs, artists] = await Promise.all([
          searchSongs(q),
          searchArtists(q),
        ]);
        setSongResults(songs);
        setArtistResults(artists);
        setHasSearched(true);
      } catch {
        // ignore
      }
      setSearching(false);
    },
    []
  );

  const onChangeText = (text: string) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(text), 400);
  };

  const handleFavoriteToggle = (songId: string, isFav: boolean) => {
    setFavIds((prev) => {
      const next = new Set(prev);
      if (isFav) next.add(songId);
      else next.delete(songId);
      return next;
    });
  };

  const showResults = hasSearched || query.trim().length > 0;

  return (
    <View className="flex-1 bg-[#121212]">
      {/* Header */}
      <View className="px-5 pt-14 pb-4">
        <Text className="text-3xl font-extrabold text-white">Search</Text>
        <View
          className="mt-4 flex-row items-center rounded-xl bg-[#2A2A2A] px-4 py-3"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Ionicons name="search" size={20} color="#B3B3B3" />
          <TextInput
            className="ml-3 flex-1 text-base text-white"
            placeholder="Songs, artists, or genres"
            placeholderTextColor="#727272"
            value={query}
            onChangeText={onChangeText}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => { setQuery(""); doSearch(""); }}>
              <Ionicons name="close-circle" size={20} color="#727272" />
            </Pressable>
          )}
        </View>
      </View>

      {searching && (
        <ActivityIndicator size="small" color="#1DB954" style={{ marginTop: 12 }} />
      )}

      {showResults ? (
        <FlatList
          key="search-results"
          data={songResults}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 140, paddingHorizontal: 12 }}
          ListHeaderComponent={
            <>
              {artistResults.length > 0 && (
                <View className="mb-4 px-2">
                  <Text className="mb-2 text-xl font-extrabold text-white">Artists</Text>
                  {artistResults.map((a) => (
                    <Pressable
                      key={a.id}
                      onPress={() =>
                        router.push(`/(listener)/artist/${a.id}` as any)
                      }
                      className="mb-2 flex-row items-center rounded-xl py-2.5"
                    >
                      {a.photoUrl ? (
                        <Image
                          source={{ uri: a.photoUrl }}
                          className="h-14 w-14 rounded-full"
                          style={{ borderWidth: 2, borderColor: "rgba(255,255,255,0.1)" }}
                        />
                      ) : (
                        <View className="h-14 w-14 items-center justify-center rounded-full bg-[#282828]">
                          <Ionicons name="person" size={22} color="#535353" />
                        </View>
                      )}
                      <View className="ml-3">
                        <Text className="text-[15px] font-bold text-white">
                          {a.name}
                        </Text>
                        <Text className="text-[13px] text-[#B3B3B3]">Artist</Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              )}
              {songResults.length > 0 && (
                <Text className="mb-1 px-2 text-xl font-extrabold text-white">
                  Songs
                </Text>
              )}
            </>
          }
          ListEmptyComponent={
            hasSearched && !searching ? (
              <View className="mt-16 items-center">
                <Text className="text-base text-[#B3B3B3]">
                  No results found for "{query}"
                </Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <SongCard
              song={item}
              songs={songResults}
              isFavorite={favIds.has(item.id)}
              onFavoriteToggle={handleFavoriteToggle}
            />
          )}
        />
      ) : (
        <FlatList
          key="genre-grid"
          data={GENRES}
          keyExtractor={(item) => item}
          numColumns={2}
          contentContainerStyle={{ paddingBottom: 140, paddingHorizontal: 12 }}
          ListHeaderComponent={
            <Text className="mb-3 px-2 text-xl font-extrabold text-white">
              Browse All
            </Text>
          }
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => {
                setQuery(item);
                doSearch(item);
              }}
              className="m-1.5 flex-1 overflow-hidden rounded-2xl"
              style={{
                minHeight: 110,
                shadowColor: GENRE_COLORS[index % GENRE_COLORS.length],
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 5,
              }}
            >
              <LinearGradient
                colors={[
                  GENRE_COLORS[index % GENRE_COLORS.length],
                  GENRE_COLORS[index % GENRE_COLORS.length] + "88",
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="flex-1 justify-end p-4"
                style={{ minHeight: 110 }}
              >
                <Text className="text-base font-extrabold text-white">{item}</Text>
              </LinearGradient>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}
