import { useAuth } from "@/contexts/auth-context";
import { createSong } from "@/lib/firestore";
import { uploadFile } from "@/lib/storage";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    ScrollView,
    Text,
    TextInput
} from "react-native";

export default function Upload() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioName, setAudioName] = useState<string | null>(null);
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickAudio = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets[0]) {
        setAudioUri(result.assets[0].uri);
        setAudioName(result.assets[0].name);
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
    console.log('[Upload] handleUpload called. user:', !!user, 'title:', title, 'audioUri:', !!audioUri);
    if (!user || !title.trim() || !audioUri) {
      Alert.alert("Missing fields", "Please add a title and audio file.");
      return;
    }

    try {
      setUploading(true);
      const ts = Date.now();

      console.log('[Upload] Starting audio upload...');
      const audioUrl = await uploadFile(
        `songs/${user.id}/${ts}_audio`,
        audioUri
      );
      console.log('[Upload] Audio uploaded');

      let coverUrl = "";
      if (coverUri) {
        console.log('[Upload] Starting cover upload...');
        coverUrl = await uploadFile(
          `covers/${user.id}/${ts}_cover`,
          coverUri
        );
        console.log('[Upload] Cover uploaded');
      }

      console.log('[Upload] Creating song doc...');
      await createSong({
        title: title.trim(),
        artistId: user.id,
        artistName: user.name,
        audioUrl,
        coverUrl,
        duration: 0,
        status: "pending",
      });
      console.log('[Upload] Song created!');

      Alert.alert("Success!", "Your song has been submitted for review.");
      setTitle("");
      setAudioUri(null);
      setAudioName(null);
      setCoverUri(null);
    } catch (error: any) {
      console.log('[Upload] Error:', error.code, error.message);
      Alert.alert("Upload failed", error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#121212] px-6 pt-14">
      <Text className="text-2xl font-bold text-white">Upload Song</Text>

      {/* Title */}
      <Text className="mt-6 text-sm font-medium text-[#B3B3B3]">
        Song Title
      </Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Enter song title"
        placeholderTextColor="#727272"
        className="mt-2 rounded-xl border border-[#333] bg-[#1E1E1E] px-4 py-3 text-base text-white"
      />

      {/* Audio */}
      <Text className="mt-6 text-sm font-medium text-[#B3B3B3]">
        Audio File
      </Text>
      <Pressable
        onPress={pickAudio}
        className="mt-2 flex-row items-center rounded-xl border border-dashed border-[#333] bg-[#1E1E1E] px-4 py-4"
      >
        <Ionicons name="musical-note" size={24} color="#B3B3B3" />
        <Text className="ml-3 flex-1 text-sm text-[#B3B3B3]" numberOfLines={1}>
          {audioName ?? "Tap to select audio file"}
        </Text>
        {audioUri && <Ionicons name="checkmark-circle" size={20} color="#1DB954" />}
      </Pressable>

      {/* Cover Image */}
      <Text className="mt-6 text-sm font-medium text-[#B3B3B3]">
        Cover Image (optional)
      </Text>
      <Pressable
        onPress={pickCover}
        className="mt-2 h-40 w-40 items-center justify-center self-center overflow-hidden rounded-2xl border border-dashed border-[#333] bg-[#1E1E1E]"
      >
        {coverUri ? (
          <Image source={{ uri: coverUri }} className="h-full w-full" />
        ) : (
          <>
            <Ionicons name="image-outline" size={32} color="#B3B3B3" />
            <Text className="mt-2 text-xs text-[#727272]">Tap to add</Text>
          </>
        )}
      </Pressable>

      {/* Submit */}
      <Pressable
        onPress={handleUpload}
        disabled={uploading}
        className="mb-10 mt-8 w-full items-center rounded-full bg-[#1DB954] py-4"
      >
        {uploading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text className="text-base font-bold text-white">
            Submit for Review
          </Text>
        )}
      </Pressable>
    </ScrollView>
  );
}
