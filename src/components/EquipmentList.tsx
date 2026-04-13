import { useState } from "react";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

interface Equipment {
  id: string;
  name: string;
  category: string;
  status: "available" | "rented" | "maintenance";
  dailyRate: number;
  serialNumber: string;
}

const mockEquipment: Equipment[] = [
  {
    id: "1",
    name: "Excavadora CAT 320",
    category: "Excavadoras",
    status: "rented",
    dailyRate: 450,
    serialNumber: "EXC-001",
  },
  {
    id: "2",
    name: "Retroexcavadora JCB",
    category: "Retroexcavadoras",
    status: "available",
    dailyRate: 380,
    serialNumber: "RET-002",
  },
  {
    id: "3",
    name: "Compactadora Vibrante",
    category: "Compactadoras",
    status: "rented",
    dailyRate: 150,
    serialNumber: "COM-003",
  },
  {
    id: "4",
    name: "Minicargadora Bobcat",
    category: "Minicargadoras",
    status: "available",
    dailyRate: 320,
    serialNumber: "MIN-004",
  },
  {
    id: "5",
    name: "Martillo Hidráulico",
    category: "Herramientas",
    status: "maintenance",
    dailyRate: 180,
    serialNumber: "MAR-005",
  },
  {
    id: "6",
    name: "Grúa Torre 50m",
    category: "Grúas",
    status: "rented",
    dailyRate: 850,
    serialNumber: "GRU-006",
  },
];

export function EquipmentList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [equipment] = useState<Equipment[]>(mockEquipment);

  const filteredEquipment = equipment.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: Equipment["status"]) => {
    const variants = {
      available: { label: "Disponible", className: "bg-green-100 text-green-700" },
      rented: { label: "Alquilado", className: "bg-blue-100 text-blue-700" },
      maintenance: { label: "Mantenimiento", className: "bg-orange-100 text-orange-700" },
    };
    const variant = variants[status];
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">Equipos</h1>
        <p className="text-gray-600">Gestiona tu inventario de equipos de construcción</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Buscar equipos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Equipo
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Equipo</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Serial</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Tarifa Diaria</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEquipment.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell className="text-gray-600">{item.serialNumber}</TableCell>
                  <TableCell>{getStatusBadge(item.status)}</TableCell>
                  <TableCell>${item.dailyRate}/día</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
