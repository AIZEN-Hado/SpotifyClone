import { useAuth } from "@/contexts/auth-context";
import type { Role } from "@/types";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

interface Props {
  role: Role;
  children: React.ReactNode;
}

export function RoleGuard({ role, children }: Props) {
  const { firebaseUser, user, loading } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  if (!firebaseUser) return <Redirect href="/(auth)/sign-in" />;
  if (user?.banned) return <Redirect href="/banned" />;
  if (!user?.role) return <Redirect href="/(auth)/role-select" />;
  if (user.role !== role) return <Redirect href="/" />;

  return <>{children}</>;
}
