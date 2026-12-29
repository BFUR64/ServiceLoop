import Dashboard from "@/components/dashboard/Dashboard";
import { useLocalSearchParams } from "expo-router";

export default function DashboardPage() {
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();

  return <Dashboard selectedVehicleId={vehicleId} />;
}
