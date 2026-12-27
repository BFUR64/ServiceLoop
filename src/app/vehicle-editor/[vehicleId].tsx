import VehicleEditorForm from "@/components/vehicle-editor/VehicleEditorForm";
import { useLocalSearchParams } from "expo-router";

export default function VehiclePage() {
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();

  return <VehicleEditorForm vehicleId={vehicleId} />;
}
