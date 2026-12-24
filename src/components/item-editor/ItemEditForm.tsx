import { useServiceData } from "@/hooks/use-service-data";
import type { IntervalTime } from "@/models/service-data";
import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { Surface } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import MaintenanceEditForm from "./MaintenanceEditForm";
import TaskEditForm from "./TaskEditForm";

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

export default function ItemEditForm({ vehicleId, itemId }: ItemEditFormProp) {
  const router = useRouter();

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
    name: "",
    note: null,
    dateServiced: new Date().toISOString(),
    mileageServiced: vehicle?.currentOdometer ?? 0,
    intervalKm: null,
    intervalTime: {
      value: null,
      unit: "month",
    },
  }));

  const [firstEdit, setFirstEdit] = useState<boolean>(true);

  if (vehicle == null) {
    router.dismissTo("/");
    return null;
  }

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
      <Surface style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={{ padding: 16, gap: 8 }}
            keyboardShouldPersistTaps="handled"
          >
            {isTaskItem ? (
              <TaskEditForm
                vehicleId={vehicle.id}
                item={taskItem}
                typeSwitcherProp={{ isTaskItem, setTaskItem }}
                draft={draft}
                setDraft={setDraft}
                firstEdit={firstEdit}
                setFirstEdit={setFirstEdit}
              />
            ) : (
              <MaintenanceEditForm
                vehicleId={vehicle.id}
                item={maintenanceItem}
                typeSwitcherProp={{ isTaskItem, setTaskItem }}
                draft={draft}
                setDraft={setDraft}
                firstEdit={firstEdit}
                setFirstEdit={setFirstEdit}
              />
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </Surface>
    </SafeAreaView>
  );
}
