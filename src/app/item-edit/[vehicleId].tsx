import ItemEditForm from "@/components/item-editor/ItemEditForm";
import { useLocalSearchParams } from "expo-router";

export default function ItemEditPage() {
  const { vehicleId } = useLocalSearchParams<{
    vehicleId: string;
  }>();

  return <ItemEditForm vehicleId={vehicleId} />;
}
