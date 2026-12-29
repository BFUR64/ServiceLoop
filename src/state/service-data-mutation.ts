import { emptyServiceData } from "@/models/empty-data";
import type {
    MaintenanceItem,
    TaskItem,
    VehicleData,
} from "@/models/service-data";
import { loadFromDb, saveToDb } from "./service-data-database";
import { getServiceData, notify, setServiceData } from "./service-data-store";

export async function loadData() {
  const loadedServiceData = await loadFromDb();

  const serviceData = loadedServiceData ?? emptyServiceData;

  if (loadedServiceData == undefined) {
    await saveToDb(serviceData);
  }

  setServiceData(serviceData);
  notify();
}

export async function addVehicle(data: VehicleData) {
  let serviceData = getServiceData();

  serviceData = {
    ...serviceData,
    revision: serviceData.revision + 1,
    vehicles: [...serviceData.vehicles, data],
  };

  setServiceData(serviceData);
  await saveToDb(serviceData);
  notify();
}

export async function updateVehicle(
  vId: string,
  changes: Partial<VehicleData>,
) {
  let serviceData = getServiceData();

  serviceData = {
    ...serviceData,
    revision: serviceData.revision + 1,
    vehicles: serviceData.vehicles.map((vehicle) =>
      vehicle.id === vId
        ? {
            ...vehicle,
            ...changes,
          }
        : vehicle,
    ),
  };

  setServiceData(serviceData);
  await saveToDb(serviceData);
  notify();
}

export async function removeVehicle(vId: string) {
  let serviceData = getServiceData();

  serviceData = {
    ...serviceData,
    revision: serviceData.revision + 1,
    vehicles: serviceData.vehicles.filter((vehicle) => vehicle.id !== vId),
  };

  setServiceData(serviceData);
  await saveToDb(serviceData);
  notify();
}

export async function addTaskItem(vId: string, data: TaskItem) {
  let serviceData = getServiceData();

  serviceData = {
    ...serviceData,
    revision: serviceData.revision + 1,
    vehicles: serviceData.vehicles.map((vehicle) =>
      vehicle.id === vId
        ? {
            ...vehicle,
            taskItems: [...vehicle.taskItems, data],
          }
        : vehicle,
    ),
  };

  setServiceData(serviceData);
  await saveToDb(serviceData);
  notify();
}

export async function addMaintenanceItem(vId: string, data: MaintenanceItem) {
  let serviceData = getServiceData();

  serviceData = {
    ...serviceData,
    revision: serviceData.revision + 1,
    vehicles: serviceData.vehicles.map((vehicle) =>
      vehicle.id === vId
        ? {
            ...vehicle,
            maintenanceItems: [...vehicle.maintenanceItems, data],
          }
        : vehicle,
    ),
  };

  setServiceData(serviceData);
  await saveToDb(serviceData);
  notify();
}

export async function updateTaskItem(
  vId: string,
  sId: string,
  changes: Partial<TaskItem>,
) {
  let serviceData = getServiceData();

  serviceData = {
    ...serviceData,
    revision: serviceData.revision + 1,
    vehicles: serviceData.vehicles.map((vehicle) =>
      vehicle.id === vId
        ? {
            ...vehicle,
            taskItems: vehicle.taskItems.map((item) =>
              item.id === sId
                ? {
                    ...item,
                    ...changes,
                  }
                : item,
            ),
          }
        : vehicle,
    ),
  };

  setServiceData(serviceData);
  await saveToDb(serviceData);
  notify();
}

export async function updateMaintenanceItem(
  vId: string,
  sId: string,
  changes: Partial<MaintenanceItem>,
) {
  let serviceData = getServiceData();

  serviceData = {
    ...serviceData,
    revision: serviceData.revision + 1,
    vehicles: serviceData.vehicles.map((vehicle) =>
      vehicle.id === vId
        ? {
            ...vehicle,
            maintenanceItems: vehicle.maintenanceItems.map((item) =>
              item.id === sId
                ? {
                    ...item,
                    ...changes,
                  }
                : item,
            ),
          }
        : vehicle,
    ),
  };

  setServiceData(serviceData);
  await saveToDb(serviceData);
  notify();
}

export async function removeTaskItem(vId: string, sId: string) {
  let serviceData = getServiceData();

  serviceData = {
    ...serviceData,
    revision: serviceData.revision + 1,
    vehicles: serviceData.vehicles.map((vehicle) =>
      vehicle.id === vId
        ? {
            ...vehicle,
            taskItems: vehicle.taskItems.filter((item) => item.id !== sId),
          }
        : vehicle,
    ),
  };

  setServiceData(serviceData);
  await saveToDb(serviceData);
  notify();
}

export async function removeMaintenanceItem(vId: string, sId: string) {
  let serviceData = getServiceData();

  serviceData = {
    ...serviceData,
    revision: serviceData.revision + 1,
    vehicles: serviceData.vehicles.map((vehicle) =>
      vehicle.id === vId
        ? {
            ...vehicle,
            maintenanceItems: vehicle.maintenanceItems.filter(
              (item) => item.id !== sId,
            ),
          }
        : vehicle,
    ),
  };

  setServiceData(serviceData);
  await saveToDb(serviceData);
  notify();
}
