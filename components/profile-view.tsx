import { useAuth } from "@/contexts/auth-context";
import { useTheme } from "@/contexts/theme-context";
import { signOut } from "@/lib/auth";
import { updateUserProfile } from "@/lib/firestore";
import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
    Alert,
    Animated,
    Image,
    KeyboardAvoidingView,
    Linking,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    TouchableWithoutFeedback,
    View,
} from "react-native";

function SectionHeader({ title }: { title: string }) {
  return (
    <Text className="mb-2 mt-6 px-5 text-[11px] font-bold uppercase tracking-[2px] text-[#727272]">
      {title}
    </Text>
  );
}

function SettingRow({
  icon,
  iconBg,
  label,
  value,
  onPress,
  showChevron = true,
  danger = false,
  trailing,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg?: string;
  label: string;
  value?: string | null;
  onPress?: () => void;
  showChevron?: boolean;
  danger?: boolean;
  trailing?: React.ReactNode;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={!onPress}
        className="mx-5 flex-row items-center rounded-2xl px-4 py-3.5"
        style={({ pressed }) => ({
          backgroundColor: pressed ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)",
          marginBottom: 2,
        })}
      >
        <View
          className="h-9 w-9 items-center justify-center rounded-xl"
          style={{
            backgroundColor: iconBg ?? (danger ? "rgba(255,59,48,0.15)" : "rgba(255,255,255,0.07)"),
          }}
        >
          <Ionicons
            name={icon}
            size={17}
            color={danger ? "#FF3B30" : iconBg ? "#FFFFFF" : "#B3B3B3"}
          />
        </View>
        <Text
          className={`ml-3 flex-1 text-[15px] font-semibold ${danger ? "text-[#FF3B30]" : "text-white"}`}
        >
          {label}
        </Text>
        {trailing}
        {value && (
          <Text className="max-w-[40%] text-[13px] text-[#727272]" numberOfLines={1}>
            {value}
          </Text>
        )}
        {showChevron && onPress && (
          <Ionicons
            name="chevron-forward"
            size={16}
            color="#535353"
            style={{ marginLeft: 6 }}
          />
        )}
      </Pressable>
    </Animated.View>
  );
}

export function ProfileView() {
  const { user, refreshUser } = useAuth();
  const { isDark, toggleTheme, colors } = useTheme();
  const [editField, setEditField] = useState<"name" | "bio" | null>(null);
  const [editValue, setEditValue] = useState("");
  const [saving, setSaving] = useState(false);

  const roleColors: Record<string, string> = {
    admin: "#FF9500",
    artist: "#AF52DE",
    listener: "#1DB954",
  };

  const roleIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
    admin: "shield",
    artist: "mic",
    listener: "headset",
  };

  const handleEdit = (field: "name" | "bio") => {
    setEditField(field);
    setEditValue(field === "name" ? (user?.name ?? "") : (user?.bio ?? ""));
  };

  const handleSave = async () => {
    if (!user || !editField) return;
    const val = editValue.trim();
    if (editField === "name" && !val) return;
    setSaving(true);
    try {
      await updateUserProfile(user.id, { [editField]: val });
      await refreshUser();
    } catch {
      Alert.alert("Error", "Failed to update profile.");
    }
    setSaving(false);
    setEditField(null);
  };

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

  const accentColor = roleColors[user?.role ?? "listener"] ?? "#1DB954";

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 140 }}
    >
      {/* iOS-style Profile Header */}
      <View
        className="items-center px-6 pb-8 pt-16"
        style={{ backgroundColor: colors.surface + "CC" }}
      >
        {/* Avatar with accent ring */}
        <View
          style={{
            borderRadius: 60,
            padding: 3,
            backgroundColor: accentColor + "30",
          }}
        >
          {user?.photoUrl ? (
            <Image
              source={{ uri: user.photoUrl }}
              className="h-28 w-28 rounded-full"
              style={{
                borderWidth: 3,
                borderColor: accentColor,
              }}
            />
          ) : (
            <View
              className="h-28 w-28 items-center justify-center rounded-full"
              style={{ backgroundColor: "#282828", borderWidth: 3, borderColor: accentColor }}
            >
              <Text className="text-4xl font-extrabold text-white">
                {user?.name?.charAt(0)?.toUpperCase() ?? "?"}
              </Text>
            </View>
          )}
        </View>

        {/* Name + edit button */}
        <View className="mt-4 flex-row items-center">
          <Text className="text-2xl font-extrabold" style={{ color: colors.text }}>
            {user?.name}
          </Text>
          <Pressable
            onPress={() => handleEdit("name")}
            hitSlop={10}
            className="ml-2"
          >
            <Ionicons name="pencil" size={16} color="#727272" />
          </Pressable>
        </View>

        <Text className="mt-1 text-sm" style={{ color: colors.textMuted }}>{user?.email}</Text>

        {/* Role badge */}
        <View className="mt-3 flex-row items-center rounded-full px-4 py-1.5"
          style={{ backgroundColor: accentColor + "20" }}
        >
          <Ionicons
            name={roleIcons[user?.role ?? "listener"]}
            size={13}
            color={accentColor}
          />
          <Text
            className="ml-1.5 text-xs font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            {user?.role}
          </Text>
        </View>

        {/* Bio */}
        <Pressable onPress={() => handleEdit("bio")} className="mt-4 w-full">
          <Text
            className="text-center text-sm leading-5"
            style={{ color: user?.bio ? "#B3B3B3" : "#535353" }}
          >
            {user?.bio || "Tap to add a bio..."}
          </Text>
        </Pressable>
      </View>

      {/* Account Section */}
      <SectionHeader title="Account" />
      <SettingRow
        icon="person-outline"
        label="Display Name"
        value={user?.name ?? ""}
        onPress={() => handleEdit("name")}
      />
      <SettingRow
        icon="mail-outline"
        label="Email"
        value={user?.email ?? ""}
        showChevron={false}
      />
      <SettingRow
        icon={roleIcons[user?.role ?? "listener"]}
        iconBg={accentColor}
        label="Role"
        value={user?.role ?? ""}
        showChevron={false}
      />
      <SettingRow
        icon="text-outline"
        label="Bio"
        value={user?.bio ?? "Not set"}
        onPress={() => handleEdit("bio")}
      />

      {/* Preferences Section */}
      <SectionHeader title="Preferences" />
      <SettingRow
        icon="notifications-outline"
        label="Notifications"
        trailing={
          <View
            className="h-5 w-9 items-end justify-center rounded-full px-0.5"
            style={{ backgroundColor: "#1DB954" }}
          >
            <View className="h-4 w-4 rounded-full bg-white" />
          </View>
        }
        showChevron={false}
      />
      <SettingRow
        icon="moon-outline"
        label="Dark Mode"
        onPress={toggleTheme}
        trailing={
          <View
            className="h-5 w-9 justify-center rounded-full px-0.5"
            style={{
              backgroundColor: isDark ? "#1DB954" : "#535353",
              alignItems: isDark ? "flex-end" : "flex-start",
            }}
          >
            <View className="h-4 w-4 rounded-full bg-white" />
          </View>
        }
        showChevron={false}
      />
      <SettingRow
        icon="cellular-outline"
        label="Streaming Quality"
        value="High"
        onPress={() => Alert.alert("Quality", "High quality streaming is enabled.")}
      />

      {/* About Section */}
      <SectionHeader title="About" />
      <SettingRow
        icon="information-circle-outline"
        label="Version"
        value="1.0.0"
        showChevron={false}
      />
      <SettingRow
        icon="document-text-outline"
        label="Terms of Service"
        onPress={() => Linking.openURL("https://allears.app/terms")}
      />
      <SettingRow
        icon="shield-checkmark-outline"
        label="Privacy Policy"
        onPress={() => Linking.openURL("https://allears.app/privacy")}
      />
      <SettingRow
        icon="star-outline"
        label="Rate All-Ears"
        onPress={() => Alert.alert("Thanks!", "We appreciate your support.")}
      />

      {/* Sign Out */}
      <SectionHeader title="" />
      <SettingRow
        icon="log-out-outline"
        label="Sign Out"
        onPress={handleSignOut}
        danger
        showChevron={false}
      />

      <Text className="mt-8 text-center text-xs text-[#535353]">
        All-Ears v1.0.0 · Made with love
      </Text>

      {/* iOS-style Bottom Sheet Edit Modal */}
      <Modal
        visible={editField !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setEditField(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <TouchableWithoutFeedback onPress={() => setEditField(null)}>
            <View
              className="flex-1 justify-end"
              style={{ backgroundColor: colors.overlay }}
            />
          </TouchableWithoutFeedback>
          <View
            className="rounded-t-3xl px-6 pb-10 pt-4"
            style={{ backgroundColor: colors.surface }}
          >
            {/* Drag indicator */}
            <View className="mb-5 self-center">
              <View
                className="h-1 w-10 rounded-full"
                style={{ backgroundColor: colors.textMuted + "40" }}
              />
            </View>

            <Text className="text-xl font-extrabold" style={{ color: colors.text }}>
              Edit {editField === "name" ? "Display Name" : "Bio"}
            </Text>
            <Text className="mt-1 text-sm" style={{ color: colors.textMuted }}>
              {editField === "name"
                ? "This is how others will see you"
                : "Tell us about yourself"}
            </Text>

            <TextInput
              value={editValue}
              onChangeText={setEditValue}
              placeholder={editField === "name" ? "Your name" : "Write something about yourself..."}
              placeholderTextColor={colors.textMuted}
              autoFocus
              multiline={editField === "bio"}
              numberOfLines={editField === "bio" ? 4 : 1}
              maxLength={editField === "name" ? 50 : 200}
              className="mt-5 rounded-2xl px-5 py-4 text-base"
              style={{
                color: colors.text,
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: editValue.trim()
                  ? accentColor + "66"
                  : colors.border + "40",
                minHeight: editField === "bio" ? 100 : undefined,
                textAlignVertical: editField === "bio" ? "top" : "center",
              }}
            />

            {/* Character count */}
            <Text className="mt-2 text-right text-xs" style={{ color: colors.textMuted }}>
              {editValue.length}/{editField === "name" ? 50 : 200}
            </Text>

            <View className="mt-4 flex-row justify-end gap-3">
              <Pressable
                onPress={() => setEditField(null)}
                className="rounded-full px-6 py-3"
                style={{ backgroundColor: colors.card }}
              >
                <Text className="text-sm font-semibold" style={{ color: colors.text }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={saving || (editField === "name" && !editValue.trim())}
                className="rounded-full px-6 py-3"
                style={{
                  backgroundColor:
                    saving || (editField === "name" && !editValue.trim())
                      ? colors.textMuted
                      : accentColor,
                  shadowColor: accentColor,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 6,
                  elevation: 4,
                }}
              >
                <Text className="text-sm font-bold text-black">
                  {saving ? "Saving..." : "Save"}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
}
