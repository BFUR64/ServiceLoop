import { useServiceData } from "@/hooks/use-service-data";
import type { IntervalTime } from "@/models/service-data";
import { normalizeInput } from "@/utils/input-utils";
import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { HelperText, Surface, TextInput } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MaintenanceEditForm from "./MaintenanceEditForm";
import TaskEditForm from "./TaskEditForm";
import TypeSwitcher from "./TypeSwitcher";

export interface ItemDraft {
  name: string;
  note: string | null;
  dateServiced: string;
  mileageServiced: number;
  intervalKm: number | null;
  intervalTime: IntervalTime;
}

interface ItemEditFormProp {
  vehicleId?: string;
  itemId?: string;
}

export default function ItemEditorForm({
  vehicleId,
  itemId,
}: ItemEditFormProp) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const serviceData = useServiceData();

  const vehicle = serviceData.vehicles.find(
    (vehicle) => vehicle.id === vehicleId,
  );

  const taskItem = vehicle?.taskItems.find((item) => item.id === itemId);
  const maintenanceItem = vehicle?.maintenanceItems.find(
    (item) => item.id === itemId,
  );

  const [isTaskItem, setTaskItem] = useState(taskItem != null);

  const [draft, setDraft] = useState<ItemDraft>(() => ({
    name: taskItem?.name ?? maintenanceItem?.name ?? "",
    note: taskItem?.note ?? maintenanceItem?.note ?? null,
    dateServiced: maintenanceItem?.dateServiced ?? new Date().toISOString(),
    mileageServiced:
      maintenanceItem?.mileageServiced ?? vehicle?.currentOdometer ?? 0,
    intervalKm: maintenanceItem?.intervalKm ?? null,
    intervalTime: maintenanceItem?.intervalTime ?? {
      value: null,
      unit: "month",
    },
  }));

  if (vehicle == null) {
    router.dismissTo("/");
    return null;
  }

  return (
    <Surface style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingBottom: insets.bottom + 16,
            gap: 8,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            label="Name"
            mode="outlined"
            value={draft.name}
            error={draft.name === ""}
            onChangeText={(text) => {
              setDraft((previous) => ({
                ...previous,
                name: normalizeInput(text),
              }));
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

          <TypeSwitcher isTaskItem={isTaskItem} setTaskItem={setTaskItem} />

          {isTaskItem ? (
            <TaskEditForm
              vehicleId={vehicle.id}
              item={taskItem}
              draft={draft}
            />
          ) : (
            <MaintenanceEditForm
              vehicleId={vehicle.id}
              item={maintenanceItem}
              draft={draft}
              setDraft={setDraft}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Surface>
  );
}
