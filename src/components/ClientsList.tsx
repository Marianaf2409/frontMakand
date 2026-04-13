import { useState } from "react";
import { Search, Plus, Mail, Phone, Edit } from "lucide-react";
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

interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  activeRentals: number;
  totalSpent: number;
  status: "active" | "inactive";
}

const mockClients: Client[] = [
  {
    id: "C-001",
    name: "Carlos López",
    company: "Constructora López",
    email: "carlos@constructoralopez.com",
    phone: "+34 612 345 678",
    activeRentals: 2,
    totalSpent: 15420,
    status: "active",
  },
  {
    id: "C-002",
    name: "Ana Martínez",
    company: "Obras Martínez",
    email: "ana@obrasmartinez.com",
    phone: "+34 623 456 789",
    activeRentals: 1,
    totalSpent: 8900,
    status: "active",
  },
  {
    id: "C-003",
    name: "Juan García",
    company: "Edificaciones SA",
    email: "juan@edificacionessa.com",
    phone: "+34 634 567 890",
    activeRentals: 1,
    totalSpent: 32500,
    status: "active",
  },
  {
    id: "C-004",
    name: "María Rodríguez",
    company: "Pavimentos del Sur",
    email: "maria@pavimentosdelsur.com",
    phone: "+34 645 678 901",
    activeRentals: 0,
    totalSpent: 5600,
    status: "active",
  },
  {
    id: "C-005",
    name: "Pedro Sánchez",
    company: "Demoliciones PS",
    email: "pedro@demolicionesps.com",
    phone: "+34 656 789 012",
    activeRentals: 0,
    totalSpent: 3200,
    status: "inactive",
  },
];

export function ClientsList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [clients] = useState<Client[]>(mockClients);

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: Client["status"]) => {
    return status === "active" ? (
      <Badge className="bg-green-100 text-green-700">Activo</Badge>
    ) : (
      <Badge className="bg-gray-100 text-gray-700">Inactivo</Badge>
    );
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">Clientes</h1>
        <p className="text-gray-600">Gestiona tus clientes y sus alquileres</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Buscar clientes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Cliente
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Alquileres Activos</TableHead>
                <TableHead>Total Gastado</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell>
                    <div>
                      <p>{client.name}</p>
                      <p className="text-sm text-gray-500">{client.id}</p>
                    </div>
                  </TableCell>
                  <TableCell>{client.company}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-600">{client.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-600">{client.phone}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{client.activeRentals}</Badge>
                  </TableCell>
                  <TableCell>${client.totalSpent.toLocaleString()}</TableCell>
                  <TableCell>{getStatusBadge(client.status)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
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
