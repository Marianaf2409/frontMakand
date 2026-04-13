import { useState } from "react";
import { Search, Calendar, Eye } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

interface Rental {
  id: string;
  equipment: string;
  client: string;
  startDate: string;
  endDate: string;
  dailyRate: number;
  status: "active" | "pending" | "completed";
}

const mockRentals: Rental[] = [
  {
    id: "R-001",
    equipment: "Excavadora CAT 320",
    client: "Constructora López",
    startDate: "2025-11-01",
    endDate: "2025-11-15",
    dailyRate: 450,
    status: "active",
  },
  {
    id: "R-002",
    equipment: "Compactadora Vibrante",
    client: "Obras Martínez",
    startDate: "2025-11-03",
    endDate: "2025-11-10",
    dailyRate: 150,
    status: "active",
  },
  {
    id: "R-003",
    equipment: "Grúa Torre 50m",
    client: "Edificaciones SA",
    startDate: "2025-11-05",
    endDate: "2025-12-05",
    dailyRate: 850,
    status: "active",
  },
  {
    id: "R-004",
    equipment: "Minicargadora Bobcat",
    client: "Pavimentos del Sur",
    startDate: "2025-11-08",
    endDate: "2025-11-12",
    dailyRate: 320,
    status: "pending",
  },
  {
    id: "R-005",
    equipment: "Retroexcavadora JCB",
    client: "Constructora López",
    startDate: "2025-10-20",
    endDate: "2025-10-30",
    dailyRate: 380,
    status: "completed",
  },
];

export function ActiveRentals() {
  const [searchTerm, setSearchTerm] = useState("");
  const [rentals] = useState<Rental[]>(mockRentals);

  const filteredRentals = rentals.filter(
    (rental) =>
      rental.equipment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rental.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rental.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: Rental["status"]) => {
    const variants = {
      active: { label: "Activo", className: "bg-green-100 text-green-700" },
      pending: { label: "Pendiente", className: "bg-yellow-100 text-yellow-700" },
      completed: { label: "Completado", className: "bg-gray-100 text-gray-700" },
    };
    const variant = variants[status];
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  const calculateTotal = (dailyRate: number, startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return dailyRate * days;
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">Alquileres</h1>
        <p className="text-gray-600">Gestiona todos los alquileres de equipos</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Buscar alquileres..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Equipo</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha Inicio</TableHead>
                <TableHead>Fecha Fin</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRentals.map((rental) => {
                const total = calculateTotal(rental.dailyRate, rental.startDate, rental.endDate);
                return (
                  <TableRow key={rental.id}>
                    <TableCell>{rental.id}</TableCell>
                    <TableCell>{rental.equipment}</TableCell>
                    <TableCell>{rental.client}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(rental.startDate).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(rental.endDate).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>${total.toLocaleString()}</TableCell>
                    <TableCell>{getStatusBadge(rental.status)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
