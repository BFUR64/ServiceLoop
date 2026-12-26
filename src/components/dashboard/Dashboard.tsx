import { useServiceData } from "@/hooks/use-service-data";
import type {
  IntervalTime,
  MaintenanceItem,
  TaskItem,
  VehicleData,
} from "@/models/service-data";
import { convertMsToDay, convertToDay } from "@/utils/time-calculator";
import { ScrollView, View } from "react-native";
import { Divider, Surface, Text } from "react-native-paper";
import Animated, { LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddVehicleButton from "./AddVehicleButton";
import ItemsRow from "./ItemsRow";
import VehicleInformation from "./VehicleInformation";
import VehicleSelector from "./VehicleSelector";
import MaintenanceCard from "./item-card/MaintenanceCard";
import { TaskCard } from "./item-card/TaskCard";

interface DashboardProp {
  selectedVehicleId?: string;
}

export default function Dashboard({ selectedVehicleId }: DashboardProp) {
  const serviceData = useServiceData();

  const vehicleId = selectedVehicleId;

  const vehicle = serviceData.vehicles.find(
    (vehicle) => vehicle.id === vehicleId,
  );

  const sortedTaskItems = sortTaskItems(vehicle);
  const sortedMaintenanceItems = sortMaintenanceItems(vehicle);

  const insets = useSafeAreaInsets();

  return (
    <Surface
      style={{
        flex: 1,
        gap: 8,
        padding: 16,
        paddingTop: 8,
        paddingBottom: insets.bottom + 16,
      }}
    >
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ flexShrink: 1, minWidth: 0 }}>
            <VehicleSelector serviceData={serviceData} vehicle={vehicle} />
          </View>
          <View style={{ flexShrink: 0 }}>
            <AddVehicleButton />
          </View>
        </View>
        <VehicleInformation vehicleId={vehicleId} vehicle={vehicle} />
      </View>

      {vehicleId != null && vehicle != null && (
        <>
          <ItemsRow vehicleId={vehicleId} />
          <Divider />
          <ScrollView>
            <View style={{ gap: 16 }}>
              <Text>Task</Text>
              {sortedTaskItems?.map((item) => (
                <Animated.View
                  key={item.id}
                  layout={LinearTransition.duration(300)}
                >
                  <TaskCard
                    key={item.id}
                    vehicleId={vehicleId}
                    currentOdometer={vehicle.currentOdometer}
                    itemId={item.id}
                    itemName={item.name}
                    itemNote={item.note}
                    priority={item.priority}
                  />
                </Animated.View>
              ))}
              <Text>Maintenance</Text>
              {sortedMaintenanceItems?.map(({ item, due }) => (
                <Animated.View
                  key={item.id}
                  layout={LinearTransition.duration(300)}
                >
                  <MaintenanceCard
                    key={item.id}
                    vehicleId={vehicleId}
                    itemId={item.id}
                    name={item.name}
                    itemNote={item.note}
                    dateServiced={item.dateServiced}
                    mileageServiced={item.mileageServiced}
                    intervalKm={item.intervalKm}
                    intervalTime={item.intervalTime}
                    currentOdometer={vehicle.currentOdometer}
                    priority={item.priority}
                    progressBar={due}
                  />
                </Animated.View>
              ))}
            </View>
          </ScrollView>
        </>
      )}
    </Surface>
  );
}

function sortMaintenanceItems(
  vehicle: VehicleData | undefined,
): { item: MaintenanceItem; due: number }[] | undefined {
  return vehicle?.maintenanceItems
    .map((item) => ({
      item,
      due: calculateDue({
        ...item,
        currentOdometer: vehicle.currentOdometer,
      }),
    }))
    .sort((a, b) => {
      const priorityDiff = Number(b.item.priority) - Number(a.item.priority);

      if (priorityDiff !== 0) return priorityDiff;

      const dueDiff = a.due - b.due;

      if (dueDiff !== 0) return dueDiff;

      return a.item.name.localeCompare(b.item.name);
    });
}

function sortTaskItems(
  vehicle: VehicleData | undefined,
): TaskItem[] | undefined {
  return vehicle?.taskItems
    ? [...vehicle.taskItems].sort(
        (a, b) => Number(b.priority) - Number(a.priority),
      )
    : undefined;
}

interface CalculateDueProp {
  dateServiced: string;
  mileageServiced: number;
  intervalKm: number | null;
  intervalTime: IntervalTime;
  currentOdometer: number;
}

function calculateDue({
  dateServiced,
  mileageServiced,
  intervalKm,
  intervalTime,
  currentOdometer,
}: CalculateDueProp) {
  const ratios: number[] = [];

  // Distance-based progress
  if (intervalKm !== null && intervalKm > 0) {
    const kmSince = currentOdometer - mileageServiced;
    ratios.push(kmSince / intervalKm);
  }

  // Time-based progress
  if (intervalTime.value !== null && intervalTime.value > 0) {
    const intervalDays = convertToDay(intervalTime.unit, intervalTime.value);
    const daysSince = convertMsToDay(
      Date.now() - new Date(dateServiced).getTime(),
    );
    ratios.push(daysSince / intervalDays);
  }

  // No maintenance interval configured
  if (ratios.length === 0) return 100;

  // Worst-case = whichever is furthest along
  const worst = Math.max(...ratios);

  // Flip to countdown: 1 = healthy, 0 = due, no minimum clamp for sorting
  return Math.min(1, 1 - worst);
}
