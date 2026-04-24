import type { User } from "@/types";
import auth from "@react-native-firebase/auth";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { usersRef } from "./firestore";

export function configureGoogleSignIn() {
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });
}

export async function signInWithGoogle() {
  await GoogleSignin.hasPlayServices();
  const response = await GoogleSignin.signIn();
  if (!response.data?.idToken) throw new Error("No ID token");
  const credential = auth.GoogleAuthProvider.credential(response.data.idToken);
  return auth().signInWithCredential(credential);
}

export async function getUser(uid: string): Promise<User | null> {
  const doc = await usersRef.doc(uid).get();
  if (!doc.exists) return null;
  const data = doc.data() as any;
  if (typeof data.role === "string") data.role = data.role.trim();
  return { id: doc.id, ...data } as User;
}

export async function createUser(
  uid: string,
  data: Omit<User, "id" | "createdAt">
): Promise<void> {
  await usersRef.doc(uid).set({
    ...data,
    createdAt: new Date(),
  } as any);
}

export async function signOut() {
  await GoogleSignin.signOut();
  await auth().signOut();
}
