import { useState } from "react";
import { MapPin, Truck, Search, Plus, Eye, Edit, Trash2, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";
import { Vehiculos } from "./Vehiculos";

interface Domicilio {
  id: string;
  idPedido: string;
  idVehiculo: string;
  placaVehiculo: string;
  estado: "en-camino" | "entregado" | "pendiente";
  tipoMovimiento: "entrega" | "devolucion";
  indicaciones: string;
}

const mockDomicilios: Domicilio[] = [
  {
    id: "DOM-001",
    idPedido: "PED-2024-045",
    idVehiculo: "VEH-001",
    placaVehiculo: "ABC-123",
    estado: "en-camino",
    tipoMovimiento: "entrega",
    indicaciones: "Entregar en portería principal, solicitar firma del supervisor"
  },
  {
    id: "DOM-002",
    idPedido: "PED-2024-046",
    idVehiculo: "VEH-002",
    placaVehiculo: "DEF-456",
    estado: "entregado",
    tipoMovimiento: "entrega",
    indicaciones: "Cliente recibió conforme, equipo verificado en sitio"
  },
  {
    id: "DOM-003",
    idPedido: "PED-2024-047",
    idVehiculo: "VEH-003",
    placaVehiculo: "GHI-789",
    estado: "pendiente",
    tipoMovimiento: "devolucion",
    indicaciones: "Recoger en bodega externa, coordinar con almacenista"
  },
];

const mockVehiculos = [
  { id: "VEH-001", placa: "ABC-123", tipo: "Camión" },
  { id: "VEH-002", placa: "DEF-456", tipo: "Camioneta" },
  { id: "VEH-003", placa: "GHI-789", tipo: "Furgón" },
];

function DomiciliosTab() {
  const theme = useTheme();
  const [domicilios, setDomicilios] = useState<Domicilio[]>(mockDomicilios);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedDomicilio, setSelectedDomicilio] = useState<Domicilio | null>(null);

  const [formData, setFormData] = useState({
    id: "",
    idPedido: "",
    idVehiculo: "",
    estado: "pendiente" as "en-camino" | "entregado" | "pendiente",
    tipoMovimiento: "entrega" as "entrega" | "devolucion",
    indicaciones: "",
  });

  const filteredDomicilios = domicilios.filter(dom =>
    dom.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dom.idPedido.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", domicilio?: Domicilio) => {
    setViewMode(mode);
    if (domicilio && mode === "edit") {
      setSelectedDomicilio(domicilio);
      setFormData({
        id: domicilio.id,
        idPedido: domicilio.idPedido,
        idVehiculo: domicilio.idVehiculo,
        estado: domicilio.estado,
        tipoMovimiento: domicilio.tipoMovimiento,
        indicaciones: domicilio.indicaciones,
      });
    } else {
      setFormData({
        id: `DOM-${String(domicilios.length + 1).padStart(3, '0')}`,
        idPedido: "",
        idVehiculo: "",
        estado: "pendiente",
        tipoMovimiento: "entrega",
        indicaciones: "",
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedDomicilio(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.idPedido || !formData.idVehiculo) {
      toast.error("Por favor complete los campos requeridos");
      return;
    }

    if (viewMode === "create") {
      const newDomicilio: Domicilio = { ...formData };
      setDomicilios([...domicilios, newDomicilio]);
      toast.success("Domicilio registrado exitosamente");
    } else if (viewMode === "edit" && selectedDomicilio) {
      setDomicilios(domicilios.map(d => 
        d.id === selectedDomicilio.id ? { ...formData } : d
      ));
      toast.success("Domicilio actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleViewDetail = (domicilio: Domicilio) => {
    setSelectedDomicilio(domicilio);
    setShowDetailModal(true);
  };

  const handleChangeStatus = (domicilio: Domicilio, newStatus: "en-camino" | "entregado" | "pendiente") => {
    setDomicilios(domicilios.map(d =>
      d.id === domicilio.id ? { ...d, estado: newStatus } : d
    ));
    toast.success(`Estado cambiado a ${newStatus}`);
  };

  const handleDeleteClick = (domicilio: Domicilio) => {
    setSelectedDomicilio(domicilio);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedDomicilio) {
      setDomicilios(domicilios.filter(d => d.id !== selectedDomicilio.id));
      toast.success("Domicilio eliminado exitosamente");
    }
    setShowDeleteModal(false);
    setSelectedDomicilio(null);
  };

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case "en-camino":
        return <Badge className="bg-blue-100 text-blue-800 border-0">En camino</Badge>;
      case "entregado":
        return <Badge className="bg-green-100 text-green-800 border-0">Entregado</Badge>;
      case "pendiente":
        return <Badge className="bg-yellow-100 text-yellow-800 border-0">Pendiente</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-0">{estado}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-['Arimo',sans-serif] font-normal text-[24px] text-gray-900">
            Gestión de Domicilios
          </h2>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Administra entregas y devoluciones de pedidos
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          className="text-white"
          style={{ backgroundColor: theme.primaryColor }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Domicilio
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="Buscar por ID de domicilio o ID de pedido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">
                  ID Domicilio
                </th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">
                  ID Pedido
                </th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">
                  Placa del Vehículo
                </th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">
                  Estado
                </th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredDomicilios.map((domicilio) => (
                <tr key={domicilio.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {domicilio.id}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {domicilio.idPedido}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {domicilio.placaVehiculo}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getStatusBadge(domicilio.estado)}
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetail(domicilio)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalle"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal("edit", domicilio)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(domicilio)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredDomicilios.length === 0 && (
          <div className="text-center py-12">
            <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron domicilios
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-['Arimo',sans-serif] font-bold text-gray-900">
                {viewMode === "create" ? "Registrar Domicilio" : "Editar Domicilio"}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID del Domicilio
                  </label>
                  <Input
                    type="text"
                    value={formData.id}
                    disabled
                    className="bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID del Pedido *
                  </label>
                  <Input
                    type="text"
                    value={formData.idPedido}
                    onChange={(e) => setFormData({ ...formData, idPedido: e.target.value })}
                    placeholder="Ej: PED-2024-001"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vehículo *
                  </label>
                  <select
                    value={formData.idVehiculo}
                    onChange={(e) => setFormData({ ...formData, idVehiculo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  >
                    <option value="">Seleccionar vehículo...</option>
                    {mockVehiculos.map((vehiculo) => (
                      <option key={vehiculo.id} value={vehiculo.id}>
                        {vehiculo.id} - {vehiculo.placa} ({vehiculo.tipo})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Movimiento *
                  </label>
                  <select
                    value={formData.tipoMovimiento}
                    onChange={(e) => setFormData({ ...formData, tipoMovimiento: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  >
                    <option value="entrega">Entrega</option>
                    <option value="devolucion">Devolución</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado del Domicilio *
                  </label>
                  <select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en-camino">En camino</option>
                    <option value="entregado">Entregado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Indicaciones / Notas Adicionales
                </label>
                <textarea
                  value={formData.indicaciones}
                  onChange={(e) => setFormData({ ...formData, indicaciones: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={4}
                  placeholder="Ingrese indicaciones especiales para el domicilio..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseModal}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="text-white"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  {viewMode === "create" ? "Registrar" : "Actualizar"} Domicilio
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedDomicilio && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-['Arimo',sans-serif] font-bold text-gray-900">
                Detalle del Domicilio - {selectedDomicilio.id}
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID Domicilio</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedDomicilio.id}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID Pedido</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedDomicilio.idPedido}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID Vehículo</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedDomicilio.idVehiculo}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Estado</p>
                  <div className="mt-1">{getStatusBadge(selectedDomicilio.estado)}</div>
                </div>
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Tipo de Movimiento</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900 capitalize">
                    {selectedDomicilio.tipoMovimiento === "entrega" ? "Entrega" : "Devolución"}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Indicaciones</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                    {selectedDomicilio.indicaciones || "Sin indicaciones especiales"}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDetailModal(false)}
              >
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedDomicilio && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar eliminación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas eliminar el domicilio <strong>{selectedDomicilio.id}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedDomicilio(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={confirmDelete}
                  className="bg-red-600 text-white hover:bg-red-700"
                >
                  Eliminar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Domicilios() {
  const [activeTab, setActiveTab] = useState("domicilios");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-['Arimo',sans-serif] font-bold text-gray-900">
          Domicilios y Vehículos
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Gestión de entregas y flota de vehículos
        </p>
      </div>

      {/* Tabs horizontales */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full justify-start border-b border-gray-200 bg-transparent rounded-none h-auto p-0">
          <TabsTrigger
            value="domicilios"
            className="data-[state=active]:border-b-2 data-[state=active]:border-[#FF6B35] rounded-none px-6 py-3"
          >
            <MapPin className="w-4 h-4 mr-2" />
            Domicilios
          </TabsTrigger>
          <TabsTrigger
            value="vehiculos"
            className="data-[state=active]:border-b-2 data-[state=active]:border-[#FF6B35] rounded-none px-6 py-3"
          >
            <Truck className="w-4 h-4 mr-2" />
            Vehículos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="domicilios" className="mt-6">
          <DomiciliosTab />
        </TabsContent>

        <TabsContent value="vehiculos" className="mt-6">
          <Vehiculos />
        </TabsContent>
      </Tabs>
    </div>
  );
}