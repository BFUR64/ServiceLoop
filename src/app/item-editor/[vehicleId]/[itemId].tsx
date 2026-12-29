import ItemEditorForm from "@/components/item-editor/ItemEditorForm";
import { useLocalSearchParams } from "expo-router";

export default function ItemEditPage() {
  const { vehicleId, itemId } = useLocalSearchParams<{
    vehicleId: string;
    itemId: string;
  }>();

  return <ItemEditorForm vehicleId={vehicleId} itemId={itemId} />;
}
