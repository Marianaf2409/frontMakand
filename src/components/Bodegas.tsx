import { useState } from "react";
import { Search, Package } from "lucide-react";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";

interface Equipment {
  id: string;
  name: string;
  category: string;
  status: "disponible" | "alquilado" | "mantenimiento" | "no-disponible";
  nextMaintenance?: string;
  motorized: boolean;
  rentalPrice: number;
}

const mockEquipment: Equipment[] = [
  {
    id: "EQ-001",
    name: "Excavadora CAT 320D",
    category: "Maquinaria Pesada",
    status: "disponible",
    nextMaintenance: "2026-01-15",
    motorized: true,
    rentalPrice: 450
  },
  {
    id: "EQ-002",
    name: "Taladro Inalámbrico DeWalt",
    category: "Herramientas Eléctricas",
    status: "disponible",
    nextMaintenance: "2026-02-10",
    motorized: false,
    rentalPrice: 15
  },
  {
    id: "EQ-003",
    name: "Martillo Demoledor Bosch",
    category: "Herramientas",
    status: "mantenimiento",
    motorized: true,
    rentalPrice: 35
  },
  {
    id: "EQ-004",
    name: "Andamio Tubular Completo",
    category: "Andamios y Estructuras",
    status: "disponible",
    motorized: false,
    rentalPrice: 25
  },
  {
    id: "EQ-005",
    name: "Compresor de Aire Industrial",
    category: "Equipos Eléctricos",
    status: "mantenimiento",
    motorized: true,
    rentalPrice: 55
  },
  {
    id: "EQ-006",
    name: "Generador Eléctrico 5KW",
    category: "Equipos Eléctricos",
    status: "alquilado",
    nextMaintenance: "2026-03-20",
    motorized: true,
    rentalPrice: 65
  }
];

type MainTab = "principal" | "devolucion";

export function Bodegas() {
  const theme = useTheme();
  const [mainTab, setMainTab] = useState<MainTab>("principal");
  const [searchTerm, setSearchTerm] = useState("");

  // Bodega Principal: Equipos con estado != "Mantenimiento"
  const principalItems = mockEquipment.filter(eq => eq.status !== "mantenimiento");

  // Bodega Devolución: Equipos con estado == "Mantenimiento"
  const devolucionItems = mockEquipment.filter(eq => eq.status === "mantenimiento");

  const filteredPrincipal = principalItems.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredDevolucion = devolucionItems.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: Equipment["status"]) => {
    const statusConfig = {
      "disponible": { color: "bg-green-100 text-green-700", label: "Disponible" },
      "alquilado": { color: "bg-blue-100 text-blue-700", label: "Alquilado" },
      "mantenimiento": { color: "bg-yellow-100 text-yellow-700", label: "Mantenimiento" },
      "no-disponible": { color: "bg-red-100 text-red-700", label: "No Disponible" }
    };
    const config = statusConfig[status];
    return (
      <Badge className={`${config.color} border-0 rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
        {config.label}
      </Badge>
    );
  };

  const getNextMaintenanceDisplay = (nextMaintenance?: string) => {
    if (!nextMaintenance) return "Sin programar";
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const maintenanceDate = new Date(nextMaintenance);
    maintenanceDate.setHours(0, 0, 0, 0);
    
    if (maintenanceDate < today) {
      return <Badge className="bg-red-100 text-red-700 border-0">Mantenimiento atrasado</Badge>;
    } else if (maintenanceDate.getTime() === today.getTime()) {
      return <Badge className="bg-yellow-100 text-yellow-700 border-0">Hoy</Badge>;
    } else {
      return nextMaintenance;
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900 mb-2">
          Gestión de Bodegas
        </h1>
        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
          Administra el inventario de tus bodegas
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="bg-white rounded-[14px] border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-5 h-5 text-blue-600" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Bodega Principal</p>
          </div>
          <p className="font-['Arimo',sans-serif] font-normal text-[30px] text-gray-800">
            {principalItems.length}
          </p>
          <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-500 mt-1">
            equipos disponibles
          </p>
        </div>
        <div className="bg-white rounded-[14px] border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-5 h-5 text-yellow-600" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Bodega Devolución</p>
          </div>
          <p className="font-['Arimo',sans-serif] font-normal text-[30px] text-gray-800">
            {devolucionItems.length}
          </p>
          <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-500 mt-1">
            equipos en mantenimiento
          </p>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <div className="flex gap-4">
          <button
            onClick={() => setMainTab("principal")}
            className={`pb-3 px-4 font-['Arimo',sans-serif] text-[15px] border-b-2 transition-colors ${
              mainTab === "principal" ? "text-gray-900" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
            style={mainTab === "principal" ? { borderBottomColor: theme.primaryColor, color: theme.primaryColor } : {}}
          >
            📦 Bodega Principal ({principalItems.length})
          </button>
          <button
            onClick={() => setMainTab("devolucion")}
            className={`pb-3 px-4 font-['Arimo',sans-serif] text-[15px] border-b-2 transition-colors ${
              mainTab === "devolucion" ? "text-gray-900" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
            style={mainTab === "devolucion" ? { borderBottomColor: theme.primaryColor, color: theme.primaryColor } : {}}
          >
            🔧 Bodega Devolución ({devolucionItems.length})
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-[14px] border border-gray-200 p-4 md:p-6 mb-4 md:mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Buscar equipos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 font-['Arimo',sans-serif]"
          />
        </div>
      </div>

      {/* TAB: BODEGA PRINCIPAL */}
      {mainTab === "principal" && (
        <div className="bg-white rounded-[14px] border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">ID</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Equipo</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Categoría</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Estado</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Próxima Revisión</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Precio Renta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPrincipal.map((eq) => (
                  <tr key={eq.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                      {eq.id}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                        {eq.name}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                      {eq.category}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(eq.status)}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                      {getNextMaintenanceDisplay(eq.nextMaintenance)}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                      ${eq.rentalPrice}/día
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredPrincipal.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                No se encontraron equipos en la bodega principal
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB: BODEGA DEVOLUCIÓN */}
      {mainTab === "devolucion" && (
        <div className="bg-white rounded-[14px] border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">ID</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Equipo</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Categoría</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Estado</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Próxima Revisión</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Precio Renta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredDevolucion.map((eq) => (
                  <tr key={eq.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                      {eq.id}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                        {eq.name}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                      {eq.category}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(eq.status)}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                      {getNextMaintenanceDisplay(eq.nextMaintenance)}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                      ${eq.rentalPrice}/día
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredDevolucion.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                No se encontraron equipos en la bodega de devolución
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
