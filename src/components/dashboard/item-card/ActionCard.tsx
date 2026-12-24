import ViewNoteDialog from "@/components/modals/ViewNoteDialog";
import type { ItemType } from "@/models/service-data";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { IconButton } from "react-native-paper";

interface ActionCardProp {
  vehicleId: string;
  currentOdometer: number;
  itemId: string;
  itemNote: string | null;
  itemType: ItemType;
  priority: boolean;
  information: React.ReactNode;
}

export default function ActionCard({
  vehicleId,
  currentOdometer,
  itemId,
  itemNote,
  itemType,
  information,
  priority,
}: ActionCardProp) {
  const router = useRouter();

  const [commentVisible, setCommentVisible] = useState(false);

  const onDismiss = () => {
    setCommentVisible(false);
  };

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        padding: 6,
      }}
    >
      <View style={{ flex: 1, flexDirection: "row", alignItems: "center" }}>
        <IconButton style={{ margin: 0 }} icon={"check"} onPress={() => {}} />
        <ScrollView horizontal style={{ flex: 1 }}>
          {information}
        </ScrollView>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <IconButton
          style={{ margin: 0 }}
          icon={"comment-text"}
          onPress={() => setCommentVisible(true)}
        />
        <IconButton
          style={{ margin: 0 }}
          icon={"bookmark-outline"}
          onPress={() => {}}
        />
        <IconButton
          style={{ margin: 0 }}
          icon={"pencil"}
          onPress={() =>
            router.navigate({
              pathname: "/item-edit/[vehicleId]/[itemId]",
              params: { vehicleId, itemId },
            })
          }
        />
      </View>
      <ViewNoteDialog
        text={itemNote}
        visible={commentVisible}
        onDismiss={onDismiss}
      />
    </View>
  );
}
