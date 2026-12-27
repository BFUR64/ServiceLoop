import { useRouter } from "expo-router";
import { IconButton, Tooltip } from "react-native-paper";

export default function AddVehicleButton() {
  const router = useRouter();

  return (
    <Tooltip title="Add a new vehicle">
      <IconButton
        icon={"plus-circle"}
        onPress={() => router.navigate("/vehicle-editor")}
      />
    </Tooltip>
  );
}
