import { useAuth } from "@/contexts/auth-context";
import { createSong } from "@/lib/firestore";
import { uploadFile } from "@/lib/storage";
import { GENRES, type Genre } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";

export default function Upload() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState<Genre | null>(null);
  const [showGenrePicker, setShowGenrePicker] = useState(false);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioName, setAudioName] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickAudio = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setAudioUri(uri);
        setAudioName(result.assets[0].name);
        // Extract duration
        try {
          const { sound, status } = await Audio.Sound.createAsync(
            { uri },
            { shouldPlay: false }
          );
          if (status.isLoaded && status.durationMillis) {
            setAudioDuration(status.durationMillis);
          }
          await sound.unloadAsync();
        } catch {
          setAudioDuration(0);
        }
      }
    } catch {
      Alert.alert("Error", "Could not pick audio file.");
    }
  };

  const pickCover = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setCoverUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Error", "Could not pick image.");
    }
  };

  const handleUpload = async () => {
    if (!user || !title.trim() || !audioUri) {
      Alert.alert("Missing fields", "Please add a title and audio file.");
      return;
    }

    try {
      setUploading(true);
      const ts = Date.now();

      const audioUrl = await uploadFile(
        `songs/${user.id}/${ts}_audio`,
        audioUri
      );

      let coverUrl = "";
      if (coverUri) {
        coverUrl = await uploadFile(
          `covers/${user.id}/${ts}_cover`,
          coverUri
        );
      }

      await createSong({
        title: title.trim(),
        artistId: user.id,
        artistName: user.name,
        audioUrl,
        coverUrl,
        duration: audioDuration,
        genre: genre ?? undefined,
        plays: 0,
        status: "pending",
      });

      Alert.alert("Uploaded!", "Your song has been submitted for review.");
      setTitle("");
      setGenre(null);
      setAudioUri(null);
      setAudioName(null);
      setAudioDuration(0);
      setCoverUri(null);
    } catch (error: any) {
      Alert.alert("Upload failed", error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#121212]"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 140 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-5 pt-14">
          <Text className="text-2xl font-bold text-white">Upload Song</Text>
          <Text className="mt-1 text-sm text-[#B3B3B3]">
            Share your music with the world
          </Text>
        </View>

        <View className="mt-8 px-5">
          {/* Cover Image Picker */}
          <Pressable
            onPress={pickCover}
            className="mb-8 h-48 w-48 items-center justify-center self-center overflow-hidden rounded-2xl"
            style={{ backgroundColor: "#1E1E1E" }}
          >
            {coverUri ? (
              <Image source={{ uri: coverUri }} className="h-full w-full" />
            ) : (
              <View className="items-center">
                <Ionicons name="image-outline" size={40} color="#535353" />
                <Text className="mt-2 text-xs text-[#535353]">
                  Add Cover Art
                </Text>
              </View>
            )}
          </Pressable>

          {/* Song Title */}
          <Text className="text-xs font-bold uppercase tracking-widest text-[#727272]">
            Song Title
          </Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Give your song a name"
            placeholderTextColor="#535353"
            className="mt-2 border-b border-[#333] pb-3 text-lg text-white"
          />

          {/* Genre Picker */}
          <Text className="mt-8 text-xs font-bold uppercase tracking-widest text-[#727272]">
            Genre
          </Text>
          <Pressable
            onPress={() => setShowGenrePicker(!showGenrePicker)}
            className="mt-3 flex-row items-center justify-between rounded-xl bg-[#1E1E1E] p-4"
          >
            <Text
              className={`text-sm ${genre ? "text-white" : "text-[#535353]"}`}
            >
              {genre ?? "Select a genre"}
            </Text>
            <Ionicons
              name={showGenrePicker ? "chevron-up" : "chevron-down"}
              size={20}
              color="#B3B3B3"
            />
          </Pressable>
          {showGenrePicker && (
            <View className="mt-2 flex-row flex-wrap">
              {GENRES.map((g) => (
                <Pressable
                  key={g}
                  onPress={() => {
                    setGenre(g);
                    setShowGenrePicker(false);
                  }}
                  className={`mb-2 mr-2 rounded-full px-4 py-2 ${
                    genre === g ? "bg-[#1DB954]" : "bg-[#282828]"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      genre === g ? "text-black" : "text-white"
                    }`}
                  >
                    {g}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Audio File Picker */}
          <Text className="mt-8 text-xs font-bold uppercase tracking-widest text-[#727272]">
            Audio File
          </Text>
          <Pressable
            onPress={pickAudio}
            className="mt-3 flex-row items-center rounded-xl bg-[#1E1E1E] p-4"
          >
            <View
              className="h-10 w-10 items-center justify-center rounded-lg"
              style={{
                backgroundColor: audioUri
                  ? "rgba(29,185,84,0.15)"
                  : "rgba(255,255,255,0.07)",
              }}
            >
              <Ionicons
                name={audioUri ? "checkmark-circle" : "musical-note"}
                size={20}
                color={audioUri ? "#1DB954" : "#B3B3B3"}
              />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-white" numberOfLines={1}>
                {audioName ?? "Select an audio file"}
              </Text>
              <Text className="text-xs text-[#535353]">
                MP3, WAV, M4A, etc.
              </Text>
            </View>
            <Ionicons name="folder-open-outline" size={20} color="#B3B3B3" />
          </Pressable>

          {/* Upload Button */}
          <Pressable
            onPress={handleUpload}
            disabled={uploading || !title.trim() || !audioUri}
            className="mt-10 w-full items-center rounded-full py-4"
            style={{
              backgroundColor:
                !title.trim() || !audioUri ? "#535353" : "#1DB954",
              opacity: uploading ? 0.7 : 1,
            }}
          >
            {uploading ? (
              <View className="flex-row items-center">
                <ActivityIndicator color="#000" size="small" />
                <Text className="ml-2 text-base font-bold text-black">
                  Uploading...
                </Text>
              </View>
            ) : (
              <Text className="text-base font-bold text-black">
                Submit for Review
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
