import { folderManager } from "@/initialization/bootstrap";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Surface, TextInput } from "react-native-paper";

export default function Settings() {
  const [fileName, setFileName] = useState<string | null>(
    folderManager?.provider.getFileName() ?? null,
  );

  useEffect(() => {
    setFileName(folderManager?.provider.getFileName() ?? null);
  }, []);

  return (
    <Surface style={{ flex: 1, padding: 16 }}>
      <View style={{ flexDirection: "row" }}>
        <TextInput value={`📁 ${fileName ?? "No File Selected"}`} disabled />
      </View>
    </Surface>
  );
}
