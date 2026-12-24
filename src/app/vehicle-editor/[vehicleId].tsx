import VehicleEditForm from "@/components/vehicle-editor/VehicleEditForm";
import { useLocalSearchParams } from "expo-router";

export default function VehiclePage() {
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();

  return <VehicleEditForm vehicleId={vehicleId} />;
}
