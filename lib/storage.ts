import storage from "@react-native-firebase/storage";
import * as FileSystem from "expo-file-system/legacy";

export async function uploadFile(
  path: string,
  uri: string
): Promise<string> {
  console.log("[Storage] uploadFile called, path:", path, "uri:", uri);

  // Read the file as base64 and upload using putString
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: "base64",
  });
  console.log("[Storage] Read file as base64, length:", base64.length);

  const ref = storage().ref(path);
  await ref.putString(base64, "base64");
  console.log("[Storage] Upload complete");

  return ref.getDownloadURL();
}
