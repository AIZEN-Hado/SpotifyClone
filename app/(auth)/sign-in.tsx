import { useAuth } from "@/contexts/auth-context";
import { signInWithGoogle } from "@/lib/auth";
import { Ionicons } from "@expo/vector-icons";
import { statusCodes } from "@react-native-google-signin/google-signin";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    Text,
    View,
} from "react-native";

export default function SignIn() {
  const { firebaseUser, user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Once auth state updates after sign-in, redirect back to the auth gate
  if (firebaseUser && user?.role) {
    const routes: Record<string, string> = {
      admin: "/(admin)/(tabs)",
      artist: "/(artist)/(tabs)",
      listener: "/(listener)/(tabs)",
    };
    return <Redirect href={(routes[user.role] ?? routes.listener) as any} />;
  }
  if (firebaseUser && !user?.role) {
    return <Redirect href="/(auth)/role-select" />;
  }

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
    <LinearGradient
      colors={["#1DB954", "#191414", "#121212"]}
      locations={[0, 0.5, 1]}
      className="flex-1"
    >
      {/* Branding */}
      <View className="flex-1 items-center justify-center px-10">
        <View
          className="h-28 w-28 items-center justify-center rounded-full"
          style={{
            backgroundColor: "rgba(29,185,84,0.2)",
            shadowColor: "#1DB954",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 30,
            elevation: 20,
          }}
        >
          <Ionicons name="headset" size={56} color="#1DB954" />
        </View>
        <Text className="mt-8 text-5xl font-extrabold text-white">
          All-Ears
        </Text>
        <Text className="mt-4 text-center text-lg leading-7 text-[#B3B3B3]">
          Millions of songs.{"\n"}Free on All-Ears.
        </Text>
      </View>

      {/* Sign In Button */}
      <View className="px-8 pb-16">
        <Pressable
          onPress={handleSignIn}
          disabled={loading}
          className="w-full flex-row items-center justify-center rounded-full py-4"
          style={{
            backgroundColor: "#1DB954",
            shadowColor: "#1DB954",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.4,
            shadowRadius: 12,
            elevation: 8,
          }}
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
    </LinearGradient>
  );
}
