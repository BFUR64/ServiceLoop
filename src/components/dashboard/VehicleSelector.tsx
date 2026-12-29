import type { ServiceData, VehicleData } from "@/models/service-data";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Button, Menu, useTheme } from "react-native-paper";

interface VehcileSelectorProp {
  serviceData: ServiceData;
  vehicle: VehicleData | undefined;
}

export default function VehicleSelector({
  serviceData,
  vehicle,
}: VehcileSelectorProp) {
  const router = useRouter();

  const theme = useTheme();

  const [visible, setVisible] = useState(false);

  const hasVehicles = serviceData.vehicles.length > 0;

  return (
    <Menu
      visible={visible}
      onDismiss={() => setVisible(false)}
      anchor={
        <Button
          mode="outlined"
          disabled={!hasVehicles}
          onPress={() => setVisible(true)}
          labelStyle={{ color: theme.colors.onSurface, flexShrink: 1 }}
          style={{
            backgroundColor: theme.colors.background,
            alignSelf: "flex-start",
            maxWidth: "100%",
          }}
        >
          {vehicle != null
            ? vehicle.nickname
            : hasVehicles
              ? "Select a Vehicle"
              : "No Vehicles"}
        </Button>
      }
    >
      {serviceData.vehicles.map((vehicle) => (
        <Menu.Item
          key={vehicle.id}
          title={vehicle.nickname}
          onPress={() => {
            router.setParams({
              vehicleId: vehicle.id,
            });
            setVisible(false);
          }}
        />
      ))}
    </Menu>
  );
}
