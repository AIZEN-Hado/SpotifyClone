import { useAuth } from "@/contexts/auth-context";
import { useRouter, type Href } from "expo-router";
import { useEffect, useRef } from "react";
import { ActivityIndicator, View } from "react-native";

const routes: Record<string, Href> = {
  admin: "/(admin)/(tabs)" as Href,
  artist: "/(artist)/(tabs)" as Href,
  listener: "/(listener)/(tabs)" as Href,
};

export default function Index() {
  const { firebaseUser, user, loading } = useAuth();
  const router = useRouter();
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (loading || hasRedirected.current) return;

    let target: Href | undefined;
    if (!firebaseUser) {
      target = "/(auth)/sign-in" as Href;
    } else if (user?.banned) {
      target = "/banned" as Href;
    } else if (!user?.role) {
      target = "/(auth)/role-select" as Href;
    } else {
      target = routes[user.role] ?? routes.listener;
    }

    if (target) {
      hasRedirected.current = true;
      router.replace(target);
    }
  }, [loading, firebaseUser, user, router]);

  return (
    <View className="flex-1 items-center justify-center bg-[#121212]">
      <ActivityIndicator size="large" color="#1DB954" />
    </View>
  );
}
