import type { MaintenanceItem, TimeUnit } from "@/models/service-data";
import {
  addMaintenanceItem,
  removeMaintenanceItem,
  updateMaintenanceItem,
} from "@/state/service-data-mutation";
import {
  normalizeInput,
  normalizeOdometer,
  normalizeOptionalNumber,
} from "@/utils/input-utils";
import * as Crypto from "expo-crypto";
import { useRouter } from "expo-router";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { View } from "react-native";
import {
  Button,
  HelperText,
  SegmentedButtons,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import {
  DatePickerInput,
  en,
  registerTranslation,
} from "react-native-paper-dates";
import ConfirmationDialog from "../modals/ConfirmationDialog";
import type { ItemDraft } from "./ItemEditForm";
import TypeSwitcher, { type TypeSwitcherProp } from "./TypeSwitcher";

registerTranslation("en", en);

const TIME_UNIT_BUTTONS: { value: TimeUnit; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

interface MaintenanceEditFormProp {
  vehicleId: string;
  item: MaintenanceItem | undefined;
  typeSwitcherProp: TypeSwitcherProp;
  draft: ItemDraft;
  setDraft: Dispatch<SetStateAction<ItemDraft>>;
  firstEdit: boolean;
  setFirstEdit: Dispatch<SetStateAction<boolean>>;
}

export default function MaintenanceEditForm({
  vehicleId,
  item,
  typeSwitcherProp,
  draft,
  setDraft,
  firstEdit,
  setFirstEdit,
}: MaintenanceEditFormProp) {
  const router = useRouter();

  useEffect(() => {
    if (firstEdit) {
      setDraft((previous) => ({
        ...previous,
        name: item?.name ?? "",
        note: item?.note ?? null,
        dateServiced: item?.dateServiced || new Date().toISOString(),
        mileageServiced: item?.mileageServiced ?? previous.mileageServiced,
        intervalKm: item?.intervalKm ?? null,
        intervalTime: item?.intervalTime ?? {
          value: null,
          unit: "month",
        },
      }));

      setFirstEdit(false);
    }
  }, []);

  const theme = useTheme();

  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);

  async function onSave() {
    if (draft.name === "") return;

    if (item != null) {
      await updateMaintenanceItem(vehicleId, item.id, draft);
    } else {
      const newId = Crypto.randomUUID();

      await addMaintenanceItem(vehicleId, {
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

      <View style={{ gap: 12 }}>
        <Text variant="titleLarge" style={{ fontSize: 20, fontWeight: "500" }}>
          Service Details
        </Text>

        <View style={{ flexDirection: "row", width: "100%", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <DatePickerInput
              locale="en"
              label="Date Serviced"
              mode="outlined"
              inputMode="start"
              value={parseDateValue(draft.dateServiced)}
              onChange={(date) => {
                if (date == null) return;

                setDraft((previous) => ({
                  ...previous,
                  dateServiced: date.toISOString(),
                }));
              }}
            />
          </View>

          <TextInput
            style={{ flex: 1 }}
            mode="outlined"
            label="Mileage (km)"
            keyboardType="numeric"
            value={String(draft.mileageServiced)}
            onChangeText={(text) =>
              setDraft((previous) => ({
                ...previous,
                mileageServiced: normalizeOdometer(text),
              }))
            }
          />
        </View>
      </View>

      <View style={{ gap: 12 }}>
        <Text variant="titleLarge" style={{ fontSize: 20, fontWeight: "500" }}>
          Next Service (Optional)
        </Text>

        <TextInput
          mode="outlined"
          label="Interval (km)"
          keyboardType="numeric"
          value={draft.intervalKm?.toString() ?? ""}
          onChangeText={(text) =>
            setDraft((previous) => ({
              ...previous,
              intervalKm: normalizeOptionalNumber(text),
            }))
          }
        />

        <View style={{ gap: 8 }}>
          <Text variant="labelLarge">Time Unit</Text>
          <SegmentedButtons
            value={draft.intervalTime.unit}
            onValueChange={(nextUnit) => {
              setDraft((previous) => ({
                ...previous,
                intervalTime: {
                  ...previous.intervalTime,
                  unit: nextUnit,
                },
              }));
            }}
            buttons={TIME_UNIT_BUTTONS}
          />
        </View>

        <TextInput
          mode="outlined"
          label="Time Interval"
          keyboardType="numeric"
          value={draft.intervalTime.value?.toString() ?? ""}
          onChangeText={(text) =>
            setDraft((previous) => ({
              ...previous,
              intervalTime: {
                ...previous.intervalTime,
                value: normalizeOptionalNumber(text),
              },
            }))
          }
        />
      </View>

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
        title="Delete Item"
        message={`Are you sure you want to delete "${item?.name}"? This cannot be undone.`}
        visible={confirmDialogVisible}
        onConfirm={async () => {
          if (item == null) return;

          await removeMaintenanceItem(vehicleId, item.id);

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

function parseDateValue(value: string): Date | undefined {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
}
