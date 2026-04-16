import { getAllUsers, updateUserRole } from "@/lib/firestore";
import type { Role, User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";

const ROLE_COLORS: Record<Role, string> = {
  listener: "#1DB954",
  artist: "#4A90D9",
  admin: "#FFAA00",
};

const ROLE_OPTIONS: Role[] = ["listener", "artist", "admin"];

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setError(false);
      const list = await getAllUsers();
      setUsers(list);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    fetchUsers().finally(() => setLoading(false));
  }, [fetchUsers]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  };

  const handleChangeRole = (user: User) => {
    const options = ROLE_OPTIONS.filter((r) => r !== user.role);
    Alert.alert("Change Role", `Current role: ${user.role}`, [
      ...options.map((role) => ({
        text: `Set to ${role}`,
        onPress: async () => {
          try {
            await updateUserRole(user.id, role);
            setUsers((prev) =>
              prev.map((u) => (u.id === user.id ? { ...u, role } : u))
            );
          } catch {
            Alert.alert("Error", "Failed to update role.");
          }
        },
      })),
      { text: "Cancel", style: "cancel" as const },
    ]);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#121212]">
      <View className="px-5 pt-14">
        <Text className="text-sm font-medium text-[#B3B3B3]">Admin</Text>
        <Text className="text-2xl font-bold text-white">Manage Users</Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingTop: 16,
          paddingBottom: 140,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#1DB954"
          />
        }
        ListEmptyComponent={
          <View className="mt-20 items-center">
            <Ionicons name="people-outline" size={48} color="#535353" />
            <Text className="mt-4 text-[#B3B3B3]">
              {error
                ? "Something went wrong. Pull to retry."
                : "No users found"}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const roleColor = ROLE_COLORS[item.role] ?? "#B3B3B3";
          return (
            <Pressable
              onPress={() => handleChangeRole(item)}
              className="mb-2 flex-row items-center rounded-xl bg-[#1E1E1E] p-3"
            >
              {item.photoUrl ? (
                <Image
                  source={{ uri: item.photoUrl }}
                  className="h-12 w-12 rounded-full"
                />
              ) : (
                <View className="h-12 w-12 items-center justify-center rounded-full bg-[#282828]">
                  <Ionicons name="person" size={20} color="#B3B3B3" />
                </View>
              )}
              <View className="ml-3 flex-1">
                <Text
                  className="text-base font-semibold text-white"
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
                <Text
                  className="text-xs text-[#727272]"
                  numberOfLines={1}
                >
                  {item.email}
                </Text>
              </View>
              <View className="flex-row items-center">
                <View
                  className="rounded-full px-3 py-1"
                  style={{ backgroundColor: roleColor + "20" }}
                >
                  <Text
                    className="text-[10px] font-bold uppercase"
                    style={{ color: roleColor }}
                  >
                    {item.role}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-down"
                  size={14}
                  color="#535353"
                  style={{ marginLeft: 4 }}
                />
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
