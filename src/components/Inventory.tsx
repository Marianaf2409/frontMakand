import { useState } from "react";
import { Search, Plus, Edit, Eye, HardHat, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Equipment {
  id: string;
  nombre_maquinaria: string;
  id_categoria_maquinaria: string;
  categoria_nombre: string;
  precio_alquiler_diario: number;
  estado: "activo" | "inactivo";
  peso_maquina_kg: number;
  maquinaria_motorizada: boolean;
  descripcion_maquinaria: string;
  precio_venta: number;
  porcentaje_impuesto: number;
  id_tipo_impuesto: string;
  maquinaria_propia: boolean;
  id_mantenimiento: string;
  fecha_proxima_revision: string;
}

const mockEquipment: Equipment[] = [
  {
    id: "MAQ-001",
    nombre_maquinaria: "Excavadora CAT 320D",
    id_categoria_maquinaria: "CAT-001",
    categoria_nombre: "Maquinaria Pesada",
    precio_alquiler_diario: 450000,
    estado: "activo",
    peso_maquina_kg: 20500,
    maquinaria_motorizada: true,
    descripcion_maquinaria: "Excavadora hidráulica de alto rendimiento, ideal para trabajos de excavación profunda y movimiento de tierra en proyectos de construcción de gran escala.",
    precio_venta: 85000000,
    porcentaje_impuesto: 19,
    id_tipo_impuesto: "IVA",
    maquinaria_propia: true,
    id_mantenimiento: "MANT-001",
    fecha_proxima_revision: "2026-01-15"
  },
  {
    id: "MAQ-002",
    nombre_maquinaria: "Taladro Inalámbrico DeWalt",
    id_categoria_maquinaria: "CAT-002",
    categoria_nombre: "Herramientas Eléctricas",
    precio_alquiler_diario: 15000,
    estado: "activo",
    peso_maquina_kg: 1.5,
    maquinaria_motorizada: false,
    descripcion_maquinaria: "Taladro inalámbrico de alto torque con batería de litio de larga duración. Incluye cargador rápido y maletín de transporte.",
    precio_venta: 450000,
    porcentaje_impuesto: 19,
    id_tipo_impuesto: "IVA",
    maquinaria_propia: true,
    id_mantenimiento: "MANT-002",
    fecha_proxima_revision: "2025-12-20"
  },
  {
    id: "MAQ-003",
    nombre_maquinaria: "Martillo Demoledor Bosch",
    id_categoria_maquinaria: "CAT-002",
    categoria_nombre: "Herramientas Eléctricas",
    precio_alquiler_diario: 35000,
    estado: "inactivo",
    peso_maquina_kg: 6.2,
    maquinaria_motorizada: true,
    descripcion_maquinaria: "Martillo demoledor eléctrico de alta potencia, diseñado para trabajos pesados de demolición en concreto y mampostería.",
    precio_venta: 1200000,
    porcentaje_impuesto: 19,
    id_tipo_impuesto: "IVA",
    maquinaria_propia: false,
    id_mantenimiento: "MANT-003",
    fecha_proxima_revision: "2025-12-30"
  },
  {
    id: "MAQ-004",
    nombre_maquinaria: "Andamio Tubular Completo",
    id_categoria_maquinaria: "CAT-004",
    categoria_nombre: "Andamios y Estructuras",
    precio_alquiler_diario: 25000,
    estado: "activo",
    peso_maquina_kg: 45,
    maquinaria_motorizada: false,
    descripcion_maquinaria: "Sistema de andamio tubular modular con capacidad de 500kg. Incluye plataformas, barandas de seguridad y escalera de acceso.",
    precio_venta: 2800000,
    porcentaje_impuesto: 19,
    id_tipo_impuesto: "IVA",
    maquinaria_propia: true,
    id_mantenimiento: "MANT-004",
    fecha_proxima_revision: "2026-02-01"
  },
  {
    id: "MAQ-005",
    nombre_maquinaria: "Compresor de Aire Industrial",
    id_categoria_maquinaria: "CAT-003",
    categoria_nombre: "Equipos Eléctricos",
    precio_alquiler_diario: 55000,
    estado: "activo",
    peso_maquina_kg: 28,
    maquinaria_motorizada: true,
    descripcion_maquinaria: "Compresor de aire de alta capacidad para uso industrial. Motor eléctrico trifásico de 5HP con tanque de 100 litros.",
    precio_venta: 3500000,
    porcentaje_impuesto: 19,
    id_tipo_impuesto: "IVA",
    maquinaria_propia: true,
    id_mantenimiento: "MANT-005",
    fecha_proxima_revision: "2025-12-15"
  },
  {
    id: "MAQ-006",
    nombre_maquinaria: "Mezcladora de Concreto",
    id_categoria_maquinaria: "CAT-001",
    categoria_nombre: "Maquinaria Pesada",
    precio_alquiler_diario: 80000,
    estado: "activo",
    peso_maquina_kg: 150,
    maquinaria_motorizada: true,
    descripcion_maquinaria: "Mezcladora de concreto portátil con capacidad de 300 litros. Motor a gasolina de 8HP.",
    precio_venta: 4500000,
    porcentaje_impuesto: 19,
    id_tipo_impuesto: "IVA",
    maquinaria_propia: false,
    id_mantenimiento: "MANT-006",
    fecha_proxima_revision: "2026-01-10"
  },
  {
    id: "MAQ-007",
    nombre_maquinaria: "Cortadora de Concreto",
    id_categoria_maquinaria: "CAT-002",
    categoria_nombre: "Herramientas Eléctricas",
    precio_alquiler_diario: 40000,
    estado: "inactivo",
    peso_maquina_kg: 12,
    maquinaria_motorizada: true,
    descripcion_maquinaria: "Cortadora de concreto de alta precisión con disco de 14 pulgadas. Incluye sistema de refrigeración por agua.",
    precio_venta: 1800000,
    porcentaje_impuesto: 19,
    id_tipo_impuesto: "IVA",
    maquinaria_propia: true,
    id_mantenimiento: "MANT-007",
    fecha_proxima_revision: "2025-12-25"
  },
];

export function Inventory() {
  const theme = useTheme();
  const [equipment, setEquipment] = useState<Equipment[]>(mockEquipment);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit" | "view">("view");
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<{equipment: Equipment, newStatus: "activo" | "inactivo"} | null>(null);

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [formData, setFormData] = useState<Equipment>({
    id: "",
    nombre_maquinaria: "",
    id_categoria_maquinaria: "",
    categoria_nombre: "",
    precio_alquiler_diario: 0,
    estado: "activo",
    peso_maquina_kg: 0,
    maquinaria_motorizada: false,
    descripcion_maquinaria: "",
    precio_venta: 0,
    porcentaje_impuesto: 19,
    id_tipo_impuesto: "IVA",
    maquinaria_propia: true,
    id_mantenimiento: "",
    fecha_proxima_revision: "",
  });

  const filteredEquipment = equipment.filter(eq =>
    eq.nombre_maquinaria.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.categoria_nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Cálculos de paginación
  const totalPages = Math.ceil(filteredEquipment.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentEquipment = filteredEquipment.slice(startIndex, endIndex);
  const showingStart = filteredEquipment.length > 0 ? startIndex + 1 : 0;
  const showingEnd = Math.min(endIndex, filteredEquipment.length);

  const handleOpenModal = (mode: "create" | "edit" | "view", eq?: Equipment) => {
    setViewMode(mode);
    if (eq) {
      setSelectedEquipment(eq);
      setFormData(eq);
    } else {
      setFormData({
        id: `MAQ-${String(equipment.length + 1).padStart(3, '0')}`,
        nombre_maquinaria: "",
        id_categoria_maquinaria: "",
        categoria_nombre: "",
        precio_alquiler_diario: 0,
        estado: "activo",
        peso_maquina_kg: 0,
        maquinaria_motorizada: false,
        descripcion_maquinaria: "",
        precio_venta: 0,
        porcentaje_impuesto: 19,
        id_tipo_impuesto: "IVA",
        maquinaria_propia: true,
        id_mantenimiento: "",
        fecha_proxima_revision: "",
      });
    }
    
    if (mode === "view") {
      setShowDetailsModal(true);
    } else {
      setShowModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowDetailsModal(false);
    setSelectedEquipment(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nombre_maquinaria || !formData.categoria_nombre) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    if (viewMode === "create") {
      setEquipment([...equipment, formData]);
      toast.success("Maquinaria registrada exitosamente");
    } else if (viewMode === "edit" && selectedEquipment) {
      setEquipment(equipment.map(eq => 
        eq.id === selectedEquipment.id ? formData : eq
      ));
      toast.success("Maquinaria actualizada exitosamente");
    }
    
    handleCloseModal();
  };

  const handleStatusToggle = (eq: Equipment) => {
    const newStatus = eq.estado === "activo" ? "inactivo" : "activo";
    setPendingStatusChange({ equipment: eq, newStatus });
    setShowStatusModal(true);
  };

  const confirmStatusChange = () => {
    if (pendingStatusChange) {
      setEquipment(equipment.map(eq =>
        eq.id === pendingStatusChange.equipment.id
          ? { ...eq, estado: pendingStatusChange.newStatus }
          : eq
      ));
      toast.success(`Estado cambiado a ${pendingStatusChange.newStatus}`);
    }
    setShowStatusModal(false);
    setPendingStatusChange(null);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Barra de acción superior */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 max-w-2xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Buscar por ID, nombre o categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Maquinaria
        </Button>
      </div>

      {/* Tabla de Maquinaria */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID Maquinaria</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Nombre</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Categoría</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Precio Alquiler (Día)</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentEquipment.map((eq) => (
                <tr 
                  key={eq.id} 
                  className={`hover:bg-gray-50 ${eq.estado === "inactivo" ? "opacity-50" : ""}`}
                >
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {eq.id}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fff5f2' }}
                      >
                        <HardHat className="w-4 h-4" style={{ color: theme.primaryColor }} />
                      </div>
                      <span className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {eq.nombre_maquinaria}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {eq.categoria_nombre}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    ${eq.precio_alquiler_diario.toLocaleString('es-CO')}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleOpenModal("view", eq)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal("edit", eq)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <div className="flex items-center gap-2 border-l pl-3 ml-1">
                        <Switch
                          checked={eq.estado === "activo"}
                          onCheckedChange={() => handleStatusToggle(eq)}
                        />
                        <span className="font-['Arimo',sans-serif] text-[12px] text-gray-600">
                          {eq.estado === "activo" ? "Activo" : "Inactivo"}
                        </span>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredEquipment.length === 0 && (
          <div className="text-center py-12">
            <HardHat className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontró maquinaria
            </p>
          </div>
        )}
      </div>

      {/* Paginación */}
      {filteredEquipment.length > 0 && (
        <div className="flex items-center justify-end gap-4">
          <span className="font-['Arimo',sans-serif] text-[14px] text-gray-600">
            Mostrando {showingStart}-{showingEnd} de {filteredEquipment.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-1 rounded font-['Arimo',sans-serif] text-[14px] ${
                  currentPage === page
                    ? "text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
                style={currentPage === page ? { backgroundColor: theme.primaryColor } : {}}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      )}

      {/* Modal Create/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {viewMode === "create" ? "Registrar Maquinaria" : "Editar Maquinaria"}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              {/* Ficha Técnica */}
              <div className="mb-8">
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                  🔧 Ficha Técnica
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Nombre de la Maquinaria *
                    </label>
                    <Input
                      value={formData.nombre_maquinaria}
                      onChange={(e) => setFormData({ ...formData, nombre_maquinaria: e.target.value })}
                      placeholder="Ej: Excavadora CAT 320D"
                      className="border-gray-200"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Categoría *
                    </label>
                    <select
                      value={formData.categoria_nombre}
                      onChange={(e) => setFormData({ ...formData, categoria_nombre: e.target.value })}
                      className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                      required
                    >
                      <option value="">Seleccionar categoría</option>
                      <option value="Maquinaria Pesada">Maquinaria Pesada</option>
                      <option value="Herramientas Eléctricas">Herramientas Eléctricas</option>
                      <option value="Equipos Eléctricos">Equipos Eléctricos</option>
                      <option value="Andamios y Estructuras">Andamios y Estructuras</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Peso (kg) *
                    </label>
                    <Input
                      type="number"
                      value={formData.peso_maquina_kg}
                      onChange={(e) => setFormData({ ...formData, peso_maquina_kg: parseFloat(e.target.value) })}
                      placeholder="Ej: 20500"
                      className="border-gray-200"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.maquinaria_motorizada}
                        onChange={(e) => setFormData({ ...formData, maquinaria_motorizada: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                        Maquinaria Motorizada
                      </span>
                    </label>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Descripción *
                    </label>
                    <textarea
                      value={formData.descripcion_maquinaria}
                      onChange={(e) => setFormData({ ...formData, descripcion_maquinaria: e.target.value })}
                      placeholder="Descripción detallada de la maquinaria..."
                      className="w-full min-h-[100px] px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Ficha Contable */}
              <div className="mb-8">
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                  💰 Ficha Contable
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Precio de Venta *
                    </label>
                    <Input
                      type="number"
                      value={formData.precio_venta}
                      onChange={(e) => setFormData({ ...formData, precio_venta: parseFloat(e.target.value) })}
                      placeholder="Ej: 85000000"
                      className="border-gray-200"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Precio Alquiler (Día) *
                    </label>
                    <Input
                      type="number"
                      value={formData.precio_alquiler_diario}
                      onChange={(e) => setFormData({ ...formData, precio_alquiler_diario: parseFloat(e.target.value) })}
                      placeholder="Ej: 450000"
                      className="border-gray-200"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Tipo de Impuesto *
                    </label>
                    <select
                      value={formData.id_tipo_impuesto}
                      onChange={(e) => setFormData({ ...formData, id_tipo_impuesto: e.target.value })}
                      className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                      required
                    >
                      <option value="IVA">IVA</option>
                      <option value="INC">INC</option>
                      <option value="Exento">Exento</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Porcentaje de Impuesto (%) *
                    </label>
                    <Input
                      type="number"
                      value={formData.porcentaje_impuesto}
                      onChange={(e) => setFormData({ ...formData, porcentaje_impuesto: parseFloat(e.target.value) })}
                      placeholder="Ej: 19"
                      className="border-gray-200"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="flex items-center gap-2">
                      <Switch
                        checked={formData.maquinaria_propia}
                        onCheckedChange={(checked) => setFormData({ ...formData, maquinaria_propia: checked })}
                      />
                      <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                        Equipo Propio
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Ficha de Mantenimiento */}
              <div className="mb-6">
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                  🛠️ Ficha de Mantenimiento
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      ID Mantenimiento *
                    </label>
                    <select
                      value={formData.id_mantenimiento}
                      onChange={(e) => setFormData({ ...formData, id_mantenimiento: e.target.value })}
                      className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                      required
                    >
                      <option value="">Seleccionar mantenimiento</option>
                      <option value="MANT-001">MANT-001 - Mantenimiento Preventivo</option>
                      <option value="MANT-002">MANT-002 - Mantenimiento Correctivo</option>
                      <option value="MANT-003">MANT-003 - Revisión General</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Fecha Próxima Revisión *
                    </label>
                    <Input
                      type="date"
                      value={formData.fecha_proxima_revision}
                      onChange={(e) => setFormData({ ...formData, fecha_proxima_revision: e.target.value })}
                      className="border-gray-200"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t">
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

      {/* Modal Ver Detalle */}
      {showDetailsModal && selectedEquipment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles de Maquinaria - {selectedEquipment.id}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Ficha Técnica */}
              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                  🔧 Ficha Técnica
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div className="col-span-2">
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Nombre</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipment.nombre_maquinaria}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Peso (kg)</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipment.peso_maquina_kg.toLocaleString('es-CO')}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Motorizada</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipment.maquinaria_motorizada ? "Sí" : "No"}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Descripción</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipment.descripcion_maquinaria}</p>
                  </div>
                </div>
              </div>

              {/* Ficha Contable */}
              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                  💰 Ficha Contable
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Precio de Venta</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">${selectedEquipment.precio_venta.toLocaleString('es-CO')}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Precio Alquiler (Día)</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">${selectedEquipment.precio_alquiler_diario.toLocaleString('es-CO')}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Tipo de Impuesto</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipment.id_tipo_impuesto}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Porcentaje de Impuesto</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipment.porcentaje_impuesto}%</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Equipo Propio</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipment.maquinaria_propia ? "Sí" : "No"}</p>
                  </div>
                </div>
              </div>

              {/* Ficha de Mantenimiento */}
              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                  🛠️ Ficha de Mantenimiento
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID Mantenimiento</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEquipment.id_mantenimiento}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Fecha Próxima Revisión</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {new Date(selectedEquipment.fecha_proxima_revision).toLocaleDateString('es-CO')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white/95">
              <Button variant="outline" onClick={handleCloseModal}>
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
                ¿Deseas cambiar el estado de <strong>{pendingStatusChange.equipment.nombre_maquinaria}</strong> a <strong>{pendingStatusChange.newStatus}</strong>?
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
    </div>
  );
}
