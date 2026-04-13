import { useState } from "react";
import { Search, Plus, Edit, Trash2, X, Wrench, Eye } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Mantenimiento {
  id: string;
  fecha: string;
  descripcion: string;
  estado: boolean;
}

const mockMantenimientos: Mantenimiento[] = [
  {
    id: "MANT-001",
    fecha: "2024-12-15",
    descripcion: "Mantenimiento preventivo completo de motor y sistema hidráulico. Se realizó cambio de aceite, filtros y revisión general de componentes. Equipo en óptimas condiciones.",
    estado: true
  },
  {
    id: "MANT-002",
    fecha: "2024-12-10",
    descripcion: "Reparación de sistema eléctrico. Se reemplazaron cables dañados y se verificó el funcionamiento de todos los circuitos. Sistema operativo restaurado completamente.",
    estado: true
  },
  {
    id: "MANT-003",
    fecha: "2024-11-25",
    descripcion: "Revisión de seguridad y calibración de instrumentos de medición. Se ajustaron parámetros según especificaciones del fabricante.",
    estado: false
  },
  {
    id: "MANT-004",
    fecha: "2024-11-20",
    descripcion: "Mantenimiento correctivo de transmisión. Se detectó y corrigió fuga en sistema hidráulico. Se reemplazaron sellos y se verificó presión del sistema.",
    estado: true
  },
  {
    id: "MANT-005",
    fecha: "2024-11-15",
    descripcion: "Limpieza profunda y engrase de componentes mecánicos. Se verificó el estado de todas las piezas móviles y se aplicó lubricante en puntos críticos.",
    estado: false
  }
];

export function Mantenimientos() {
  const theme = useTheme();
  const [mantenimientos, setMantenimientos] = useState<Mantenimiento[]>(mockMantenimientos);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedMantenimiento, setSelectedMantenimiento] = useState<Mantenimiento | null>(null);
  const [estadoToChange, setEstadoToChange] = useState<{ mant: Mantenimiento; newEstado: boolean } | null>(null);

  const [formData, setFormData] = useState({
    id: "",
    fecha: new Date().toISOString().split('T')[0],
    descripcion: "",
    estado: true
  });

  const filteredMantenimientos = mantenimientos.filter(mant =>
    mant.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    mant.fecha.includes(searchTerm) ||
    mant.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", mantenimiento?: Mantenimiento) => {
    setViewMode(mode);
    if (mantenimiento && mode === "edit") {
      setSelectedMantenimiento(mantenimiento);
      setFormData({
        id: mantenimiento.id,
        fecha: mantenimiento.fecha,
        descripcion: mantenimiento.descripcion,
        estado: mantenimiento.estado
      });
    } else {
      setFormData({
        id: `MANT-${String(mantenimientos.length + 1).padStart(3, '0')}`,
        fecha: new Date().toISOString().split('T')[0],
        descripcion: "",
        estado: true
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowDetailsModal(false);
    setShowDeleteModal(false);
    setShowEstadoModal(false);
    setSelectedMantenimiento(null);
    setEstadoToChange(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.descripcion || !formData.fecha) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    const mantenimientoData: Mantenimiento = {
      id: formData.id,
      fecha: formData.fecha,
      descripcion: formData.descripcion,
      estado: formData.estado
    };

    if (viewMode === "create") {
      setMantenimientos([...mantenimientos, mantenimientoData]);
      toast.success("Mantenimiento registrado exitosamente");
    } else if (viewMode === "edit" && selectedMantenimiento) {
      setMantenimientos(mantenimientos.map(m => 
        m.id === selectedMantenimiento.id ? mantenimientoData : m
      ));
      toast.success("Mantenimiento actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleDeleteClick = (mantenimiento: Mantenimiento) => {
    setSelectedMantenimiento(mantenimiento);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedMantenimiento) {
      setMantenimientos(mantenimientos.filter(m => m.id !== selectedMantenimiento.id));
      toast.success("Mantenimiento eliminado exitosamente");
    }
    handleCloseModal();
  };

  const handleEstadoChange = (mantenimiento: Mantenimiento, newEstado: boolean) => {
    setEstadoToChange({ mant: mantenimiento, newEstado });
    setShowEstadoModal(true);
  };

  const confirmEstadoChange = () => {
    if (estadoToChange) {
      setMantenimientos(mantenimientos.map(m =>
        m.id === estadoToChange.mant.id ? { ...m, estado: estadoToChange.newEstado } : m
      ));
      toast.success(`Mantenimiento ${estadoToChange.newEstado ? 'activado' : 'desactivado'} exitosamente`);
    }
    handleCloseModal();
  };

  const handleViewDetails = (mantenimiento: Mantenimiento) => {
    setSelectedMantenimiento(mantenimiento);
    setShowDetailsModal(true);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Mantenimientos
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Gestión de mantenimientos de maquinaria
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Mantenimiento
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID, fecha o descripción..."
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
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID Mantenimiento</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Fecha</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredMantenimientos.map((mantenimiento) => (
                <tr key={mantenimiento.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {mantenimiento.id}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {new Date(mantenimiento.fecha).toLocaleDateString('es-CO')}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <button
                      onClick={() => handleEstadoChange(mantenimiento, !mantenimiento.estado)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        mantenimiento.estado ? 'bg-green-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          mantenimiento.estado ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetails(mantenimiento)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal("edit", mantenimiento)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(mantenimiento)}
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

        {filteredMantenimientos.length === 0 && (
          <div className="text-center py-12">
            <Wrench className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron mantenimientos
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-3xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {viewMode === "create" ? "Registrar Mantenimiento" : "Editar Mantenimiento"}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      ID Mantenimiento
                    </label>
                    <Input
                      value={formData.id}
                      disabled
                      className="border-gray-200 bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Fecha de Mantenimiento *
                    </label>
                    <Input
                      type="date"
                      value={formData.fecha}
                      onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                      className="border-gray-200"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Descripción *
                  </label>
                  <textarea
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    placeholder="Descripción detallada del trabajo realizado, piezas reemplazadas, observaciones..."
                    className="w-full min-h-[150px] px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px] resize-y"
                    required
                  />
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    Describe el trabajo realizado, piezas reemplazadas y cualquier observación relevante
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t mt-6">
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedMantenimiento && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar eliminación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas eliminar el mantenimiento <strong>{selectedMantenimiento.id}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleCloseModal}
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

      {/* Estado Change Confirmation Modal */}
      {showEstadoModal && estadoToChange && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar cambio de estado
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas {estadoToChange.newEstado ? 'activar' : 'desactivar'} el mantenimiento <strong>{estadoToChange.mant.id}</strong>?
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleCloseModal}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={confirmEstadoChange}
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

      {/* Details Modal */}
      {showDetailsModal && selectedMantenimiento && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-3xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Mantenimiento - {selectedMantenimiento.id}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">ID Mantenimiento</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedMantenimiento.id}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Fecha</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                    {new Date(selectedMantenimiento.fecha).toLocaleDateString('es-CO', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Estado</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    selectedMantenimiento.estado ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {selectedMantenimiento.estado ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-3">
                  Descripción del Trabajo Realizado
                </h3>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900 leading-relaxed whitespace-pre-wrap">
                    {selectedMantenimiento.descripcion}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={handleCloseModal}>
                Cerrar
              </Button>
              <Button
                onClick={() => {
                  setShowDetailsModal(false);
                  handleOpenModal("edit", selectedMantenimiento);
                }}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                Editar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}