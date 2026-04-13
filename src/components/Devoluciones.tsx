import { useState } from "react";
import { 
  Search, 
  Eye, 
  Edit, 
  Plus, 
  X, 
  CheckCircle, 
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Save,
  Trash2,
  AlertCircle
} from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";
import React from "react";

interface DevolucionEquipo {
  idDetalleDevolucion: string;
  nombreEquipo: string;
  cantidadDevuelta: number;
}

interface Devolucion {
  idDevolucion: string;
  idPedido: string;
  fechaDevolucion: string;
  equipos: DevolucionEquipo[];
}

interface PedidoEquipo {
  idDetallePedido: string;
  nombreEquipo: string;
  cantidadAlquilada: number;
  estado: "En servicio" | "Devuelto";
}

interface Pedido {
  id: string;
  cliente: string;
  equipos: PedidoEquipo[];
}

// Mock de pedidos con equipos
const mockPedidos: Pedido[] = [
  {
    id: "PED-001",
    cliente: "Constructora López S.A.",
    equipos: [
      {
        idDetallePedido: "DET-001",
        nombreEquipo: "Excavadora CAT 320D",
        cantidadAlquilada: 1,
        estado: "En servicio"
      },
      {
        idDetallePedido: "DET-002",
        nombreEquipo: "Andamio Tubular Completo",
        cantidadAlquilada: 5,
        estado: "En servicio"
      },
      {
        idDetallePedido: "DET-003",
        nombreEquipo: "Taladro Inalámbrico DeWalt",
        cantidadAlquilada: 3,
        estado: "En servicio"
      }
    ]
  },
  {
    id: "PED-002",
    cliente: "Infraestructura SPS",
    equipos: [
      {
        idDetallePedido: "DET-004",
        nombreEquipo: "Grúa Torre 50t",
        cantidadAlquilada: 1,
        estado: "En servicio"
      },
      {
        idDetallePedido: "DET-005",
        nombreEquipo: "Compresor de Aire Industrial",
        cantidadAlquilada: 2,
        estado: "En servicio"
      }
    ]
  },
  {
    id: "PED-003",
    cliente: "Obra Providencia 100",
    equipos: [
      {
        idDetallePedido: "DET-006",
        nombreEquipo: "Martillo Demoledor Bosch",
        cantidadAlquilada: 4,
        estado: "En servicio"
      }
    ]
  }
];

// Mock de devoluciones iniciales
const initialDevoluciones: Devolucion[] = [
  {
    idDevolucion: "DEV-001",
    idPedido: "PED-001",
    fechaDevolucion: "2025-12-20",
    equipos: [
      {
        idDetalleDevolucion: "DETDEV-001",
        nombreEquipo: "Andamio Tubular Completo",
        cantidadDevuelta: 2
      }
    ]
  }
];

export function Devoluciones() {
  const theme = useTheme();
  const [devoluciones, setDevoluciones] = useState<Devolucion[]>(initialDevoluciones);
  const [pedidos] = useState<Pedido[]>(mockPedidos);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  
  // Modales
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  
  // Estados seleccionados
  const [selectedDevolucion, setSelectedDevolucion] = useState<Devolucion | null>(null);
  
  // Formulario
  const [devolucionForm, setDevolucionForm] = useState<{
    idDevolucion: string;
    idPedido: string;
    fechaDevolucion: string;
    equipos: Array<{
      idDetalleDevolucion: string;
      idDetallePedido: string;
      nombreEquipo: string;
      cantidadDevuelta: number;
      cantidadAlquilada: number;
    }>;
  }>({
    idDevolucion: "",
    idPedido: "",
    fechaDevolucion: new Date().toISOString().split('T')[0],
    equipos: []
  });

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const generateId = (prefix: string) => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `${prefix}-${timestamp}${random}`;
  };

  const handleOpenAddModal = () => {
    setDevolucionForm({
      idDevolucion: generateId("DEV"),
      idPedido: "",
      fechaDevolucion: new Date().toISOString().split('T')[0],
      equipos: []
    });
    setShowAddModal(true);
  };

  const handleOpenEditModal = (devolucion: Devolucion) => {
    const pedido = pedidos.find(p => p.id === devolucion.idPedido);
    if (!pedido) return;

    setDevolucionForm({
      idDevolucion: devolucion.idDevolucion,
      idPedido: devolucion.idPedido,
      fechaDevolucion: devolucion.fechaDevolucion,
      equipos: devolucion.equipos.map(eq => {
        const equipoPedido = pedido.equipos.find(e => e.nombreEquipo === eq.nombreEquipo);
        return {
          idDetalleDevolucion: eq.idDetalleDevolucion,
          idDetallePedido: equipoPedido?.idDetallePedido || "",
          nombreEquipo: eq.nombreEquipo,
          cantidadDevuelta: eq.cantidadDevuelta,
          cantidadAlquilada: equipoPedido?.cantidadAlquilada || 0
        };
      })
    });
    setSelectedDevolucion(devolucion);
    setShowEditModal(true);
  };

  const handleOpenDetailsModal = (devolucion: Devolucion) => {
    setSelectedDevolucion(devolucion);
    setShowDetailsModal(true);
  };

  const handlePedidoChange = (pedidoId: string) => {
    setDevolucionForm({
      ...devolucionForm,
      idPedido: pedidoId,
      equipos: []
    });
  };

  const handleAgregarEquipo = () => {
    if (!devolucionForm.idPedido) {
      toast.error("Seleccione un pedido primero");
      return;
    }

    const pedido = pedidos.find(p => p.id === devolucionForm.idPedido);
    if (!pedido) return;

    // Obtener equipos disponibles (En servicio)
    const equiposDisponibles = pedido.equipos.filter(
      eq => eq.estado === "En servicio" && 
      !devolucionForm.equipos.some(e => e.idDetallePedido === eq.idDetallePedido)
    );

    if (equiposDisponibles.length === 0) {
      toast.error("No hay más equipos disponibles para devolver");
      return;
    }

    const primerEquipo = equiposDisponibles[0];
    
    setDevolucionForm({
      ...devolucionForm,
      equipos: [
        ...devolucionForm.equipos,
        {
          idDetalleDevolucion: generateId("DETDEV"),
          idDetallePedido: primerEquipo.idDetallePedido,
          nombreEquipo: primerEquipo.nombreEquipo,
          cantidadDevuelta: primerEquipo.cantidadAlquilada === 1 ? 1 : 0,
          cantidadAlquilada: primerEquipo.cantidadAlquilada
        }
      ]
    });
  };

  const handleEliminarEquipo = (index: number) => {
    setDevolucionForm({
      ...devolucionForm,
      equipos: devolucionForm.equipos.filter((_, i) => i !== index)
    });
  };

  const handleEquipoChange = (index: number, field: string, value: any) => {
    const newEquipos = [...devolucionForm.equipos];
    
    if (field === "idDetallePedido") {
      const pedido = pedidos.find(p => p.id === devolucionForm.idPedido);
      const equipoSeleccionado = pedido?.equipos.find(e => e.idDetallePedido === value);
      
      if (equipoSeleccionado) {
        newEquipos[index] = {
          ...newEquipos[index],
          idDetallePedido: value,
          nombreEquipo: equipoSeleccionado.nombreEquipo,
          cantidadAlquilada: equipoSeleccionado.cantidadAlquilada,
          cantidadDevuelta: equipoSeleccionado.cantidadAlquilada === 1 ? 1 : 0
        };
      }
    } else if (field === "cantidadDevuelta") {
      newEquipos[index] = {
        ...newEquipos[index],
        cantidadDevuelta: parseInt(value) || 0
      };
    }
    
    setDevolucionForm({
      ...devolucionForm,
      equipos: newEquipos
    });
  };

  const handleSaveDevolucion = () => {
    // Validaciones
    if (!devolucionForm.idPedido) {
      toast.error("Seleccione un pedido");
      return;
    }

    if (!devolucionForm.fechaDevolucion) {
      toast.error("Seleccione una fecha de devolución");
      return;
    }

    if (devolucionForm.equipos.length === 0) {
      toast.error("Agregue al menos un equipo a devolver");
      return;
    }

    // Validar cantidades
    for (const equipo of devolucionForm.equipos) {
      if (!equipo.idDetallePedido) {
        toast.error("Seleccione un equipo válido");
        return;
      }
      if (equipo.cantidadDevuelta <= 0) {
        toast.error(`La cantidad a devolver de ${equipo.nombreEquipo} debe ser mayor a 0`);
        return;
      }
      if (equipo.cantidadDevuelta > equipo.cantidadAlquilada) {
        toast.error(`La cantidad a devolver de ${equipo.nombreEquipo} no puede ser mayor a la alquilada (${equipo.cantidadAlquilada})`);
        return;
      }
    }

    const nuevaDevolucion: Devolucion = {
      idDevolucion: devolucionForm.idDevolucion,
      idPedido: devolucionForm.idPedido,
      fechaDevolucion: devolucionForm.fechaDevolucion,
      equipos: devolucionForm.equipos.map(eq => ({
        idDetalleDevolucion: eq.idDetalleDevolucion,
        nombreEquipo: eq.nombreEquipo,
        cantidadDevuelta: eq.cantidadDevuelta
      }))
    };

    if (showEditModal) {
      // Editar
      setDevoluciones(devoluciones.map(d => 
        d.idDevolucion === nuevaDevolucion.idDevolucion ? nuevaDevolucion : d
      ));
      toast.success("Devolución actualizada exitosamente");
      setShowEditModal(false);
    } else {
      // Agregar
      setDevoluciones([...devoluciones, nuevaDevolucion]);
      toast.success("Devolución registrada exitosamente");
      setShowAddModal(false);
    }

    setSelectedDevolucion(null);
  };

  const handleEliminarDevolucion = (idDevolucion: string) => {
    if (confirm("¿Está seguro de eliminar esta devolución?")) {
      setDevoluciones(devoluciones.filter(d => d.idDevolucion !== idDevolucion));
      toast.success("Devolución eliminada");
    }
  };

  const getEquiposDisponibles = () => {
    if (!devolucionForm.idPedido) return [];
    
    const pedido = pedidos.find(p => p.id === devolucionForm.idPedido);
    if (!pedido) return [];
    
    return pedido.equipos.filter(eq => eq.estado === "En servicio");
  };

  const getPedidoCliente = (idPedido: string) => {
    const pedido = pedidos.find(p => p.id === idPedido);
    return pedido?.cliente || "Cliente desconocido";
  };

  const filteredDevoluciones = devoluciones.filter(dev =>
    dev.idDevolucion.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dev.idPedido.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getPedidoCliente(dev.idPedido).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 md:space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[24px] md:text-[28px] text-gray-900">
            Devoluciones
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-500 mt-1">
            Gestión de devoluciones de equipos alquilados
          </p>
        </div>
        <Button
          onClick={handleOpenAddModal}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90 text-[13px] md:text-[14px]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Devolución
        </Button>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <RotateCcw className="w-5 h-5 text-blue-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total Devoluciones</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-gray-900">{devoluciones.length}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Equipos Devueltos</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-gray-900">
            {devoluciones.reduce((sum, dev) => sum + dev.equipos.reduce((s, eq) => s + eq.cantidadDevuelta, 0), 0)}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-purple-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Este Mes</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-gray-900">
            {devoluciones.filter(d => d.fechaDevolucion.includes('2025-12')).length}
          </p>
        </div>
      </div>

      {/* Búsqueda */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID devolución, pedido o cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabla Desktop */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">ID Devolución</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">ID Pedido</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Cliente</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Fecha Devolución</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Equipos</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredDevoluciones.map((devolucion) => (
                <React.Fragment key={devolucion.idDevolucion}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {devolucion.idDevolucion}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {devolucion.idPedido}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {getPedidoCliente(devolucion.idPedido)}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {new Date(devolucion.fechaDevolucion).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleRow(devolucion.idDevolucion)}
                        className="flex items-center gap-2 text-[13px] font-['Arimo',sans-serif] text-blue-600 hover:text-blue-800"
                      >
                        {expandedRows.has(devolucion.idDevolucion) ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                        Ver {devolucion.equipos.length} equipo(s)
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenDetailsModal(devolucion)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                          title="Ver detalles"
                        >
                          <Eye className="w-4 h-4 text-green-600" />
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(devolucion)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4 text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleEliminarDevolucion(devolucion.idDevolucion)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {/* Subtabla de equipos */}
                  {expandedRows.has(devolucion.idDevolucion) && (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 bg-gray-50">
                        <div className="ml-8">
                          <h4 className="font-['Arimo',sans-serif] text-[14px] text-gray-900 font-medium mb-3">
                            Equipos Devueltos
                          </h4>
                          <table className="w-full bg-white rounded-lg border border-gray-200">
                            <thead className="bg-gray-100">
                              <tr>
                                <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">
                                  ID Detalle Devolución
                                </th>
                                <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">
                                  Nombre del Equipo
                                </th>
                                <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">
                                  Cantidad Devuelta
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {devolucion.equipos.map((equipo) => (
                                <tr key={equipo.idDetalleDevolucion} className="hover:bg-gray-50">
                                  <td className="px-4 py-2 font-['Arimo',sans-serif] text-[13px] text-gray-900">
                                    {equipo.idDetalleDevolucion}
                                  </td>
                                  <td className="px-4 py-2 font-['Arimo',sans-serif] text-[13px] text-gray-900">
                                    {equipo.nombreEquipo}
                                  </td>
                                  <td className="px-4 py-2 font-['Arimo',sans-serif] text-[13px] text-gray-900">
                                    {equipo.cantidadDevuelta}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {filteredDevoluciones.length === 0 && (
            <div className="text-center py-12">
              <RotateCcw className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                No se encontraron devoluciones
              </p>
            </div>
          )}
        </div>

        {/* Cards Mobile/Tablet */}
        <div className="md:hidden p-4 space-y-4">
          {filteredDevoluciones.map((devolucion) => (
            <div key={devolucion.idDevolucion} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900 font-medium">
                    {devolucion.idDevolucion}
                  </p>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                    Pedido: {devolucion.idPedido}
                  </p>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                    {getPedidoCliente(devolucion.idPedido)}
                  </p>
                </div>
                <Badge className="bg-blue-100 text-blue-700 border-0">
                  {new Date(devolucion.fechaDevolucion).toLocaleDateString('es-ES')}
                </Badge>
              </div>

              <div className="mb-3">
                <button
                  onClick={() => toggleRow(devolucion.idDevolucion)}
                  className="flex items-center gap-2 text-[12px] font-['Arimo',sans-serif] text-blue-600"
                >
                  {expandedRows.has(devolucion.idDevolucion) ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                  {devolucion.equipos.length} equipo(s)
                </button>
              </div>

              {expandedRows.has(devolucion.idDevolucion) && (
                <div className="mb-3 p-3 bg-gray-50 rounded-lg space-y-2">
                  {devolucion.equipos.map((equipo) => (
                    <div key={equipo.idDetalleDevolucion} className="text-[11px] border-b border-gray-200 pb-2 last:border-0">
                      <p className="font-['Arimo',sans-serif] text-gray-900 font-medium">
                        {equipo.nombreEquipo}
                      </p>
                      <p className="font-['Arimo',sans-serif] text-gray-500">
                        Cantidad: {equipo.cantidadDevuelta}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenDetailsModal(devolucion)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <Eye className="w-4 h-4 text-green-600" />
                </button>
                <button
                  onClick={() => handleOpenEditModal(devolucion)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <Edit className="w-4 h-4 text-blue-600" />
                </button>
                <button
                  onClick={() => handleEliminarDevolucion(devolucion.idDevolucion)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </button>
              </div>
            </div>
          ))}

          {filteredDevoluciones.length === 0 && (
            <div className="text-center py-12">
              <RotateCcw className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="font-['Arimo',sans-serif] text-[13px] text-gray-500">
                No se encontraron devoluciones
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Agregar/Editar Devolución */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[900px] w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 my-8">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between sticky top-0 bg-white rounded-t-[20px]" style={{ background: 'linear-gradient(to right, #fff5f2, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fff5f2' }}>
                  <RotateCcw className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                  {showEditModal ? "Editar Devolución" : "Registrar Nueva Devolución"}
                </h2>
              </div>
              <button 
                onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-6">
              {/* Información General */}
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-4 pb-2 border-b border-gray-200">
                  Información General
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                      ID Devolución
                    </label>
                    <Input
                      value={devolucionForm.idDevolucion}
                      disabled
                      className="bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                      ID Pedido *
                    </label>
                    <select
                      value={devolucionForm.idPedido}
                      onChange={(e) => handlePedidoChange(e.target.value)}
                      disabled={showEditModal}
                      className="w-full h-10 px-3 rounded-md border border-gray-200 font-['Arimo',sans-serif] text-[14px] disabled:bg-gray-100"
                    >
                      <option value="">Seleccionar pedido</option>
                      {pedidos.map(pedido => (
                        <option key={pedido.id} value={pedido.id}>
                          {pedido.id} - {pedido.cliente}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                      Fecha de Devolución *
                    </label>
                    <Input
                      type="date"
                      value={devolucionForm.fechaDevolucion}
                      onChange={(e) => setDevolucionForm({ ...devolucionForm, fechaDevolucion: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Detalle de Devolución */}
              <div>
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-200">
                  <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900">
                    Detalle de Devolución
                  </h3>
                  <Button
                    onClick={handleAgregarEquipo}
                    size="sm"
                    style={{ backgroundColor: theme.primaryColor }}
                    className="text-white hover:opacity-90 text-[12px] md:text-[13px]"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Agregar Equipo
                  </Button>
                </div>

                {devolucionForm.equipos.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                    <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="font-['Arimo',sans-serif] text-[13px] text-gray-500">
                      No hay equipos agregados. Click en "Agregar Equipo" para comenzar.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {devolucionForm.equipos.map((equipo, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                          <div className="md:col-span-3">
                            <label className="block font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-gray-700 mb-2">
                              ID Detalle Devolución
                            </label>
                            <Input
                              value={equipo.idDetalleDevolucion}
                              disabled
                              className="bg-gray-100 text-[13px]"
                            />
                          </div>

                          <div className="md:col-span-5">
                            <label className="block font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-gray-700 mb-2">
                              Nombre del Equipo *
                            </label>
                            <select
                              value={equipo.idDetallePedido}
                              onChange={(e) => handleEquipoChange(index, "idDetallePedido", e.target.value)}
                              className="w-full h-10 px-3 rounded-md border border-gray-200 font-['Arimo',sans-serif] text-[13px]"
                            >
                              <option value="">Seleccionar equipo</option>
                              {getEquiposDisponibles()
                                .filter(eq => 
                                  eq.idDetallePedido === equipo.idDetallePedido || 
                                  !devolucionForm.equipos.some(e => e.idDetallePedido === eq.idDetallePedido)
                                )
                                .map(eq => (
                                  <option key={eq.idDetallePedido} value={eq.idDetallePedido}>
                                    {eq.nombreEquipo} (Alquiladas: {eq.cantidadAlquilada})
                                  </option>
                                ))}
                            </select>
                          </div>

                          <div className="md:col-span-3">
                            <label className="block font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-gray-700 mb-2">
                              Cantidad a Devolver *
                            </label>
                            <Input
                              type="number"
                              value={equipo.cantidadDevuelta}
                              onChange={(e) => handleEquipoChange(index, "cantidadDevuelta", e.target.value)}
                              disabled={equipo.cantidadAlquilada === 1}
                              min="1"
                              max={equipo.cantidadAlquilada}
                              className={equipo.cantidadAlquilada === 1 ? "bg-gray-100 text-[13px]" : "text-[13px]"}
                            />
                            {equipo.cantidadAlquilada > 1 && (
                              <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500 mt-1">
                                Máximo: {equipo.cantidadAlquilada}
                              </p>
                            )}
                          </div>

                          <div className="md:col-span-1 flex items-end">
                            <button
                              onClick={() => handleEliminarEquipo(index)}
                              className="p-2 hover:bg-red-50 rounded transition-colors"
                              title="Eliminar equipo"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                className="text-[13px] md:text-[14px]"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveDevolucion}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white text-[13px] md:text-[14px]"
              >
                <Save className="w-4 h-4 mr-2" />
                {showEditModal ? "Guardar Cambios" : "Registrar Devolución"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Ver Detalles */}
      {showDetailsModal && selectedDevolucion && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[700px] w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between sticky top-0 bg-white rounded-t-[20px]" style={{ background: 'linear-gradient(to right, #e8f5e9, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                    Detalles de Devolución
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mt-1">
                    {selectedDevolucion.idDevolucion}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowDetailsModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-6">
              {/* Datos Generales */}
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[15px] md:text-[16px] text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  Datos Generales
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">ID Devolución</p>
                    <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">{selectedDevolucion.idDevolucion}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">ID Pedido</p>
                    <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">{selectedDevolucion.idPedido}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Cliente</p>
                    <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">
                      {getPedidoCliente(selectedDevolucion.idPedido)}
                    </p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Fecha de Devolución</p>
                    <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">
                      {new Date(selectedDevolucion.fechaDevolucion).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Equipos Devueltos */}
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[15px] md:text-[16px] text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  Equipos Devueltos ({selectedDevolucion.equipos.length})
                </h3>
                <div className="space-y-3">
                  {selectedDevolucion.equipos.map((equipo) => (
                    <div key={equipo.idDetalleDevolucion} className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">ID Detalle</p>
                          <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">
                            {equipo.idDetalleDevolucion}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Cantidad Devuelta</p>
                          <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">
                            {equipo.cantidadDevuelta}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Equipo</p>
                          <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900 font-medium">
                            {equipo.nombreEquipo}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => setShowDetailsModal(false)}
                className="text-[13px] md:text-[14px]"
              >
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}