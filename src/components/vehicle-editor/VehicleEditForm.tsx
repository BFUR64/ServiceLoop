import { useServiceData } from "@/hooks/use-service-data";
import {
  addVehicle,
  removeVehicle,
  updateVehicle,
} from "@/state/service-data-mutation";
import { normalizeInput, normalizeOdometer } from "@/utils/input-utils";
import * as Crypto from "expo-crypto";
import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import {
  Button,
  HelperText,
  Surface,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import ConfirmationDialog from "../modals/ConfirmationDialog";

interface VehicleDraft {
  nickname: string;
  note: string | null;
  make: string | null;
  model: string | null;
  trim: string | null;
  year: string | null;
  engine: string | null;
  fuel: string | null;
  currentOdometer: number;
}

interface VehicleEditorProp {
  vehicleId?: string;
}

export default function VehicleEditForm({ vehicleId }: VehicleEditorProp) {
  const router = useRouter();

  const serviceData = useServiceData();

  const vehicle = serviceData.vehicles.find(
    (vehicle) => vehicle.id === vehicleId,
  );

  const [draft, setDraft] = useState<VehicleDraft>(() => ({
    nickname: vehicle?.nickname ?? "",
    note: vehicle?.note ?? null,
    make: vehicle?.make ?? null,
    model: vehicle?.model ?? null,
    trim: vehicle?.trim ?? null,
    year: vehicle?.year ?? null,
    engine: vehicle?.engine ?? null,
    fuel: vehicle?.fuel ?? null,
    currentOdometer: vehicle?.currentOdometer ?? 0,
  }));

  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);

  function updateDraft<K extends keyof VehicleDraft>(
    key: K,
    value: VehicleDraft[K],
  ) {
    setDraft((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function saveVehicle() {
    if (draft.nickname === "") return;

    if (vehicle != null) {
      await updateVehicle(vehicle.id, draft);
      router.dismissTo({
        pathname: "/[vehicleId]",
        params: { vehicleId: vehicle.id },
      });
      return;
    }

    const newId = Crypto.randomUUID();
    await addVehicle({
      ...draft,
      id: newId,
      taskItems: [],
      maintenanceItems: [],
    });

    router.dismissAll();
    router.replace({
      pathname: "/[vehicleId]",
      params: { vehicleId: newId },
    });
  }

  function deleteVehicle() {
    if (vehicle == null) return;

    setConfirmDialogVisible(true);
  }

  async function confirmDeleteVehicle() {
    if (vehicle == null) return;

    await removeVehicle(vehicle.id);
    setConfirmDialogVisible(false);

    router.dismissAll();
    router.replace("/");
  }

  const theme = useTheme();

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
      <Surface style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={{
              padding: 16,
              gap: 24,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <View style={{ gap: 20 }}>
              <Text variant="titleLarge">
                {vehicle != null ? "Edit Vehicle" : "New Vehicle"}
              </Text>

              <View>
                <TextInput
                  mode="outlined"
                  label="Name"
                  value={draft.nickname}
                  error={draft.nickname === ""}
                  onChangeText={(text) => {
                    updateDraft("nickname", normalizeInput(text));
                  }}
                />
                <HelperText type="error" visible={draft.nickname === ""}>
                  Name cannot be empty
                </HelperText>
              </View>

              <TextInput
                mode="outlined"
                label="Note"
                value={draft.note ?? ""}
                onChangeText={(text) => updateDraft("note", text || null)}
                multiline
              />

              <TextInput
                mode="outlined"
                label="Make"
                value={draft.make ?? ""}
                onChangeText={(text) => updateDraft("make", text || null)}
              />

              <TextInput
                mode="outlined"
                label="Model"
                value={draft.model ?? ""}
                onChangeText={(text) => updateDraft("model", text || null)}
              />

              <TextInput
                mode="outlined"
                label="Trim"
                value={draft.trim ?? ""}
                onChangeText={(text) => updateDraft("trim", text || null)}
              />

              <TextInput
                mode="outlined"
                label="Year"
                value={draft.year ?? ""}
                onChangeText={(text) => updateDraft("year", text || null)}
                keyboardType="numeric"
              />

              <TextInput
                mode="outlined"
                label="Engine"
                value={draft.engine ?? ""}
                onChangeText={(text) => updateDraft("engine", text || null)}
              />

              <TextInput
                mode="outlined"
                label="Fuel"
                value={draft.fuel ?? ""}
                onChangeText={(text) => updateDraft("fuel", text || null)}
              />

              <TextInput
                mode="outlined"
                label="Odometer (km)"
                value={String(draft.currentOdometer)}
                onChangeText={(text) =>
                  updateDraft("currentOdometer", normalizeOdometer(text))
                }
                keyboardType="numeric"
              />
            </View>
            <View
              style={{ flexDirection: "row", alignSelf: "center", gap: 12 }}
            >
              <Button mode="contained" onPress={saveVehicle}>
                {vehicle != null ? "Save Changes" : "Save Vehicle"}
              </Button>
              {vehicle != null && (
                <Button
                  mode="contained"
                  buttonColor={theme.colors.error}
                  onPress={deleteVehicle}
                >
                  Delete Vehicle
                </Button>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <ConfirmationDialog
          title="Delete Vehicle"
          message={`Are you sure you want to delete "${vehicle?.nickname}"? This cannot be undone.`}
          visible={confirmDialogVisible}
          onConfirm={confirmDeleteVehicle}
          onDismiss={() => setConfirmDialogVisible(false)}
          destructive={true}
        />
      </Surface>
    </SafeAreaView>
  );
}
