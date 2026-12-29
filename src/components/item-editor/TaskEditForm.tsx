import type { TaskItem } from "@/models/service-data";
import {
  addTaskItem,
  removeTaskItem,
  updateTaskItem,
} from "@/state/service-data-mutation";
import * as Crypto from "expo-crypto";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Button, useTheme } from "react-native-paper";
import ConfirmationDialog from "../modals/ConfirmationDialog";
import type { ItemDraft } from "./ItemEditorForm";

interface TaskEditFormProp {
  vehicleId: string;
  item: TaskItem | undefined;
  draft: ItemDraft;
}

export default function TaskEditForm({
  vehicleId,
  item,
  draft,
}: TaskEditFormProp) {
  const router = useRouter();
  const theme = useTheme();

  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);

  async function onSave() {
    if (draft.name === "") return;

    if (item != null) {
      await updateTaskItem(vehicleId, item.id, draft);
    } else {
      await addTaskItem(vehicleId, {
        id: Crypto.randomUUID(),
        priority: false,
        ...draft,
      });
    }

    router.dismissTo({
      pathname: "/[vehicleId]",
      params: { vehicleId },
    });
  }

  return (
    <>
      <View style={{ flexDirection: "row", alignSelf: "center", gap: 12 }}>
        <Button mode="contained" onPress={onSave}>
          {item != null ? "Save Changes" : "Save Item"}
        </Button>

        {item != null && (
          <Button
            mode="contained"
            buttonColor={theme.colors.error}
            onPress={() => setConfirmDialogVisible(true)}
          >
            Delete Item
          </Button>
        )}
      </View>

      <ConfirmationDialog
        title="Delete Item"
        message={`Are you sure you want to delete "${item?.name}"? This cannot be undone.`}
        visible={confirmDialogVisible}
        onConfirm={async () => {
          if (item == null) return;

          await removeTaskItem(vehicleId, item.id);

          router.dismissTo({
            pathname: "/[vehicleId]",
            params: { vehicleId },
          });
        }}
        onDismiss={() => setConfirmDialogVisible(false)}
        destructive
      />
    </>
  );
}
