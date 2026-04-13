export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  documentType: "Cédula de Identidad" | "Cédula de Residencia" | "Pasaporte";
  documentNumber: string;
  birthDate: string; // Fecha de nacimiento
  address: string; // Dirección completa
  hireDate: string; // Fecha de contratación
  position: "Auxiliar de Bodega" | "Bodeguero" | "Asesor Comercial" | "Técnico de Mantenimiento" | "Contador" | "Gerente General"; // Cargo/Puesto
  eps: string; // EPS (Entidad Promotora de Salud)
  salary: number; // Salario mensual
  emergencyContact: string; // Contacto de emergencia
  emergencyPhone: string; // Teléfono de emergencia
  emergencyRelationship: string; // Relación (Madre, Padre, Esposo/a, etc.)
}

export const initialEmployees: Employee[] = [
  {
    id: "EMP-001",
    name: "Roberto Jiménez Morales",
    email: "roberto.jimenez@equiporent.com",
    phone: "+505 8888-1234",
    documentType: "Cédula de Identidad",
    documentNumber: "001-150690-0001A",
    birthDate: "15/06/1990",
    address: "Barrio Los Robles, Casa #45, Managua",
    hireDate: "15/01/2020",
    position: "Supervisor de Almacén",
    eps: "EPS Salud Integral",
    salary: 18000,
    emergencyContact: "María Jiménez",
    emergencyPhone: "+505 8777-5678",
    emergencyRelationship: "Madre",
  },
  {
    id: "EMP-002",
    name: "Ana Martínez López",
    email: "ana.martinez@equiporent.com",
    phone: "+505 8999-2345",
    documentType: "Cédula de Identidad",
    documentNumber: "001-230892-0002B",
    birthDate: "23/08/1992",
    address: "Residencial Las Colinas, Módulo 12, Managua",
    hireDate: "03/06/2021",
    position: "Asistente de Ventas",
    eps: "EPS Salud Integral",
    salary: 15000,
    emergencyContact: "Carlos Martínez",
    emergencyPhone: "+505 8666-9012",
    emergencyRelationship: "Esposo",
  },
  {
    id: "EMP-003",
    name: "Luis Hernández Castro",
    email: "luis.hernandez@equiporent.com",
    phone: "+505 8777-3456",
    documentType: "Cédula de Identidad",
    documentNumber: "001-101188-0003C",
    birthDate: "10/11/1988",
    address: "Colonia Centroamérica, Calle Principal #78, Managua",
    hireDate: "12/09/2022",
    position: "Técnico de Mantenimiento",
    eps: "EPS Salud Integral",
    salary: 16500,
    emergencyContact: "Sandra Castro",
    emergencyPhone: "+505 8555-3456",
    emergencyRelationship: "Esposa",
  },
  {
    id: "EMP-004",
    name: "Patricia Gómez Ruiz",
    email: "patricia.gomez@equiporent.com",
    phone: "+505 8666-4567",
    documentType: "Cédula de Residencia",
    documentNumber: "RES-050395-0004D",
    birthDate: "05/03/1995",
    address: "Barrio San Judas, Casa #22, Managua",
    hireDate: "20/02/2023",
    position: "Asistente Administrativa",
    eps: "EPS Salud Integral",
    salary: 14000,
    emergencyContact: "Jorge Gómez",
    emergencyPhone: "+505 8444-7890",
    emergencyRelationship: "Padre",
  },
  {
    id: "EMP-005",
    name: "Carlos Mendoza Pérez",
    email: "carlos.mendoza@equiporent.com",
    phone: "+505 8555-5678",
    documentType: "Cédula de Identidad",
    documentNumber: "001-280587-0005E",
    birthDate: "28/05/1987",
    address: "Altamira D'Este, Km 5.5 Carretera Masaya, Managua",
    hireDate: "10/03/2019",
    position: "Coordinador de Operaciones",
    eps: "EPS Salud Integral",
    salary: 22000,
    emergencyContact: "Gabriela Pérez",
    emergencyPhone: "+505 8333-2345",
    emergencyRelationship: "Madre",
  },
];