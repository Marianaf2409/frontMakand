import { useState } from "react";
import { Search, Plus, FileText, X, ChevronDown, ChevronUp, Calendar, DollarSign } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Abono {
  id: string;
  monto: number;
  fecha: string;
  metodoPago: string;
}

interface Venta {
  id: string;
  pedidoId: string;
  proyectoNombre: string;
  clienteNombre: string;
  fechaInicio: string;
  fechaFin: string;
  totalVenta: number;
  estadoVenta: "Pendiente" | "Pagado" | "Parcial";
  abonos: Abono[];
}

// Mock de pedidos disponibles para crear ventas
const mockPedidosDisponibles = [
  { 
    id: "PED-001", 
    proyecto: "Construcción Edificio Empresarial Plaza Central",
    cliente: "Carlos Alberto López García",
    fechaSalida: "2024-03-15",
    tarifaTotalDiaria: 1025000
  },
  { 
    id: "PED-002", 
    proyecto: "Remodelación Centro Comercial Las Américas",
    cliente: "María Teresa García Sánchez",
    fechaSalida: "2024-04-01",
    tarifaTotalDiaria: 150000
  },
  { 
    id: "PED-003", 
    proyecto: "Ampliación Planta Industrial Norte",
    cliente: "Roberto José Martínez Pérez",
    fechaSalida: "2024-02-10",
    tarifaTotalDiaria: 560000
  }
];

const mockVentas: Venta[] = [
  {
    id: "VENTA-001",
    pedidoId: "PED-001",
    proyectoNombre: "Construcción Edificio Empresarial Plaza Central",
    clienteNombre: "Carlos Alberto López García",
    fechaInicio: "2024-03-15",
    fechaFin: "2024-04-20",
    totalVenta: 37950000,
    estadoVenta: "Parcial",
    abonos: [
      { id: "ABN-001", monto: 20000000, fecha: "2024-03-20", metodoPago: "Transferencia Bancaria" },
      { id: "ABN-002", monto: 10000000, fecha: "2024-04-05", metodoPago: "Cheque" }
    ]
  },
  {
    id: "VENTA-002",
    pedidoId: "PED-002",
    proyectoNombre: "Remodelación Centro Comercial Las Américas",
    clienteNombre: "María Teresa García Sánchez",
    fechaInicio: "2024-04-01",
    fechaFin: "2024-04-15",
    totalVenta: 2100000,
    estadoVenta: "Pagado",
    abonos: [
      { id: "ABN-003", monto: 2100000, fecha: "2024-04-15", metodoPago: "Efectivo" }
    ]
  },
  {
    id: "VENTA-003",
    pedidoId: "PED-003",
    proyectoNombre: "Ampliación Planta Industrial Norte",
    clienteNombre: "Roberto José Martínez Pérez",
    fechaInicio: "2024-02-10",
    fechaFin: "2024-03-30",
    totalVenta: 27440000,
    estadoVenta: "Pendiente",
    abonos: []
  }
];

export function Ventas() {
  const theme = useTheme();
  const [ventas, setVentas] = useState<Venta[]>(mockVentas);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [expandedVenta, setExpandedVenta] = useState<string | null>(null);
  
  // Form state
  const [selectedPedidoId, setSelectedPedidoId] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [totalCalculado, setTotalCalculado] = useState(0);
  const [diasCalculados, setDiasCalculados] = useState(0);

  const filteredVentas = ventas.filter(venta =>
    venta.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    venta.pedidoId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    venta.clienteNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    venta.proyectoNombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = () => {
    setSelectedPedidoId("");
    setFechaFin("");
    setTotalCalculado(0);
    setDiasCalculados(0);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handlePedidoChange = (pedidoId: string) => {
    setSelectedPedidoId(pedidoId);
    
    const pedido = mockPedidosDisponibles.find(p => p.id === pedidoId);
    if (pedido && fechaFin) {
      calcularTotal(pedido, fechaFin);
    } else {
      setTotalCalculado(0);
      setDiasCalculados(0);
    }
  };

  const handleFechaFinChange = (fecha: string) => {
    setFechaFin(fecha);
    
    const pedido = mockPedidosDisponibles.find(p => p.id === selectedPedidoId);
    if (pedido && fecha) {
      calcularTotal(pedido, fecha);
    }
  };

  const calcularTotal = (pedido: typeof mockPedidosDisponibles[0], fechaFin: string) => {
    const fechaInicio = new Date(pedido.fechaSalida);
    const fechaTermino = new Date(fechaFin);
    
    const diffTime = Math.abs(fechaTermino.getTime() - fechaInicio.getTime());
    const dias = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const total = dias * pedido.tarifaTotalDiaria;
    
    setDiasCalculados(dias);
    setTotalCalculado(total);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPedidoId || !fechaFin) {
      toast.error("Por favor complete todos los campos");
      return;
    }

    const pedido = mockPedidosDisponibles.find(p => p.id === selectedPedidoId);
    if (!pedido) return;

    const nuevaVenta: Venta = {
      id: `VENTA-${String(ventas.length + 1).padStart(3, '0')}`,
      pedidoId: selectedPedidoId,
      proyectoNombre: pedido.proyecto,
      clienteNombre: pedido.cliente,
      fechaInicio: pedido.fechaSalida,
      fechaFin: fechaFin,
      totalVenta: totalCalculado,
      estadoVenta: "Pendiente",
      abonos: []
    };

    setVentas([...ventas, nuevaVenta]);
    toast.success("Venta registrada exitosamente");
    handleCloseModal();
  };

  const toggleExpand = (ventaId: string) => {
    setExpandedVenta(expandedVenta === ventaId ? null : ventaId);
  };

  const calcularTotalAbonado = (abonos: Abono[]) => {
    return abonos.reduce((sum, abono) => sum + abono.monto, 0);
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

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "Pagado":
        return "bg-green-100 text-green-800";
      case "Parcial":
        return "bg-yellow-100 text-yellow-800";
      case "Pendiente":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const totalVentas = ventas.reduce((sum, v) => sum + v.totalVenta, 0);
  const ventasPagadas = ventas.filter(v => v.estadoVenta === "Pagado").length;
  const ventasPendientes = ventas.filter(v => v.estadoVenta === "Pendiente" || v.estadoVenta === "Parcial").length;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Ventas - Facturación con Fechas
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Registro y control de ventas con abonos
          </p>
        </div>
        <Button
          onClick={handleOpenModal}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Venta
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${theme.primaryColor}20` }}
            >
              <DollarSign className="w-5 h-5" style={{ color: theme.primaryColor }} />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total Facturado</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] font-bold" style={{ color: theme.primaryColor }}>
            {formatCurrency(totalVentas)}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-green-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Pagadas</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-gray-900">
            {ventasPagadas}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-red-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Pendientes</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-gray-900">
            {ventasPendientes}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID venta, ID pedido, cliente o proyecto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Table with Accordion */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="font-['Arimo',sans-serif] font-bold text-[16px] text-gray-900">
            Ventas Realizadas
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700 w-12"></th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID Venta</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID Pedido</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Fecha Inicio</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Fecha Fin</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Total de la Venta</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado de Venta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredVentas.map((venta) => {
                const isExpanded = expandedVenta === venta.id;
                const totalAbonado = calcularTotalAbonado(venta.abonos);
                return (
                  <>
                    <tr 
                      key={venta.id} 
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => toggleExpand(venta.id)}
                    >
                      <td className="px-4 md:px-6 py-4">
                        <button className="p-1 hover:bg-gray-200 rounded">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-gray-600" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-600" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {venta.id}
                      </td>
                      <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {venta.pedidoId}
                      </td>
                      <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {formatDate(venta.fechaInicio)}
                      </td>
                      <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {formatDate(venta.fechaFin)}
                      </td>
                      <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-bold text-[13px] md:text-[14px]" style={{ color: theme.primaryColor }}>
                        {formatCurrency(venta.totalVenta)}
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getEstadoColor(venta.estadoVenta)}`}>
                          {venta.estadoVenta}
                        </span>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={7} className="px-4 md:px-6 py-4 bg-gray-50">
                          <div className="space-y-4">
                            {/* Información de la Venta */}
                            <div>
                              <h4 className="font-['Arimo',sans-serif] text-[14px] font-bold text-gray-900 mb-3">
                                Información de la Venta
                              </h4>
                              <div className="grid grid-cols-2 gap-4 bg-white rounded-lg p-4 border border-gray-200">
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Cliente</p>
                                  <p className="font-['Arimo',sans-serif] text-[13px] text-gray-900">{venta.clienteNombre}</p>
                                </div>
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Proyecto</p>
                                  <p className="font-['Arimo',sans-serif] text-[13px] text-gray-900">{venta.proyectoNombre}</p>
                                </div>
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Total Abonado</p>
                                  <p className="font-['Arimo',sans-serif] text-[14px] font-bold text-green-600">
                                    {formatCurrency(totalAbonado)}
                                  </p>
                                </div>
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Saldo Pendiente</p>
                                  <p className="font-['Arimo',sans-serif] text-[14px] font-bold text-red-600">
                                    {formatCurrency(venta.totalVenta - totalAbonado)}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Sub-tabla de Abonos */}
                            <div>
                              <h4 className="font-['Arimo',sans-serif] text-[14px] font-bold text-gray-900 mb-3">
                                Abonos Realizados ({venta.abonos.length})
                              </h4>
                              {venta.abonos.length > 0 ? (
                                <div className="border border-gray-200 rounded-lg overflow-hidden">
                                  <table className="w-full">
                                    <thead className="bg-white border-b border-gray-200">
                                      <tr>
                                        <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">ID Abono</th>
                                        <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Monto</th>
                                        <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Fecha</th>
                                        <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Método de Pago</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                      {venta.abonos.map((abono) => (
                                        <tr key={abono.id} className="hover:bg-gray-50">
                                          <td className="px-4 py-2 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                            {abono.id}
                                          </td>
                                          <td className="px-4 py-2 font-['Arimo',sans-serif] font-bold text-[12px]" style={{ color: theme.primaryColor }}>
                                            {formatCurrency(abono.monto)}
                                          </td>
                                          <td className="px-4 py-2 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                            {formatDate(abono.fecha)}
                                          </td>
                                          <td className="px-4 py-2 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                            {abono.metodoPago}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              ) : (
                                <div className="text-center py-8 bg-white rounded-lg border border-gray-200">
                                  <DollarSign className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                                  <p className="font-['Arimo',sans-serif] text-[13px] text-gray-500">
                                    No hay abonos registrados para esta venta
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredVentas.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron ventas
            </p>
          </div>
        )}
      </div>

      {/* Register Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Registrar Nueva Venta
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
                {/* Selección de Pedido */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Seleccionar Pedido
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        ID del Pedido *
                      </label>
                      <select
                        value={selectedPedidoId}
                        onChange={(e) => handlePedidoChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                        required
                      >
                        <option value="">Seleccionar pedido</option>
                        {mockPedidosDisponibles.map((pedido) => (
                          <option key={pedido.id} value={pedido.id}>
                            {pedido.id} - {pedido.proyecto}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedPedidoId && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Cliente</p>
                        <p className="font-['Arimo',sans-serif] text-[14px] font-medium text-gray-900 mb-3">
                          {mockPedidosDisponibles.find(p => p.id === selectedPedidoId)?.cliente}
                        </p>
                        <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Fecha de Inicio</p>
                        <p className="font-['Arimo',sans-serif] text-[14px] font-medium text-gray-900">
                          {formatDate(mockPedidosDisponibles.find(p => p.id === selectedPedidoId)?.fechaSalida || "")}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Fecha de Fin */}
                {selectedPedidoId && (
                  <div>
                    <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                      Fecha de Finalización
                    </h3>
                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Fecha Fin *
                      </label>
                      <Input
                        type="date"
                        value={fechaFin}
                        onChange={(e) => handleFechaFinChange(e.target.value)}
                        className="border-gray-200"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Cálculo Automático */}
                {selectedPedidoId && fechaFin && totalCalculado > 0 && (
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
                        <DollarSign className="w-6 h-6 text-white" />
                      </div>
                      <h4 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900">
                        Cálculo de Facturación
                      </h4>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">
                          Días de Alquiler:
                        </span>
                        <span className="font-['Arimo',sans-serif] text-[18px] font-bold text-blue-600">
                          {diasCalculados} días
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">
                          Tarifa Diaria Total:
                        </span>
                        <span className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900">
                          {formatCurrency(mockPedidosDisponibles.find(p => p.id === selectedPedidoId)?.tarifaTotalDiaria || 0)}
                        </span>
                      </div>
                      
                      <div className="pt-3 border-t-2 border-blue-400 flex items-center justify-between">
                        <span className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900">
                          Total de la Venta:
                        </span>
                        <span 
                          className="font-['Arimo',sans-serif] text-[24px] font-bold"
                          style={{ color: theme.primaryColor }}
                        >
                          {formatCurrency(totalCalculado)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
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
                  disabled={!selectedPedidoId || !fechaFin}
                >
                  Registrar Venta
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
