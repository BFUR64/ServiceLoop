import ItemEditorForm from "@/components/item-editor/ItemEditorForm";
import { useLocalSearchParams } from "expo-router";

export default function ItemEditPage() {
  const { vehicleId } = useLocalSearchParams<{
    vehicleId: string;
  }>();

  return <ItemEditorForm vehicleId={vehicleId} />;
}
