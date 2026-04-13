export interface Equipment {
  id: string;
  name: string;
  category: string;
  quantity: number;
  available: number;
  rented: number;
  price: number;
  status: "available" | "unavailable";
  maintenanceStatus: "active" | "in-maintenance";
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
}

export const initialStock: Equipment[] = [
  {
    id: "EQ-001",
    name: "Excavadora CAT 320D",
    category: "Maquinaria Pesada",
    quantity: 5,
    available: 3,
    rented: 2,
    price: 85000,
    status: "available",
    maintenanceStatus: "active",
    lastMaintenanceDate: "2023-10-01",
    nextMaintenanceDate: "2024-01-01",
  },
  {
    id: "EQ-002",
    name: "Retroexcavadora JCB 3CX",
    category: "Maquinaria Pesada",
    quantity: 3,
    available: 1,
    rented: 2,
    price: 65000,
    status: "unavailable",
    maintenanceStatus: "in-maintenance",
    lastMaintenanceDate: "2023-09-15",
    nextMaintenanceDate: "2023-12-15",
  },
  {
    id: "EQ-003",
    name: "Compresor de Aire 185 CFM",
    category: "Herramientas",
    quantity: 10,
    available: 7,
    rented: 3,
    price: 12000,
    status: "available",
    maintenanceStatus: "active",
    lastMaintenanceDate: "2023-08-20",
    nextMaintenanceDate: "2024-02-20",
  },
  {
    id: "EQ-004",
    name: "Grúa Torre Liebherr",
    category: "Maquinaria Pesada",
    quantity: 2,
    available: 1,
    rented: 1,
    price: 150000,
    status: "available",
    maintenanceStatus: "active",
    lastMaintenanceDate: "2023-11-01",
    nextMaintenanceDate: "2024-05-01",
  },
  {
    id: "EQ-005",
    name: "Martillo Neumático",
    category: "Herramientas",
    quantity: 15,
    available: 10,
    rented: 5,
    price: 8000,
    status: "available",
    maintenanceStatus: "active",
    lastMaintenanceDate: "2023-09-10",
    nextMaintenanceDate: "2024-03-10",
  },
  {
    id: "EQ-006",
    name: "Mezcladora de Concreto",
    category: "Maquinaria",
    quantity: 8,
    available: 5,
    rented: 3,
    price: 25000,
    status: "available",
    maintenanceStatus: "active",
    lastMaintenanceDate: "2023-10-15",
    nextMaintenanceDate: "2024-04-15",
  },
  {
    id: "EQ-007",
    name: "Generador Diesel 100KW",
    category: "Equipos Eléctricos",
    quantity: 6,
    available: 4,
    rented: 2,
    price: 45000,
    status: "available",
    maintenanceStatus: "active",
    lastMaintenanceDate: "2023-11-05",
    nextMaintenanceDate: "2024-05-05",
  },
];