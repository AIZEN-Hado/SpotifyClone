import { MiniPlayer } from "@/components/player/mini-player";
import { RoleGuard } from "@/components/role-guard";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";

export default function AdminLayout() {
  return (
    <RoleGuard role="admin">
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
            title: "Dashboard",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="grid" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="songs"
          options={{
            title: "Songs",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="musical-notes" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="users"
          options={{
            title: "Users",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people" size={size} color={color} />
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
