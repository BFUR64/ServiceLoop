import { View } from "react-native";
import { RadioButton, Text } from "react-native-paper";

export interface TypeSwitcherProp {
  isTaskItem: boolean;
  setTaskItem: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function TypeSwitcher({
  isTaskItem,
  setTaskItem,
}: TypeSwitcherProp) {
  const type = isTaskItem ? "task" : "maintenance";

  return (
    <View>
      <Text variant="titleLarge" style={{ fontSize: 20, fontWeight: "500" }}>
        Item Type
      </Text>

      <RadioButton.Group
        value={type}
        onValueChange={(value) => setTaskItem(value === "task")}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <RadioButton.Item
            label="Maintenance"
            value="maintenance"
            position="leading"
          />

          <RadioButton.Item label="Task" value="task" position="leading" />
        </View>
      </RadioButton.Group>
    </View>
  );
}
