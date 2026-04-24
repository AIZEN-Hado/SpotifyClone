import { AnimatedTabButton } from "@/components/animated-tab-button";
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
            tabBarStyle: {
              backgroundColor: "rgba(18, 18, 18, 0.95)",
              borderTopWidth: 0,
              elevation: 0,
              height: 60,
              paddingBottom: 8,
              paddingTop: 8,
            },
            tabBarActiveTintColor: "#1DB954",
            tabBarInactiveTintColor: "#727272",
            tabBarLabelStyle: { fontSize: 10, fontWeight: "700", letterSpacing: 0.3 },
            tabBarButton: (props) => <AnimatedTabButton {...props} />,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: "Dashboard",
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? "grid" : "grid-outline"}
                  size={24}
                  color={color}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="analytics"
            options={{
              title: "Analytics",
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? "analytics" : "analytics-outline"}
                  size={24}
                  color={color}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="songs"
            options={{
              title: "Songs",
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? "musical-notes" : "musical-notes-outline"}
                  size={24}
                  color={color}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="users"
            options={{
              title: "Users",
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? "people" : "people-outline"}
                  size={24}
                  color={color}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: "Profile",
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? "person" : "person-outline"}
                  size={24}
                  color={color}
                />
              ),
            }}
          />
        </Tabs>
        <View style={{ position: "absolute", bottom: 60, left: 0, right: 0 }}>
          <MiniPlayer />
        </View>
      </View>
    </RoleGuard>
  );
}
