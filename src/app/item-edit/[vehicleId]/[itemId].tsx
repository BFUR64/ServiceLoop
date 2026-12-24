import ItemEditForm from "@/components/item-editor/ItemEditForm";
import { useLocalSearchParams } from "expo-router";

export default function ItemEditPage() {
  const { vehicleId, itemId } = useLocalSearchParams<{
    vehicleId: string;
    itemId: string;
  }>();

  return <ItemEditForm vehicleId={vehicleId} itemId={itemId} />;
}
