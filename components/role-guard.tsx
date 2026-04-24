import { useAuth } from "@/contexts/auth-context";
import type { Role } from "@/types";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { ActivityIndicator, View } from "react-native";

interface Props {
  role: Role;
  children: React.ReactNode;
}

export function RoleGuard({ role, children }: Props) {
  const { firebaseUser, user, loading } = useAuth();
  const router = useRouter();
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (loading || hasRedirected.current) return;

    if (!firebaseUser) {
      hasRedirected.current = true;
      router.replace("/(auth)/sign-in");
    } else if (user?.banned) {
      hasRedirected.current = true;
      router.replace("/banned");
    } else if (!user?.role) {
      hasRedirected.current = true;
      router.replace("/(auth)/role-select");
    }
  }, [loading, firebaseUser, user, role, router]);

  // Don't redirect for role mismatch — group layouts handle that
  if (loading || !firebaseUser || user?.banned || !user?.role || user.role !== role) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  return <>{children}</>;
}
