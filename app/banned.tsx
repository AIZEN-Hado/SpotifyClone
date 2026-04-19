import { useAuth } from "@/contexts/auth-context";
import { signOut } from "@/lib/auth";
import { Ionicons } from "@expo/vector-icons";
import { Redirect } from "expo-router";
import { useRef } from "react";
import { Animated, Pressable, Text, View } from "react-native";

export default function BannedScreen() {
  const { user, firebaseUser } = useAuth();
  const scale = useRef(new Animated.Value(1)).current;

  if (!firebaseUser) return <Redirect href="/(auth)/sign-in" />;
  if (!user?.banned) return <Redirect href="/" />;

  const onPressIn = () =>
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();

  const onPressOut = () =>
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();

  return (
    <View className="flex-1 items-center justify-center bg-[#121212] px-8">
      <View
        className="mb-8 h-24 w-24 items-center justify-center rounded-full"
        style={{ backgroundColor: "rgba(255,59,48,0.15)" }}
      >
        <Ionicons name="ban" size={48} color="#FF3B30" />
      </View>

      <Text className="text-center text-2xl font-extrabold text-white">
        Account Suspended
      </Text>

      <Text className="mt-3 text-center text-base leading-6 text-[#B3B3B3]">
        Your account has been suspended by an administrator.
      </Text>

      {user.banReason ? (
        <View
          className="mt-6 w-full rounded-2xl px-5 py-4"
          style={{ backgroundColor: "rgba(255,255,255,0.04)" }}
        >
          <Text className="mb-1 text-[11px] font-bold uppercase tracking-[2px] text-[#727272]">
            Reason
          </Text>
          <Text className="text-sm leading-5 text-[#B3B3B3]">
            {user.banReason}
          </Text>
        </View>
      ) : null}

      <Text className="mt-6 text-center text-sm text-[#535353]">
        If you believe this is a mistake, please contact support.
      </Text>

      <Animated.View style={{ transform: [{ scale }], marginTop: 32, width: "100%" }}>
        <Pressable
          onPress={() => signOut()}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          className="w-full items-center rounded-full py-4"
          style={{ backgroundColor: "rgba(255,59,48,0.15)" }}
        >
          <Text className="text-base font-bold text-[#FF3B30]">Sign Out</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
