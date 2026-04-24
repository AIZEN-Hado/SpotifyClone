import { useAuth } from "@/contexts/auth-context";
import { banUser, getAllUsers, unbanUser, updateUserRole } from "@/lib/firestore";
import type { Role, User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    FlatList,
    Image,
    Modal,
    Pressable,
    RefreshControl,
    Text,
    TextInput,
    View,
} from "react-native";

const ROLE_COLORS: Record<Role, string> = {
  listener: "#1DB954",
  artist: "#4A90D9",
  admin: "#FFAA00",
};

const ROLE_OPTIONS: Role[] = ["listener", "artist", "admin"];

function UserRow({
  item,
  currentUserId,
  onChangeRole,
  onBan,
  onUnban,
}: {
  item: User;
  currentUserId: string;
  onChangeRole: (u: User) => void;
  onBan: (u: User) => void;
  onUnban: (u: User) => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const roleColor = ROLE_COLORS[item.role] ?? "#B3B3B3";
  const isSelf = item.id === currentUserId;

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 4 }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 4 }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={() => onChangeRole(item)}
        className="mb-2 flex-row items-center rounded-2xl p-3.5"
        style={{ backgroundColor: item.banned ? "rgba(255,59,48,0.06)" : "rgba(255,255,255,0.03)" }}
      >
        {item.photoUrl ? (
          <Image
            source={{ uri: item.photoUrl }}
            className="h-12 w-12 rounded-full"
            style={item.banned ? { opacity: 0.5 } : undefined}
          />
        ) : (
          <View className="h-12 w-12 items-center justify-center rounded-full bg-[#282828]">
            <Ionicons name="person" size={20} color="#B3B3B3" />
          </View>
        )}
        <View className="ml-3 flex-1">
          <View className="flex-row items-center">
            <Text className="text-[15px] font-semibold text-white" numberOfLines={1}>
              {item.name}
            </Text>
            {item.banned && (
              <View className="ml-2 rounded-full px-2 py-0.5" style={{ backgroundColor: "rgba(255,59,48,0.15)" }}>
                <Text className="text-[9px] font-bold uppercase text-[#FF3B30]">Banned</Text>
              </View>
            )}
          </View>
          <Text className="text-xs text-[#727272]" numberOfLines={1}>
            {item.email}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <View className="rounded-full px-3 py-1" style={{ backgroundColor: roleColor + "20" }}>
            <Text className="text-[10px] font-bold uppercase" style={{ color: roleColor }}>
              {item.role}
            </Text>
          </View>
          {!isSelf && (
            <Pressable
              hitSlop={8}
              onPress={() => (item.banned ? onUnban(item) : onBan(item))}
              className="h-8 w-8 items-center justify-center rounded-xl"
              style={{
                backgroundColor: item.banned
                  ? "rgba(29,185,84,0.12)"
                  : "rgba(255,59,48,0.12)",
              }}
            >
              <Ionicons
                name={item.banned ? "checkmark-circle" : "ban"}
                size={16}
                color={item.banned ? "#1DB954" : "#FF3B30"}
              />
            </Pressable>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [banTarget, setBanTarget] = useState<User | null>(null);
  const [banReason, setBanReason] = useState("");
  const [banning, setBanning] = useState(false);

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
    if (user.id === currentUser?.id) return;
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

  const handleBanConfirm = async () => {
    if (!banTarget || !banReason.trim()) return;
    setBanning(true);
    try {
      await banUser(banTarget.id, banReason.trim());
      setUsers((prev) =>
        prev.map((u) =>
          u.id === banTarget.id ? { ...u, banned: true, banReason: banReason.trim() } : u
        )
      );
    } catch {
      Alert.alert("Error", "Failed to ban user.");
    }
    setBanning(false);
    setBanTarget(null);
    setBanReason("");
  };

  const handleUnban = (user: User) => {
    Alert.alert("Unban User", `Unban ${user.name}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Unban",
        onPress: async () => {
          try {
            await unbanUser(user.id);
            setUsers((prev) =>
              prev.map((u) =>
                u.id === user.id ? { ...u, banned: false, banReason: "" } : u
              )
            );
          } catch {
            Alert.alert("Error", "Failed to unban user.");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  const bannedCount = users.filter((u) => u.banned).length;

  return (
    <View className="flex-1 bg-[#121212]">
      <View className="px-5 pt-14">
        <Text className="text-[11px] font-bold uppercase tracking-[2px] text-[#727272]">
          Admin
        </Text>
        <Text className="text-2xl font-extrabold text-white">Manage Users</Text>
        {bannedCount > 0 && (
          <Text className="mt-1 text-xs text-[#FF3B30]">
            {bannedCount} banned user{bannedCount > 1 ? "s" : ""}
          </Text>
        )}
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
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1DB954" />
        }
        ListEmptyComponent={
          <View className="mt-20 items-center">
            <Ionicons name="people-outline" size={48} color="#535353" />
            <Text className="mt-4 text-[#B3B3B3]">
              {error ? "Something went wrong. Pull to retry." : "No users found"}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <UserRow
            item={item}
            currentUserId={currentUser?.id ?? ""}
            onChangeRole={handleChangeRole}
            onBan={(u) => {
              setBanTarget(u);
              setBanReason("");
            }}
            onUnban={handleUnban}
          />
        )}
      />

      {/* Ban Reason Modal */}
      <Modal visible={banTarget !== null} transparent animationType="slide" onRequestClose={() => setBanTarget(null)}>
        <Pressable
          className="flex-1 justify-end"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onPress={() => setBanTarget(null)}
        >
          <Pressable className="rounded-t-3xl bg-[#1E1E1E] px-6 pb-10 pt-4" onPress={() => {}}>
            <View className="mb-5 self-center">
              <View className="h-1 w-10 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.2)" }} />
            </View>
            <Text className="text-xl font-extrabold text-white">
              Ban {banTarget?.name}
            </Text>
            <Text className="mt-1 text-sm text-[#727272]">
              Provide a reason for the suspension
            </Text>
            <TextInput
              value={banReason}
              onChangeText={setBanReason}
              placeholder="Reason for ban..."
              placeholderTextColor="#535353"
              autoFocus
              multiline
              numberOfLines={3}
              maxLength={200}
              className="mt-5 rounded-2xl px-5 py-4 text-base text-white"
              style={{
                backgroundColor: "rgba(255,255,255,0.06)",
                borderWidth: 1,
                borderColor: banReason.trim() ? "rgba(255,59,48,0.4)" : "rgba(255,255,255,0.08)",
                minHeight: 80,
                textAlignVertical: "top",
              }}
            />
            <Text className="mt-2 text-right text-xs text-[#535353]">
              {banReason.length}/200
            </Text>
            <View className="mt-4 flex-row justify-end gap-3">
              <Pressable
                onPress={() => setBanTarget(null)}
                className="rounded-full px-6 py-3"
                style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
              >
                <Text className="text-sm font-semibold text-white">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleBanConfirm}
                disabled={banning || !banReason.trim()}
                className="rounded-full px-6 py-3"
                style={{
                  backgroundColor: banning || !banReason.trim() ? "#535353" : "#FF3B30",
                }}
              >
                <Text className="text-sm font-bold text-white">
                  {banning ? "Banning..." : "Ban User"}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
