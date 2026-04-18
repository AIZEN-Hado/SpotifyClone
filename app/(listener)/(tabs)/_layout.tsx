import { MiniPlayer } from "@/components/player/mini-player";
import { RoleGuard } from "@/components/role-guard";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";

export default function ListenerLayout() {
  return (
    <RoleGuard role="listener">
      <View className="flex-1 bg-[#121212]">
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: "#121212",
              borderTopWidth: 0,
              elevation: 0,
              height: 60,
              paddingBottom: 8,
              paddingTop: 8,
            },
            tabBarActiveTintColor: "#FFFFFF",
            tabBarInactiveTintColor: "#B3B3B3",
            tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: "Home",
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? "home" : "home-outline"}
                  size={24}
                  color={color}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="search"
            options={{
              title: "Search",
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? "search" : "search-outline"}
                  size={24}
                  color={color}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="library"
            options={{
              title: "Library",
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? "library" : "library-outline"}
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
