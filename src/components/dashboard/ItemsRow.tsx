import { useRouter } from "expo-router";
import { View } from "react-native";
import { Button, Text } from "react-native-paper";

interface AddItemButtonProp {
  vehicleId: string | undefined;
}

export default function ItemsRow({ vehicleId }: AddItemButtonProp) {
  const router = useRouter();

  return (
    vehicleId && (
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text variant="titleMedium" style={{ fontWeight: 900 }}>
          Upcoming Work
        </Text>
        <Button
          mode="contained"
          onPress={() =>
            router.navigate({
              pathname: "/item-editor/[vehicleId]",
              params: { vehicleId },
            })
          }
        >
          Add Item
        </Button>
      </View>
    )
  );
}
