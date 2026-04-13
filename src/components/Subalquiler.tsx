import { useState } from "react";
import { 
  Search, 
  Plus, 
  Edit, 
  Eye,
  X, 
  Trash2,
  Package,
} from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface SubalquilerEquipo {
  id: string;
  nombreMaquinaria: string;
  costoProveedor: number;
  estado: "activo" | "inactivo";
  proveedor: string;
  categoria: string;
  peso: number;
}

const categorias = [
  "Maquinaria Pesada",
  "Herramientas Eléctricas",
  "Equipos de Seguridad",
  "Andamios y Estructuras",
  "Equipos de Medición"
];

const proveedores = [
  "Maquinaria y Equipos Ltda",
  "Herramientas del Norte S.A.S",
  "Suministros Industriales del Valle",
  "Importadora García",
  "Ferretería Central",
  "Seguridad Total"
];

const mockEquipos: SubalquilerEquipo[] = [
  {
    id: "SUB-001",
    nombreMaquinaria: "Grúa Telescópica 50T",
    costoProveedor: 2500000,
    estado: "activo",
    proveedor: "Maquinaria y Equipos Ltda",
    categoria: "Maquinaria Pesada",
    peso: 45000
  },
  {
    id: "SUB-002",
    nombreMaquinaria: "Andamio Certificado 10m",
    costoProveedor: 350000,
    estado: "activo",
    proveedor: "Seguridad Total",
    categoria: "Andamios y Estructuras",
    peso: 55
  },
  {
    id: "SUB-003",
    nombreMaquinaria: "Plataforma Elevadora 15m",
    costoProveedor: 850000,
    estado: "inactivo",
    proveedor: "Herramientas del Norte S.A.S",
    categoria: "Maquinaria Pesada",
    peso: 3500
  },
];

export function Subalquiler() {
  const theme = useTheme();
  const [equipos, setEquipos] = useState<SubalquilerEquipo[]>(mockEquipos);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedEquipo, setSelectedEquipo] = useState<SubalquilerEquipo | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<{equipo: SubalquilerEquipo, newStatus: "activo" | "inactivo"} | null>(null);

  const [formData, setFormData] = useState({
    id: "",
    nombreMaquinaria: "",
    costoProveedor: "",
    estado: "activo" as "activo" | "inactivo",
    proveedor: "",
    categoria: "",
    peso: "",
  });

  const filteredEquipos = equipos.filter(eq =>
    eq.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.nombreMaquinaria.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.proveedor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", equipo?: SubalquilerEquipo) => {
    setViewMode(mode);
    if (equipo && mode === "edit") {
      setSelectedEquipo(equipo);
      setFormData({
        id: equipo.id,
        nombreMaquinaria: equipo.nombreMaquinaria,
        costoProveedor: equipo.costoProveedor.toString(),
        estado: equipo.estado,
        proveedor: equipo.proveedor,
        categoria: equipo.categoria,
        peso: equipo.peso.toString(),
      });
    } else {
      setFormData({
        id: `SUB-${String(equipos.length + 1).padStart(3, '0')}`,
        nombreMaquinaria: "",
        costoProveedor: "",
        estado: "activo",
        proveedor: "",
        categoria: "",
        peso: "",
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedEquipo(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nombreMaquinaria || !formData.costoProveedor || !formData.proveedor || !formData.categoria || !formData.peso) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    const equipoData: SubalquilerEquipo = {
      id: formData.id,
      nombreMaquinaria: formData.nombreMaquinaria,
      costoProveedor: parseFloat(formData.costoProveedor),
      estado: formData.estado,
      proveedor: formData.proveedor,
      categoria: formData.categoria,
      peso: parseFloat(formData.peso),
    };

    if (viewMode === "create") {
      setEquipos([...equipos, equipoData]);
      toast.success("Subalquiler registrado exitosamente");
    } else if (viewMode === "edit" && selectedEquipo) {
      setEquipos(equipos.map(eq => 
        eq.id === selectedEquipo.id ? equipoData : eq
      ));
      toast.success("Subalquiler actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleViewDetails = (equipo: SubalquilerEquipo) => {
    setSelectedEquipo(equipo);
    setShowDetailsModal(true);
  };

  const handleStatusToggle = (equipo: SubalquilerEquipo) => {
    const newStatus = equipo.estado === "activo" ? "inactivo" : "activo";
    setPendingStatusChange({ equipo, newStatus });
    setShowStatusModal(true);
  };

  const confirmStatusChange = () => {
    if (pendingStatusChange) {
      setEquipos(equipos.map(eq =>
        eq.id === pendingStatusChange.equipo.id
          ? { ...eq, estado: pendingStatusChange.newStatus }
          : eq
      ));
      toast.success(`Estado cambiado a ${pendingStatusChange.newStatus}`);
    }
    setShowStatusModal(false);
    setPendingStatusChange(null);
  };

  const handleDeleteClick = (equipo: SubalquilerEquipo) => {
    setSelectedEquipo(equipo);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedEquipo) {
      setEquipos(equipos.filter(eq => eq.id !== selectedEquipo.id));
      toast.success("Subalquiler eliminado exitosamente");
    }
    setShowDeleteModal(false);
    setSelectedEquipo(null);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Subalquiler
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Gestión de equipos subalquilados de proveedores externos
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Subalquiler
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID, nombre de maquinaria o proveedor..."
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
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Nombre de la Maquinaria</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredEquipos.map((equipo) => (
                <tr key={equipo.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {equipo.id}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fff5f2' }}
                      >
                        <Package className="w-4 h-4" style={{ color: theme.primaryColor }} />
                      </div>
                      <span className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {equipo.nombreMaquinaria}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={equipo.estado === "activo"}
                        onCheckedChange={() => handleStatusToggle(equipo)}
                      />
                      <span className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700">
                        {equipo.estado === "activo" ? "Activo" : "Inactivo"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetails(equipo)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal("edit", equipo)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(equipo)}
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

        {filteredEquipos.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron equipos de subalquiler
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {viewMode === "create" ? "Registrar Subalquiler" : "Editar Subalquiler"}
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
                <div className="md:col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Nombre de la Maquinaria *
                  </label>
                  <Input
                    value={formData.nombreMaquinaria}
                    onChange={(e) => setFormData({ ...formData, nombreMaquinaria: e.target.value })}
                    placeholder="Ej: Grúa Telescópica 50T"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Costo del Proveedor *
                  </label>
                  <Input
                    type="number"
                    value={formData.costoProveedor}
                    onChange={(e) => setFormData({ ...formData, costoProveedor: e.target.value })}
                    placeholder="Ej: 2500000"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Peso (kg) *
                  </label>
                  <Input
                    type="number"
                    value={formData.peso}
                    onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
                    placeholder="Ej: 45000"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Proveedor *
                  </label>
                  <select
                    value={formData.proveedor}
                    onChange={(e) => setFormData({ ...formData, proveedor: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    required
                  >
                    <option value="">Seleccionar...</option>
                    {proveedores.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Categoría *
                  </label>
                  <select
                    value={formData.categoria}
                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    required
                  >
                    <option value="">Seleccionar...</option>
                    {categorias.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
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
      {showDetailsModal && selectedEquipo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Subalquiler - {selectedEquipo.id}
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
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID Subalquiler</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipo.id}</p>
                </div>
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Nombre de la Maquinaria</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipo.nombreMaquinaria}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Costo del Proveedor</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">${selectedEquipo.costoProveedor.toLocaleString('es-CO')}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Estado</p>
                  <Badge className={selectedEquipo.estado === "activo" ? "bg-green-100 text-green-700 border-0" : "bg-gray-100 text-gray-700 border-0"}>
                    {selectedEquipo.estado === "activo" ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Proveedor</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipo.proveedor}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Categoría</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipo.categoria}</p>
                </div>
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Peso</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipo.peso.toLocaleString('es-CO')} kg</p>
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
                ¿Deseas cambiar el estado del equipo <strong>{pendingStatusChange.equipo.nombreMaquinaria}</strong> a <strong>{pendingStatusChange.newStatus}</strong>?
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
      {showDeleteModal && selectedEquipo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar eliminación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas eliminar el equipo <strong>{selectedEquipo.nombreMaquinaria}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedEquipo(null);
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
