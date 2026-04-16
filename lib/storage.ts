import storage from "@react-native-firebase/storage";
import * as FileSystem from "expo-file-system/legacy";

export async function uploadFile(
  path: string,
  uri: string
): Promise<string> {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: "base64",
  });

  const ref = storage().ref(path);
  await ref.putString(base64, "base64");

  return ref.getDownloadURL();
}
