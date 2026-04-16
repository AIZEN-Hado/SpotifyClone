import { useAuth } from "@/contexts/auth-context";
import { signOut } from "@/lib/auth";
import { Alert, Image, Pressable, Text, View } from "react-native";

export function ProfileView() {
  const { user } = useAuth();

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch {
            Alert.alert("Error", "Failed to sign out. Try again.");
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-[#121212] px-6 pt-16">
      <View className="items-center">
        {user?.photoUrl ? (
          <Image
            source={{ uri: user.photoUrl }}
            className="h-24 w-24 rounded-full"
          />
        ) : (
          <View className="h-24 w-24 items-center justify-center rounded-full bg-[#282828]">
            <Text className="text-3xl text-white">
              {user?.name?.charAt(0) ?? "?"}
            </Text>
          </View>
        )}
        <Text className="mt-4 text-2xl font-bold text-white">
          {user?.name}
        </Text>
        <Text className="mt-1 text-sm text-[#B3B3B3]">{user?.email}</Text>
        <View className="mt-2 rounded-full bg-[#1DB954] px-3 py-1">
          <Text className="text-xs font-semibold capitalize text-white">
            {user?.role}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={handleSignOut}
        className="mt-10 w-full items-center rounded-full border border-[#333] py-4"
      >
        <Text className="text-base font-semibold text-white">Sign Out</Text>
      </Pressable>
    </View>
  );
}
