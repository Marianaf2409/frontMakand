import { useState } from "react";
import { Search, Plus, Edit, X, Eye, Trash2, Truck } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Vehicle {
  id: string;
  marca: string;
  modelo: string;
  placa: string;
  estado: "activo" | "inactivo";
  capacidadKg: number;
}

const mockVehicles: Vehicle[] = [
  {
    id: "VEH-001",
    marca: "Toyota",
    modelo: "Hilux 2022",
    placa: "ABC-123",
    estado: "activo",
    capacidadKg: 1000
  },
  {
    id: "VEH-002",
    marca: "Ford",
    modelo: "F-150 2021",
    placa: "DEF-456",
    estado: "activo",
    capacidadKg: 1200
  },
  {
    id: "VEH-003",
    marca: "Chevrolet",
    modelo: "Silverado 2020",
    placa: "GHI-789",
    estado: "inactivo",
    capacidadKg: 1100
  }
];

export function Vehiculos() {
  const theme = useTheme();
  const [vehicles, setVehicles] = useState<Vehicle[]>(mockVehicles);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<{vehicle: Vehicle, newStatus: "activo" | "inactivo"} | null>(null);

  const [formData, setFormData] = useState({
    id: "",
    marca: "",
    modelo: "",
    placa: "",
    estado: "activo" as "activo" | "inactivo",
    capacidadKg: "",
  });

  const filteredVehicles = vehicles.filter(v =>
    v.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.marca.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.modelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.placa.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", vehicle?: Vehicle) => {
    setViewMode(mode);
    if (vehicle && mode === "edit") {
      setSelectedVehicle(vehicle);
      setFormData({
        id: vehicle.id,
        marca: vehicle.marca,
        modelo: vehicle.modelo,
        placa: vehicle.placa,
        estado: vehicle.estado,
        capacidadKg: vehicle.capacidadKg.toString(),
      });
    } else {
      setFormData({
        id: `VEH-${String(vehicles.length + 1).padStart(3, '0')}`,
        marca: "",
        modelo: "",
        placa: "",
        estado: "activo",
        capacidadKg: "",
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedVehicle(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.marca || !formData.modelo || !formData.placa || !formData.capacidadKg) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    const vehicleData: Vehicle = {
      id: formData.id,
      marca: formData.marca,
      modelo: formData.modelo,
      placa: formData.placa,
      estado: formData.estado,
      capacidadKg: parseFloat(formData.capacidadKg),
    };

    if (viewMode === "create") {
      setVehicles([...vehicles, vehicleData]);
      toast.success("Vehículo registrado exitosamente");
    } else if (viewMode === "edit" && selectedVehicle) {
      setVehicles(vehicles.map(v => 
        v.id === selectedVehicle.id ? vehicleData : v
      ));
      toast.success("Vehículo actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleViewDetails = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setShowDetailsModal(true);
  };

  const handleStatusToggle = (vehicle: Vehicle) => {
    const newStatus = vehicle.estado === "activo" ? "inactivo" : "activo";
    setPendingStatusChange({ vehicle, newStatus });
    setShowStatusModal(true);
  };

  const confirmStatusChange = () => {
    if (pendingStatusChange) {
      setVehicles(vehicles.map(v =>
        v.id === pendingStatusChange.vehicle.id
          ? { ...v, estado: pendingStatusChange.newStatus }
          : v
      ));
      toast.success(`Estado cambiado a ${pendingStatusChange.newStatus}`);
    }
    setShowStatusModal(false);
    setPendingStatusChange(null);
  };

  const handleDeleteClick = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedVehicle) {
      setVehicles(vehicles.filter(v => v.id !== selectedVehicle.id));
      toast.success("Vehículo eliminado exitosamente");
    }
    setShowDeleteModal(false);
    setSelectedVehicle(null);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-['Arimo',sans-serif] font-normal text-[24px] text-gray-900">
            Gestión de Vehículos
          </h2>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Administra la flota de vehículos de la empresa
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Vehículo
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID, marca, modelo o placa..."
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
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Modelo</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Placa</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredVehicles.map((vehicle) => (
                <tr key={vehicle.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {vehicle.id}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fff5f2' }}
                      >
                        <Truck className="w-4 h-4" style={{ color: theme.primaryColor }} />
                      </div>
                      <span className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {vehicle.modelo}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {vehicle.placa}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={vehicle.estado === "activo"}
                        onCheckedChange={() => handleStatusToggle(vehicle)}
                      />
                      <span className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700">
                        {vehicle.estado === "activo" ? "Activo" : "Inactivo"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetails(vehicle)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal("edit", vehicle)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(vehicle)}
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

        {filteredVehicles.length === 0 && (
          <div className="text-center py-12">
            <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron vehículos
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {viewMode === "create" ? "Registrar Vehículo" : "Editar Vehículo"}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Marca *
                  </label>
                  <Input
                    value={formData.marca}
                    onChange={(e) => setFormData({ ...formData, marca: e.target.value })}
                    placeholder="Ej: Toyota"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Modelo *
                  </label>
                  <Input
                    value={formData.modelo}
                    onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                    placeholder="Ej: Hilux 2022"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Placa *
                  </label>
                  <Input
                    value={formData.placa}
                    onChange={(e) => setFormData({ ...formData, placa: e.target.value.toUpperCase() })}
                    placeholder="Ej: ABC-123"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Capacidad (kg) *
                  </label>
                  <Input
                    type="number"
                    value={formData.capacidadKg}
                    onChange={(e) => setFormData({ ...formData, capacidadKg: e.target.value })}
                    placeholder="Ej: 1000"
                    className="border-gray-200"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseModal}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90"
                >
                  {viewMode === "create" ? "Registrar" : "Actualizar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedVehicle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Vehículo - {selectedVehicle.id}
              </h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedVehicle.id}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Estado</p>
                  <Badge className={selectedVehicle.estado === "activo" ? "bg-green-100 text-green-700 border-0" : "bg-gray-100 text-gray-700 border-0"}>
                    {selectedVehicle.estado === "activo" ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Marca</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedVehicle.marca}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Modelo</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedVehicle.modelo}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Placa</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedVehicle.placa}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Capacidad</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedVehicle.capacidadKg.toLocaleString('es-CO')} kg</p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white/95">
              <Button variant="outline" onClick={() => setShowDetailsModal(false)}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Status Change Confirmation Modal */}
      {showStatusModal && pendingStatusChange && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar cambio de estado
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Deseas cambiar el estado del vehículo <strong>{pendingStatusChange.vehicle.placa}</strong> a <strong>{pendingStatusChange.newStatus}</strong>?
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowStatusModal(false);
                    setPendingStatusChange(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={confirmStatusChange}
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90"
                >
                  Confirmar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedVehicle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar eliminación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas eliminar el vehículo <strong>{selectedVehicle.placa}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedVehicle(null);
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
