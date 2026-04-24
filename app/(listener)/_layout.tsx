import { useAuth } from "@/contexts/auth-context";
import { Slot } from "expo-router";
import { ActivityIndicator, View } from "react-native";

export default function ListenerGroupLayout() {
  const { user, loading } = useAuth();

  if (loading || user?.role !== "listener") {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        {loading && <ActivityIndicator size="large" color="#1DB954" />}
      </View>
    );
  }

  return <Slot />;
}
