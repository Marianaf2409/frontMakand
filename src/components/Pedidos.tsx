import { useState } from "react";
import { Search, Plus, Eye, Edit, Trash2, X, Package, AlertTriangle } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Maquinaria {
  id: string;
  nombre: string;
  cantidadDisponible: number;
  tarifaDiaria: number;
}

interface MaquinariaEnPedido {
  maquinariaId: string;
  maquinariaNombre: string;
  cantidadAlquilada: number;
  tarifaDiaria: number;
}

interface Pedido {
  id: string;
  proyectoId: string;
  proyectoNombre: string;
  clienteNombre: string;
  fechaSalida: string;
  maquinaria: MaquinariaEnPedido[];
  tieneVentaAsociada: boolean;
}

// Mock data
const mockProyectos = [
  { id: "PROY-001", nombre: "Construcción Edificio Empresarial Plaza Central", cliente: "Carlos Alberto López García" },
  { id: "PROY-002", nombre: "Remodelación Centro Comercial Las Américas", cliente: "María Teresa García Sánchez" },
  { id: "PROY-003", nombre: "Ampliación Planta Industrial Norte", cliente: "Roberto José Martínez Pérez" },
  { id: "PROY-004", nombre: "Construcción Residencial Los Sauces", cliente: "Ana Lucía Sánchez Rojas" }
];

const mockMaquinaria: Maquinaria[] = [
  { id: "MAQ-001", nombre: "Excavadora CAT 320D", cantidadDisponible: 3, tarifaDiaria: 450000 },
  { id: "MAQ-002", nombre: "Taladro Inalámbrico DeWalt", cantidadDisponible: 15, tarifaDiaria: 15000 },
  { id: "MAQ-003", nombre: "Martillo Demoledor Bosch", cantidadDisponible: 8, tarifaDiaria: 35000 },
  { id: "MAQ-004", nombre: "Andamio Tubular Completo", cantidadDisponible: 20, tarifaDiaria: 25000 },
  { id: "MAQ-005", nombre: "Compresor de Aire Industrial", cantidadDisponible: 5, tarifaDiaria: 55000 },
  { id: "MAQ-006", nombre: "Mezcladora de Concreto", cantidadDisponible: 4, tarifaDiaria: 80000 },
  { id: "MAQ-007", nombre: "Sierra Circular Profesional", cantidadDisponible: 12, tarifaDiaria: 12000 },
  { id: "MAQ-008", nombre: "Vibrador de Concreto", cantidadDisponible: 10, tarifaDiaria: 18000 }
];

const mockPedidos: Pedido[] = [
  {
    id: "PED-001",
    proyectoId: "PROY-001",
    proyectoNombre: "Construcción Edificio Empresarial Plaza Central",
    clienteNombre: "Carlos Alberto López García",
    fechaSalida: "2024-03-15",
    maquinaria: [
      { maquinariaId: "MAQ-001", maquinariaNombre: "Excavadora CAT 320D", cantidadAlquilada: 2, tarifaDiaria: 450000 },
      { maquinariaId: "MAQ-004", maquinariaNombre: "Andamio Tubular Completo", cantidadAlquilada: 5, tarifaDiaria: 25000 }
    ],
    tieneVentaAsociada: true
  },
  {
    id: "PED-002",
    proyectoId: "PROY-002",
    proyectoNombre: "Remodelación Centro Comercial Las Américas",
    clienteNombre: "María Teresa García Sánchez",
    fechaSalida: "2024-04-01",
    maquinaria: [
      { maquinariaId: "MAQ-002", maquinariaNombre: "Taladro Inalámbrico DeWalt", cantidadAlquilada: 10, tarifaDiaria: 15000 }
    ],
    tieneVentaAsociada: false
  },
  {
    id: "PED-003",
    proyectoId: "PROY-003",
    proyectoNombre: "Ampliación Planta Industrial Norte",
    clienteNombre: "Roberto José Martínez Pérez",
    fechaSalida: "2024-02-10",
    maquinaria: [
      { maquinariaId: "MAQ-001", maquinariaNombre: "Excavadora CAT 320D", cantidadAlquilada: 1, tarifaDiaria: 450000 },
      { maquinariaId: "MAQ-005", maquinariaNombre: "Compresor de Aire Industrial", cantidadAlquilada: 2, tarifaDiaria: 55000 }
    ],
    tieneVentaAsociada: true
  }
];

export function Pedidos() {
  const theme = useTheme();
  const [pedidos, setPedidos] = useState<Pedido[]>(mockPedidos);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteWarningModal, setShowDeleteWarningModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);
  
  // Form state
  const [searchProyecto, setSearchProyecto] = useState("");
  const [selectedProyectoId, setSelectedProyectoId] = useState("");
  const [fechaSalida, setFechaSalida] = useState("");
  const [maquinariaSeleccionada, setMaquinariaSeleccionada] = useState<MaquinariaEnPedido[]>([]);
  const [showProyectoList, setShowProyectoList] = useState(false);

  const filteredPedidos = pedidos.filter(pedido =>
    pedido.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pedido.proyectoNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pedido.clienteNombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProyectos = mockProyectos.filter(proyecto =>
    proyecto.nombre.toLowerCase().includes(searchProyecto.toLowerCase()) ||
    proyecto.id.toLowerCase().includes(searchProyecto.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", pedido?: Pedido) => {
    setViewMode(mode);
    if (mode === "edit" && pedido) {
      setSelectedPedido(pedido);
      setSearchProyecto(pedido.proyectoNombre);
      setSelectedProyectoId(pedido.proyectoId);
      setFechaSalida(pedido.fechaSalida);
      setMaquinariaSeleccionada(pedido.maquinaria);
    } else {
      setSearchProyecto("");
      setSelectedProyectoId("");
      setFechaSalida("");
      setMaquinariaSeleccionada([]);
    }
    setShowProyectoList(false);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowDetailsModal(false);
    setShowDeleteWarningModal(false);
    setSelectedPedido(null);
  };

  const handleSelectProyecto = (proyecto: typeof mockProyectos[0]) => {
    setSearchProyecto(proyecto.nombre);
    setSelectedProyectoId(proyecto.id);
    setShowProyectoList(false);
  };

  const handleAgregarMaquinaria = (maquinariaId: string, cantidad: number) => {
    const maquinaria = mockMaquinaria.find(m => m.id === maquinariaId);
    if (!maquinaria) return;

    if (cantidad <= 0 || cantidad > maquinaria.cantidadDisponible) {
      toast.error(`Cantidad inválida. Disponible: ${maquinaria.cantidadDisponible}`);
      return;
    }

    const existente = maquinariaSeleccionada.find(m => m.maquinariaId === maquinariaId);
    if (existente) {
      setMaquinariaSeleccionada(maquinariaSeleccionada.map(m =>
        m.maquinariaId === maquinariaId ? { ...m, cantidadAlquilada: cantidad } : m
      ));
    } else {
      setMaquinariaSeleccionada([
        ...maquinariaSeleccionada,
        {
          maquinariaId: maquinaria.id,
          maquinariaNombre: maquinaria.nombre,
          cantidadAlquilada: cantidad,
          tarifaDiaria: maquinaria.tarifaDiaria
        }
      ]);
    }
    toast.success("Cantidad actualizada");
  };

  const handleRemoverMaquinaria = (maquinariaId: string) => {
    setMaquinariaSeleccionada(maquinariaSeleccionada.filter(m => m.maquinariaId !== maquinariaId));
    toast.success("Maquinaria removida");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedProyectoId || !fechaSalida || maquinariaSeleccionada.length === 0) {
      toast.error("Por favor complete todos los campos y agregue al menos una maquinaria");
      return;
    }

    const proyecto = mockProyectos.find(p => p.id === selectedProyectoId);
    if (!proyecto) return;

    if (viewMode === "create") {
      const nuevoPedido: Pedido = {
        id: `PED-${String(pedidos.length + 1).padStart(3, '0')}`,
        proyectoId: proyecto.id,
        proyectoNombre: proyecto.nombre,
        clienteNombre: proyecto.cliente,
        fechaSalida: fechaSalida,
        maquinaria: maquinariaSeleccionada,
        tieneVentaAsociada: false
      };

      setPedidos([...pedidos, nuevoPedido]);
      toast.success("Pedido creado exitosamente");
    } else if (viewMode === "edit" && selectedPedido) {
      setPedidos(pedidos.map(p =>
        p.id === selectedPedido.id
          ? {
              ...p,
              proyectoId: proyecto.id,
              proyectoNombre: proyecto.nombre,
              clienteNombre: proyecto.cliente,
              fechaSalida: fechaSalida,
              maquinaria: maquinariaSeleccionada
            }
          : p
      ));
      toast.success("Pedido actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleViewDetails = (pedido: Pedido) => {
    setSelectedPedido(pedido);
    setShowDetailsModal(true);
  };

  const handleDeleteClick = (pedido: Pedido) => {
    setSelectedPedido(pedido);
    if (pedido.tieneVentaAsociada) {
      setShowDeleteWarningModal(true);
    } else {
      handleDelete(pedido);
    }
  };

  const handleDelete = (pedido: Pedido) => {
    setPedidos(pedidos.filter(p => p.id !== pedido.id));
    toast.success("Pedido eliminado exitosamente");
    handleCloseModal();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Pedidos - Gestión de Salida y Stock
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Control de salida de equipos con inventario
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Crear Pedido
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID, proyecto o cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID Pedido</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Proyecto</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Maquinaria</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Cantidad Alquilada</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Fecha de Salida</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPedidos.map((pedido) => {
                const totalCantidad = pedido.maquinaria.reduce((sum, m) => sum + m.cantidadAlquilada, 0);
                return (
                  <tr key={pedido.id} className="hover:bg-gray-50">
                    <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                      {pedido.id}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <p className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {pedido.proyectoNombre}
                      </p>
                      <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500">
                        Cliente: {pedido.clienteNombre}
                      </p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className="font-['Arimo',sans-serif] font-bold text-[14px]" style={{ color: theme.primaryColor }}>
                        {pedido.maquinaria.length}
                      </span>
                      <span className="font-['Arimo',sans-serif] text-[13px] text-gray-600 ml-1">
                        {pedido.maquinaria.length === 1 ? 'tipo' : 'tipos'}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className="font-['Arimo',sans-serif] font-bold text-[14px] text-gray-900">
                        {totalCantidad}
                      </span>
                      <span className="font-['Arimo',sans-serif] text-[13px] text-gray-600 ml-1">
                        unidades
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                      {formatDate(pedido.fechaSalida)}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetails(pedido)}
                          className="p-1 hover:bg-gray-100 rounded"
                          title="Visualizar"
                        >
                          <Eye className="w-4 h-4 text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleOpenModal("edit", pedido)}
                          className="p-1 hover:bg-gray-100 rounded"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" style={{ color: theme.primaryColor }} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(pedido)}
                          className={`p-1 rounded ${
                            pedido.tieneVentaAsociada
                              ? 'opacity-50 cursor-not-allowed'
                              : 'hover:bg-gray-100'
                          }`}
                          title={pedido.tieneVentaAsociada ? "No se puede eliminar (tiene venta asociada)" : "Eliminar"}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredPedidos.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron pedidos
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {viewMode === "create" ? "Crear Nuevo Pedido" : "Editar Pedido"}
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
                {/* Buscador de Proyecto */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Información del Pedido
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative">
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Buscar Proyecto *
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          value={searchProyecto}
                          onChange={(e) => {
                            setSearchProyecto(e.target.value);
                            setShowProyectoList(e.target.value.length > 0);
                          }}
                          onFocus={() => {
                            if (searchProyecto.length > 0) {
                              setShowProyectoList(true);
                            }
                          }}
                          placeholder="Buscar proyecto..."
                          className="pl-10"
                        />
                        
                        {showProyectoList && filteredProyectos.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                            {filteredProyectos.map((proyecto) => (
                              <button
                                key={proyecto.id}
                                type="button"
                                onClick={() => handleSelectProyecto(proyecto)}
                                className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                              >
                                <p className="font-['Arimo',sans-serif] text-[14px] font-medium text-gray-900">
                                  {proyecto.nombre}
                                </p>
                                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                                  {proyecto.id} • Cliente: {proyecto.cliente}
                                </p>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      {selectedProyectoId && (
                        <p className="font-['Arimo',sans-serif] text-[12px] text-green-600 mt-2">
                          ✓ Cliente: {mockProyectos.find(p => p.id === selectedProyectoId)?.cliente}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Fecha de Salida *
                      </label>
                      <Input
                        type="date"
                        value={fechaSalida}
                        onChange={(e) => setFechaSalida(e.target.value)}
                        className="border-gray-200"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Selector de Maquinaria con Stock */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Seleccionar Maquinaria
                  </h3>
                  
                  <div className="border border-gray-200 rounded-lg">
                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                      <h4 className="font-['Arimo',sans-serif] text-[14px] font-bold text-gray-900">
                        Equipos Disponibles
                      </h4>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {mockMaquinaria.map((maq) => {
                        const seleccionada = maquinariaSeleccionada.find(m => m.maquinariaId === maq.id);
                        return (
                          <div key={maq.id} className="px-4 py-3 border-b border-gray-200 last:border-0 hover:bg-gray-50">
                            <div className="flex items-center justify-between gap-4">
                              <div className="flex-1">
                                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                                  {maq.nombre}
                                </p>
                                <div className="flex items-center gap-4 mt-1">
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                                    {maq.id}
                                  </p>
                                  <p className="font-['Arimo',sans-serif] text-[12px] font-bold text-green-600">
                                    Stock: {maq.cantidadDisponible} unidades
                                  </p>
                                  <p className="font-['Arimo',sans-serif] text-[12px]" style={{ color: theme.primaryColor }}>
                                    {formatCurrency(maq.tarifaDiaria)}/día
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  min="0"
                                  max={maq.cantidadDisponible}
                                  value={seleccionada?.cantidadAlquilada || ""}
                                  onChange={(e) => {
                                    const cantidad = parseInt(e.target.value) || 0;
                                    if (cantidad > 0) {
                                      handleAgregarMaquinaria(maq.id, cantidad);
                                    } else if (seleccionada) {
                                      handleRemoverMaquinaria(maq.id);
                                    }
                                  }}
                                  placeholder="0"
                                  className="w-20 text-center"
                                />
                                {seleccionada && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoverMaquinaria(maq.id)}
                                    className="p-1 hover:bg-red-50 rounded"
                                  >
                                    <X className="w-4 h-4 text-red-600" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Resumen de Selección */}
                  {maquinariaSeleccionada.length > 0 && (
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-['Arimo',sans-serif] text-[14px] font-bold text-gray-900 mb-2">
                        Resumen de Selección
                      </h4>
                      <p className="font-['Arimo',sans-serif] text-[13px] text-gray-700">
                        <strong>{maquinariaSeleccionada.length}</strong> tipos de maquinaria • 
                        <strong className="ml-2">{maquinariaSeleccionada.reduce((sum, m) => sum + m.cantidadAlquilada, 0)}</strong> unidades totales
                      </p>
                    </div>
                  )}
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
                  {viewMode === "create" ? "Crear Pedido" : "Actualizar Pedido"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedPedido && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-3xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalle del Pedido - {selectedPedido.id}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Información General */}
              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-3">
                  Información General
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Proyecto</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedPedido.proyectoNombre}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Cliente</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedPedido.clienteNombre}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Fecha de Salida</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{formatDate(selectedPedido.fechaSalida)}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Total Unidades</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] font-bold text-gray-900">
                      {selectedPedido.maquinaria.reduce((sum, m) => sum + m.cantidadAlquilada, 0)} unidades
                    </p>
                  </div>
                </div>
              </div>

              {/* Maquinaria Alquilada */}
              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-3">
                  Maquinaria Alquilada
                </h3>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">ID</th>
                        <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">Equipo</th>
                        <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">Cantidad</th>
                        <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">Tarifa Diaria</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {selectedPedido.maquinaria.map((maq) => (
                        <tr key={maq.maquinariaId} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">
                            {maq.maquinariaId}
                          </td>
                          <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">
                            {maq.maquinariaNombre}
                          </td>
                          <td className="px-4 py-3 font-['Arimo',sans-serif] font-bold text-[13px] text-gray-900">
                            {maq.cantidadAlquilada}
                          </td>
                          <td className="px-4 py-3 font-['Arimo',sans-serif] font-bold text-[13px]" style={{ color: theme.primaryColor }}>
                            {formatCurrency(maq.tarifaDiaria)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={handleCloseModal}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Warning Modal */}
      {showDeleteWarningModal && selectedPedido && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900">
                  No se puede eliminar
                </h3>
              </div>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                El pedido <strong>{selectedPedido.id}</strong> tiene una venta asociada y no puede ser eliminado. 
                Por favor, elimine primero la venta asociada.
              </p>
              <div className="flex justify-end">
                <Button 
                  onClick={handleCloseModal}
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90"
                >
                  Entendido
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
