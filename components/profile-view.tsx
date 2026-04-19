import { useAuth } from "@/contexts/auth-context";
import { signOut } from "@/lib/auth";
import { Ionicons } from "@expo/vector-icons";
import { Alert, Image, Linking, Pressable, ScrollView, Text, View } from "react-native";

function SettingRow({
  icon,
  label,
  value,
  onPress,
  showChevron = false,
  danger = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string | null;
  onPress?: () => void;
  showChevron?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center py-3.5"
    >
      <View
        className="h-9 w-9 items-center justify-center rounded-lg"
        style={{ backgroundColor: danger ? "rgba(255,68,68,0.15)" : "rgba(255,255,255,0.07)" }}
      >
        <Ionicons name={icon} size={18} color={danger ? "#FF4444" : "#B3B3B3"} />
      </View>
      <Text className={`ml-3 flex-1 text-base ${danger ? "text-[#FF4444]" : "text-white"}`}>
        {label}
      </Text>
      {value && <Text className="text-sm text-[#727272]">{value}</Text>}
      {showChevron && (
        <Ionicons name="chevron-forward" size={16} color="#535353" style={{ marginLeft: 4 }} />
      )}
    </Pressable>
  );
}

export function ProfileView() {
  const { user } = useAuth();

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch {
            Alert.alert("Error", "Failed to sign out.");
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      className="flex-1 bg-[#121212]"
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Profile Header */}
      <View
        className="items-center px-6 pb-6 pt-16"
        style={{ backgroundColor: "rgba(40,40,40,0.6)" }}
      >
        {user?.photoUrl ? (
          <Image
            source={{ uri: user.photoUrl }}
            className="h-28 w-28 rounded-full"
            style={{ borderWidth: 2, borderColor: "#1DB954" }}
          />
        ) : (
          <View
            className="h-28 w-28 items-center justify-center rounded-full"
            style={{ backgroundColor: "#535353" }}
          >
            <Text className="text-4xl font-bold text-white">
              {user?.name?.charAt(0) ?? "?"}
            </Text>
          </View>
        )}
        <Text className="mt-4 text-2xl font-bold text-white">{user?.name}</Text>
        <Text className="mt-1 text-sm text-[#B3B3B3]">{user?.email}</Text>
        <View
          className="mt-3 rounded-full px-4 py-1.5"
          style={{ backgroundColor: "rgba(29,185,84,0.15)" }}
        >
          <Text className="text-xs font-bold uppercase tracking-wider text-[#1DB954]">
            {user?.role}
          </Text>
        </View>
      </View>

      {/* Account Section */}
      <View className="mt-6 px-5">
        <Text className="mb-1 text-xs font-bold uppercase tracking-widest text-[#727272]">
          Account
        </Text>
        <SettingRow icon="person-outline" label="Display Name" value={user?.name ?? ""} />
        <SettingRow icon="mail-outline" label="Email" value={user?.email ?? ""} />
        <SettingRow icon="shield-outline" label="Role" value={user?.role ?? ""} />
      </View>

      {/* About Section */}
      <View className="mt-6 px-5">
        <Text className="mb-1 text-xs font-bold uppercase tracking-widest text-[#727272]">
          About
        </Text>
        <SettingRow icon="information-circle-outline" label="Version" value="1.0.0" />
        <SettingRow
          icon="document-text-outline"
          label="Terms of Service"
          showChevron
          onPress={() => Linking.openURL("https://allears.app/terms")}
        />
        <SettingRow
          icon="shield-checkmark-outline"
          label="Privacy Policy"
          showChevron
          onPress={() => Linking.openURL("https://allears.app/privacy")}
        />
      </View>

      {/* Sign Out */}
      <View className="mt-8 px-5">
        <SettingRow icon="log-out-outline" label="Sign Out" onPress={handleSignOut} danger />
      </View>

      <Text className="mt-8 text-center text-xs text-[#535353]">All-Ears v1.0.0</Text>
    </ScrollView>
  );
}
