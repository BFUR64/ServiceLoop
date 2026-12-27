import type { VehicleData } from "@/models/service-data";
import { updateVehicle } from "@/state/service-data-mutation";
import { normalizeOdometer } from "@/utils/input-utils";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Card, IconButton, Text, TextInput, Tooltip } from "react-native-paper";
import ViewNoteDialog from "../modals/ViewNoteDialog";

interface VehicleInformationProp {
  vehicleId: string | undefined;
  vehicle: VehicleData | undefined;
}

export default function VehicleInformation({
  vehicleId,
  vehicle,
}: VehicleInformationProp) {
  const router = useRouter();

  const [commentVisible, setCommentVisible] = useState(false);

  const onDismiss = () => {
    setCommentVisible(false);
  };

  const timer = useRef<number | undefined>(undefined);

  function saveDebouncedOdometer(vId: string, odometer: number) {
    if (timer.current != null) {
      clearTimeout(timer.current);
    }

    timer.current = setTimeout(async () => {
      await updateVehicle(vId, {
        currentOdometer: odometer,
      });

      timer.current = undefined;
    }, 500);
  }

  const [currentOdometer, setCurrentOdometer] = useState(
    String(vehicle?.currentOdometer ?? 0),
  );

  useEffect(() => {
    setCurrentOdometer(String(vehicle?.currentOdometer ?? 0));
  }, [vehicleId, vehicle?.currentOdometer]);

  const noVehicle =
    vehicleId == null || vehicleId === "undefined" || vehicle == null;

  return (
    <>
      <Card mode="outlined" style={{ opacity: noVehicle ? 0.75 : 1 }}>
        <Card.Content style={{ padding: 16 }}>
          {noVehicle ? (
            <Text>Select or add a new vehicle</Text>
          ) : (
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <View style={{ gap: 16 }}>
                <Text>
                  {(vehicle.make ?? "--") +
                    " " +
                    (vehicle.model ?? "") +
                    " " +
                    (vehicle.trim ?? "")}
                </Text>
                <Text>
                  {(vehicle.engine ?? "--") +
                    (vehicle.year ? " | " + vehicle.year : "")}
                </Text>
                <View style={{ alignSelf: "flex-start", width: 150 }}>
                  <TextInput
                    mode="outlined"
                    label="Odometer (km)"
                    value={currentOdometer}
                    onChangeText={(text) => {
                      const value = normalizeOdometer(text);
                      setCurrentOdometer(String(value));
                      saveDebouncedOdometer(vehicleId, value);
                    }}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View style={{ gap: 8 }}>
                <Tooltip title="View note">
                  <IconButton
                    style={{ margin: 0 }}
                    mode="outlined"
                    icon={"comment-text"}
                    onPress={() => setCommentVisible(true)}
                  />
                </Tooltip>
                <Tooltip title="Edit item">
                  <IconButton
                    style={{ margin: 0 }}
                    mode="outlined"
                    icon={"pencil"}
                    onPress={() =>
                      router.navigate({
                        pathname: "/vehicle-editor/[vehicleId]",
                        params: { vehicleId },
                      })
                    }
                  />
                </Tooltip>
              </View>
            </View>
          )}
        </Card.Content>
      </Card>
      {vehicle != null && (
        <ViewNoteDialog
          text={vehicle.note}
          visible={commentVisible}
          onDismiss={onDismiss}
        />
      )}
    </>
  );
}
