import { signInWithGoogle } from "@/lib/auth";
import { Ionicons } from "@expo/vector-icons";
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
      await signInWithGoogle();
    } catch (error: any) {
      if (error.code !== statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert("Sign-in failed", error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#121212]">
      {/* Branding */}
      <View className="flex-1 items-center justify-center px-10">
        <View
          className="h-20 w-20 items-center justify-center rounded-full"
          style={{ backgroundColor: "rgba(29,185,84,0.15)" }}
        >
          <Ionicons name="headset" size={44} color="#1DB954" />
        </View>
        <Text className="mt-6 text-4xl font-bold text-white">All-Ears</Text>
        <Text className="mt-3 text-center text-base leading-6 text-[#B3B3B3]">
          Millions of songs.{"\n"}Free on All-Ears.
        </Text>
      </View>

      {/* Sign In Button */}
      <View className="px-8 pb-16">
        <Pressable
          onPress={handleSignIn}
          disabled={loading}
          className="w-full flex-row items-center justify-center rounded-full bg-[#1DB954] py-4"
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <>
              <Ionicons name="logo-google" size={20} color="#000" />
              <Text className="ml-3 text-base font-bold text-black">
                Continue with Google
              </Text>
            </>
          )}
        </Pressable>

        <Text className="mt-6 text-center text-xs leading-5 text-[#727272]">
          By continuing, you agree to All-Ears&apos;{"\n"}Terms of Service and
          Privacy Policy.
        </Text>
      </View>
    </View>
  );
}
