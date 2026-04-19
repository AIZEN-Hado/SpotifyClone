import { SELECTABLE_ROLES } from "@/constants/roles";
import { useAuth } from "@/contexts/auth-context";
import { createUser } from "@/lib/auth";
import type { Role } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { Redirect } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    Text,
    View,
} from "react-native";

const ROLE_META: Record<
  string,
  { icon: keyof typeof Ionicons.glyphMap; desc: string; color: string }
> = {
  listener: {
    icon: "headset",
    desc: "Discover and listen to music from amazing artists",
    color: "#1DB954",
  },
  artist: {
    icon: "mic",
    desc: "Upload your tracks and share your music with the world",
    color: "#4A90D9",
  },
};

export default function RoleSelect() {
  const { firebaseUser, user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Role | null>(null);

  // Redirect once user has a role after selection
  if (user?.role) {
    const routes: Record<string, string> = {
      admin: "/(admin)/(tabs)",
      artist: "/(artist)/(tabs)",
      listener: "/(listener)/(tabs)",
    };
    return <Redirect href={(routes[user.role] ?? routes.listener) as any} />;
  }

  const handleSelect = async (role: Role) => {
    if (!firebaseUser) return;
    try {
      setSelected(role);
      setLoading(true);
      await createUser(firebaseUser.uid, {
        name: firebaseUser.displayName ?? "",
        email: firebaseUser.email ?? "",
        photoUrl: firebaseUser.photoURL ?? "",
        role,
      });
      await refreshUser();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
      setSelected(null);
    }
  };

  return (
    <View className="flex-1 bg-[#121212] px-6">
      <View className="pt-20">
        <Text className="text-3xl font-bold text-white">
          Choose your{"\n"}experience
        </Text>
        <Text className="mt-3 text-base text-[#B3B3B3]">
          You can always change this later in settings.
        </Text>
      </View>

      <View className="mt-10 gap-4">
        {SELECTABLE_ROLES.map(({ label, value }) => {
          const meta = ROLE_META[value];
          const isSelecting = selected === value && loading;
          return (
            <Pressable
              key={value}
              onPress={() => handleSelect(value)}
              disabled={loading}
              className="flex-row items-center rounded-2xl bg-[#1E1E1E] p-5"
              style={
                isSelecting
                  ? { borderWidth: 1.5, borderColor: meta?.color }
                  : { borderWidth: 1.5, borderColor: "transparent" }
              }
            >
              <View
                className="h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: (meta?.color ?? "#1DB954") + "20" }}
              >
                {isSelecting ? (
                  <ActivityIndicator color={meta?.color} />
                ) : (
                  <Ionicons
                    name={meta?.icon ?? "person"}
                    size={26}
                    color={meta?.color ?? "#1DB954"}
                  />
                )}
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-lg font-bold text-white">{label}</Text>
                <Text className="mt-1 text-sm text-[#B3B3B3]">
                  {meta?.desc}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#535353" />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
