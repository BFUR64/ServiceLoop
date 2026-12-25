import type { TaskItem } from "@/models/service-data";
import {
  addTaskItem,
  removeTaskItem,
  updateTaskItem,
} from "@/state/service-data-mutation";
import { normalizeInput } from "@/utils/input-utils";
import * as Crypto from "expo-crypto";
import { useRouter } from "expo-router";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { View } from "react-native";
import { Button, HelperText, TextInput, useTheme } from "react-native-paper";
import ConfirmationDialog from "../modals/ConfirmationDialog";
import type { ItemDraft } from "./ItemEditForm";
import TypeSwitcher, { type TypeSwitcherProp } from "./TypeSwitcher";
interface TaskEditFormProp {
  vehicleId: string;
  item: TaskItem | undefined;
  typeSwitcherProp: TypeSwitcherProp;
  draft: ItemDraft;
  setDraft: Dispatch<SetStateAction<ItemDraft>>;
  firstEdit: boolean;
  setFirstEdit: Dispatch<SetStateAction<boolean>>;
}

export default function TaskEditForm({
  vehicleId,
  item,
  typeSwitcherProp,
  draft,
  setDraft,
  firstEdit,
  setFirstEdit,
}: TaskEditFormProp) {
  const router = useRouter();

  useEffect(() => {
    if (firstEdit) {
      setDraft({
        ...draft,
        name: item?.name ?? "",
        note: item?.note ?? null,
      });

      setFirstEdit(false);
    }
  }, []);

  const theme = useTheme();

  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);

  async function onSave() {
    if (draft.name === "") return;

    if (item != null) {
      await updateTaskItem(vehicleId, item.id, draft);
    } else {
      const newId = Crypto.randomUUID();

      await addTaskItem(vehicleId, {
        id: newId,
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
      <TextInput
        label="Name"
        mode="outlined"
        value={draft.name}
        error={draft.name === ""}
        onChangeText={(text) => {
          setDraft((previous) => ({ ...previous, name: normalizeInput(text) }));
        }}
      />

      <HelperText type="error" visible={draft.name === ""}>
        Name cannot be empty
      </HelperText>

      <TextInput
        label="Note"
        mode="outlined"
        multiline
        value={draft.note ?? ""}
        onChangeText={(text) =>
          setDraft((previous) => ({
            ...previous,
            note: text || null,
          }))
        }
      />

      <TypeSwitcher {...typeSwitcherProp} />

      <View style={{ flexDirection: "row", alignSelf: "center", gap: 12 }}>
        <Button mode="contained" onPress={onSave}>
          {item != null ? "Save Changes" : "Save Item"}
        </Button>

        {item != null && (
          <Button
            mode="contained"
            buttonColor={theme.colors.error}
            onPress={() => {
              if (item == null) return;

              setConfirmDialogVisible(true);
            }}
          >
            Delete Item
          </Button>
        )}
      </View>

      <ConfirmationDialog
        title={"Delete Item"}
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
        destructive={true}
      />
    </>
  );
}
