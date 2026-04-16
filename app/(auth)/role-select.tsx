import { SELECTABLE_ROLES } from "@/constants/roles";
import { useAuth } from "@/contexts/auth-context";
import { createUser } from "@/lib/auth";
import type { Role } from "@/types";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    Text,
    View,
} from "react-native";

export default function RoleSelect() {
  const { firebaseUser, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);

  console.log('[RoleSelect] Rendered. firebaseUser:', !!firebaseUser, 'loading:', loading);

  const handleSelect = async (role: Role) => {
    console.log('[RoleSelect] handleSelect called with role:', role);
    if (!firebaseUser) {
      console.log('[RoleSelect] No firebaseUser, returning');
      return;
    }
    try {
      setLoading(true);
      console.log('[RoleSelect] Creating user doc...');
      await createUser(firebaseUser.uid, {
        name: firebaseUser.displayName ?? "",
        email: firebaseUser.email ?? "",
        photoUrl: firebaseUser.photoURL ?? "",
        role,
      });
      console.log('[RoleSelect] User doc created, refreshing...');
      await refreshUser();
      console.log('[RoleSelect] Refresh done');
    } catch (error: any) {
      console.log('[RoleSelect] Error:', error.message);
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  return (
    <View className="flex-1 items-center justify-center bg-[#121212] px-8">
      <Text className="text-3xl font-bold text-white">Who are you?</Text>
      <Text className="mt-2 text-base text-[#B3B3B3]">
        Choose how you want to use All-Ears
      </Text>

      <View className="mt-10 w-full gap-4">
        {SELECTABLE_ROLES.map(({ label, value }) => (
          <Pressable
            key={value}
            onPress={() => handleSelect(value)}
            disabled={loading}
            className="w-full items-center rounded-2xl border border-[#333] bg-[#1E1E1E] py-5"
          >
            <Text className="text-lg font-semibold text-white">{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
