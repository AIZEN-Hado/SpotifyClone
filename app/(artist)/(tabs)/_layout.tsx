import { MiniPlayer } from "@/components/player/mini-player";
import { RoleGuard } from "@/components/role-guard";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";

export default function ArtistLayout() {
  return (
    <RoleGuard role="artist">
      <View className="flex-1 bg-[#121212]">
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: { backgroundColor: "#121212", borderTopColor: "#333" },
            tabBarActiveTintColor: "#1DB954",
            tabBarInactiveTintColor: "#B3B3B3",
          }}
        >
        <Tabs.Screen
          name="index"
          options={{
            title: "My Songs",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="musical-notes" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="upload"
          options={{
            title: "Upload",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="cloud-upload" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
        <MiniPlayer />
      </View>
    </RoleGuard>
  );
}
