import { signInWithGoogle } from "@/lib/auth";
import { statusCodes } from "@react-native-google-signin/google-signin";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    Text,
    View,
} from "react-native";

export default function SignIn() {
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    try {
      setLoading(true);
      console.log('[SignIn] Starting Google sign-in...');
      const result = await signInWithGoogle();
      console.log('[SignIn] Sign-in succeeded:', result.user?.uid);
    } catch (error: any) {
      console.log('[SignIn] Error:', error.code, error.message);
      if (error.code !== statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert("Sign-in failed", error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-[#121212] px-8">
      <Text className="text-5xl font-bold text-[#1DB954]">🎧</Text>
      <Text className="mt-4 text-3xl font-bold text-white">All-Ears</Text>
      <Text className="mt-2 text-base text-[#B3B3B3]">
        Your music, your way
      </Text>

      <Pressable
        onPress={handleSignIn}
        disabled={loading}
        className="mt-12 w-full flex-row items-center justify-center rounded-full bg-white py-4"
      >
        {loading ? (
          <ActivityIndicator color="#121212" />
        ) : (
          <Text className="text-base font-semibold text-[#121212]">
            Continue with Google
          </Text>
        )}
      </Pressable>
    </View>
  );
}
