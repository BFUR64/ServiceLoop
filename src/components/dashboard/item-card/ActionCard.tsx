import ConfirmationDialog from "@/components/modals/ConfirmationDialog";
import ViewNoteDialog from "@/components/modals/ViewNoteDialog";
import type { ItemType } from "@/models/service-data";
import {
  removeTaskItem,
  updateMaintenanceItem,
  updateTaskItem,
} from "@/state/service-data-mutation";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { IconButton, Tooltip } from "react-native-paper";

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

  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);

  async function updateBookmark() {
    if (itemType === "task") {
      await updateTaskItem(vehicleId, itemId, {
        priority: !priority,
      });
    } else {
      await updateMaintenanceItem(vehicleId, itemId, {
        priority: !priority,
      });
    }
  }

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        padding: 6,
      }}
    >
      <View style={{ flex: 1, flexDirection: "row", alignItems: "center" }}>
        <IconButton
          style={{ margin: 0 }}
          icon={"check"}
          onPress={() => setConfirmDialogVisible(true)}
        />
        <ScrollView horizontal style={{ flex: 1 }}>
          {information}
        </ScrollView>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Tooltip title="View note">
          <IconButton
            style={{ margin: 0 }}
            icon={"comment-text"}
            onPress={() => setCommentVisible(true)}
          />
        </Tooltip>
        <Tooltip title={priority ? "Remove favourite" : "Favourite item"}>
          <IconButton
            style={{ margin: 0 }}
            icon={priority ? "star" : "star-outline"}
            onPress={() => void updateBookmark()}
          />
        </Tooltip>
        <Tooltip title="Edit item">
          <IconButton
            style={{ margin: 0 }}
            icon={"pencil"}
            onPress={() =>
              router.navigate({
                pathname: "/item-editor/[vehicleId]/[itemId]",
                params: { vehicleId, itemId },
              })
            }
          />
        </Tooltip>
      </View>

      <ViewNoteDialog
        text={itemNote}
        visible={commentVisible}
        onDismiss={() => setCommentVisible(false)}
      />

      {itemType === "task" ? (
        <ConfirmationDialog
          title={"Delete Task"}
          message={"Delete this task? This cannot be undone."}
          visible={confirmDialogVisible}
          onConfirm={async () => {
            await removeTaskItem(vehicleId, itemId);
            setConfirmDialogVisible(false);
          }}
          onDismiss={() => setConfirmDialogVisible(false)}
          destructive={true}
        />
      ) : (
        <ConfirmationDialog
          title={"Mark as Complete"}
          message={
            "Mark this maintenance item as serviced? This will record the current date and odometer reading."
          }
          visible={confirmDialogVisible}
          onConfirm={async () => {
            await updateMaintenanceItem(vehicleId, itemId, {
              dateServiced: new Date().toISOString(),
              mileageServiced: currentOdometer,
            });
            setConfirmDialogVisible(false);
          }}
          onDismiss={() => setConfirmDialogVisible(false)}
        />
      )}
    </View>
  );
}
