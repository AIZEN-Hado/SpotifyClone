import { useAuth } from "@/contexts/auth-context";
import { Redirect, type Href } from "expo-router";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const { firebaseUser, user, loading } = useAuth();
  console.log('[Index] loading:', loading, 'fbUser:', !!firebaseUser, 'user:', user?.role ?? 'none');

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  if (!firebaseUser) return <Redirect href="/(auth)/sign-in" />;
  if (!user?.role) return <Redirect href="/(auth)/role-select" />;

  const routes: Record<string, Href> = {
    admin: "/(admin)/(tabs)" as Href,
    artist: "/(artist)/(tabs)" as Href,
    listener: "/(listener)/(tabs)" as Href,
  };

  return <Redirect href={routes[user.role] ?? routes.listener} />;
}
