import { useState, useEffect } from "react";
import { Search, Plus, X, DollarSign, CreditCard } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Abono {
  id: string;
  ventaId: string;
  monto: number;
  fecha: string;
  metodoPago: string;
}

interface VentaInfo {
  id: string;
  proyectoNombre: string;
  totalVenta: number;
  totalAbonado: number;
  saldoPendiente: number;
}

// Mock de ventas disponibles para abonos
const mockVentasDisponibles: VentaInfo[] = [
  {
    id: "VENTA-001",
    proyectoNombre: "Construcción Edificio Empresarial Plaza Central",
    totalVenta: 37950000,
    totalAbonado: 30000000,
    saldoPendiente: 7950000
  },
  {
    id: "VENTA-002",
    proyectoNombre: "Remodelación Centro Comercial Las Américas",
    totalVenta: 2100000,
    totalAbonado: 2100000,
    saldoPendiente: 0
  },
  {
    id: "VENTA-003",
    proyectoNombre: "Ampliación Planta Industrial Norte",
    totalVenta: 27440000,
    totalAbonado: 0,
    saldoPendiente: 27440000
  }
];

const mockAbonos: Abono[] = [
  {
    id: "ABN-001",
    ventaId: "VENTA-001",
    monto: 20000000,
    fecha: "2024-03-20",
    metodoPago: "Transferencia Bancaria"
  },
  {
    id: "ABN-002",
    ventaId: "VENTA-001",
    monto: 10000000,
    fecha: "2024-04-05",
    metodoPago: "Cheque"
  },
  {
    id: "ABN-003",
    ventaId: "VENTA-002",
    monto: 2100000,
    fecha: "2024-04-15",
    metodoPago: "Efectivo"
  }
];

const metodosPago = [
  "Transferencia Bancaria",
  "Efectivo",
  "Cheque",
  "Tarjeta de Crédito",
  "Tarjeta de Débito"
];

// Función para notificar al módulo de Ventas (simulación)
const notificarVentasModule = (ventaId: string, nuevoAbono: Abono) => {
  // En una aplicación real, esto actualizaría el estado compartido o haría una llamada a la API
  console.log(`Nuevo abono registrado para ${ventaId}:`, nuevoAbono);
  // El componente de Ventas se actualizará automáticamente cuando se agregue a la lista de abonos
};

export function Abonos() {
  const theme = useTheme();
  const [abonos, setAbonos] = useState<Abono[]>(mockAbonos);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedVentaId, setSelectedVentaId] = useState("");
  const [ventaInfo, setVentaInfo] = useState<VentaInfo | null>(null);
  const [searchVenta, setSearchVenta] = useState("");
  const [showVentaList, setShowVentaList] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    ventaId: "",
    monto: "",
    metodoPago: "Transferencia Bancaria",
    fecha: new Date().toISOString().split('T')[0]
  });

  const filteredAbonos = abonos.filter(abono =>
    abono.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    abono.ventaId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredVentas = mockVentasDisponibles.filter(venta =>
    (venta.id.toLowerCase().includes(searchVenta.toLowerCase()) ||
    venta.proyectoNombre.toLowerCase().includes(searchVenta.toLowerCase())) &&
    venta.saldoPendiente > 0
  );

  const handleOpenModal = () => {
    setFormData({
      id: `ABN-${String(abonos.length + 1).padStart(3, '0')}`,
      ventaId: "",
      monto: "",
      metodoPago: "Transferencia Bancaria",
      fecha: new Date().toISOString().split('T')[0]
    });
    setSelectedVentaId("");
    setVentaInfo(null);
    setSearchVenta("");
    setShowVentaList(false);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedVentaId("");
    setVentaInfo(null);
  };

  const handleSelectVenta = (venta: VentaInfo) => {
    setSearchVenta(venta.id);
    setSelectedVentaId(venta.id);
    setFormData({ ...formData, ventaId: venta.id });
    setVentaInfo(venta);
    setShowVentaList(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.ventaId || !formData.monto || !formData.fecha) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    const montoNumerico = parseFloat(formData.monto);
    if (isNaN(montoNumerico) || montoNumerico <= 0) {
      toast.error("El monto debe ser un número válido mayor a 0");
      return;
    }

    if (ventaInfo && montoNumerico > ventaInfo.saldoPendiente) {
      toast.error("El monto no puede ser mayor al saldo pendiente");
      return;
    }

    const nuevoAbono: Abono = {
      id: formData.id,
      ventaId: formData.ventaId,
      monto: montoNumerico,
      fecha: formData.fecha,
      metodoPago: formData.metodoPago
    };

    setAbonos([...abonos, nuevoAbono]);
    
    // Notificar al módulo de Ventas
    notificarVentasModule(formData.ventaId, nuevoAbono);
    
    toast.success("Abono registrado exitosamente y agregado a la venta");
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

  const totalAbonado = abonos.reduce((sum, a) => sum + a.monto, 0);

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Abonos - Recaudo de Ventas
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Registro de pagos parciales que alimentan el módulo de Ventas
          </p>
        </div>
        <Button
          onClick={handleOpenModal}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Abono
        </Button>
      </div>

      {/* Stats Card */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-2">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${theme.primaryColor}20` }}
          >
            <DollarSign className="w-5 h-5" style={{ color: theme.primaryColor }} />
          </div>
          <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total Abonado</p>
        </div>
        <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] font-bold" style={{ color: theme.primaryColor }}>
          {formatCurrency(totalAbonado)}
        </p>
        <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-2">
          {abonos.length} abonos registrados
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID de abono o ID de venta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="font-['Arimo',sans-serif] font-bold text-[16px] text-gray-900">
            Abonos Registrados
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID Abono</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID Venta</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Monto</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Fecha</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Método de Pago</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAbonos.map((abono) => (
                <tr key={abono.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {abono.id}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {abono.ventaId}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-bold text-[13px] md:text-[14px]" style={{ color: theme.primaryColor }}>
                    {formatCurrency(abono.monto)}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {formatDate(abono.fecha)}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {abono.metodoPago}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAbonos.length === 0 && (
          <div className="text-center py-12">
            <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron abonos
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
                Registrar Nuevo Abono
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
                {/* Buscador de Venta */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Buscar y Seleccionar Venta
                  </h3>
                  <div className="space-y-4">
                    <div className="relative">
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Buscar ID de Venta *
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          value={searchVenta}
                          onChange={(e) => {
                            setSearchVenta(e.target.value);
                            setShowVentaList(e.target.value.length > 0);
                          }}
                          onFocus={() => {
                            if (searchVenta.length > 0) {
                              setShowVentaList(true);
                            }
                          }}
                          placeholder="Buscar por ID de venta o proyecto..."
                          className="pl-10"
                        />
                        
                        {showVentaList && filteredVentas.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                            {filteredVentas.map((venta) => (
                              <button
                                key={venta.id}
                                type="button"
                                onClick={() => handleSelectVenta(venta)}
                                className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                              >
                                <p className="font-['Arimo',sans-serif] text-[14px] font-medium text-gray-900">
                                  {venta.id}
                                </p>
                                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                                  {venta.proyectoNombre}
                                </p>
                                <p className="font-['Arimo',sans-serif] text-[12px] font-bold text-red-600 mt-1">
                                  Saldo: {formatCurrency(venta.saldoPendiente)}
                                </p>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Información de la Venta Seleccionada */}
                    {ventaInfo && (
                      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-white" />
                          </div>
                          <h4 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900">
                            Información de la Venta
                          </h4>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Proyecto</p>
                            <p className="font-['Arimo',sans-serif] text-[14px] font-medium text-gray-900">
                              {ventaInfo.proyectoNombre}
                            </p>
                          </div>

                          <div className="pt-3 border-t-2 border-blue-300 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">
                                Total de la Venta:
                              </span>
                              <span className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900">
                                {formatCurrency(ventaInfo.totalVenta)}
                              </span>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">
                                Total Abonado:
                              </span>
                              <span className="font-['Arimo',sans-serif] text-[16px] font-bold text-green-600">
                                {formatCurrency(ventaInfo.totalAbonado)}
                              </span>
                            </div>
                            
                            <div className="pt-2 border-t-2 border-blue-400 flex items-center justify-between">
                              <span className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900">
                                Saldo Pendiente:
                              </span>
                              <span className="font-['Arimo',sans-serif] text-[20px] font-bold text-red-600">
                                {formatCurrency(ventaInfo.saldoPendiente)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Información del Abono */}
                {ventaInfo && (
                  <div>
                    <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                      Información del Abono
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                          ID Abono
                        </label>
                        <Input
                          value={formData.id}
                          disabled
                          className="border-gray-200 bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                          Monto del Abono *
                        </label>
                        <Input
                          type="number"
                          value={formData.monto}
                          onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                          placeholder="0"
                          className="border-gray-200"
                          min="0"
                          max={ventaInfo.saldoPendiente}
                          required
                        />
                        <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                          Máximo: {formatCurrency(ventaInfo.saldoPendiente)}
                        </p>
                      </div>

                      <div>
                        <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                          Método de Pago *
                        </label>
                        <select
                          value={formData.metodoPago}
                          onChange={(e) => setFormData({ ...formData, metodoPago: e.target.value })}
                          className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                          required
                        >
                          {metodosPago.map((metodo) => (
                            <option key={metodo} value={metodo}>
                              {metodo}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                          Fecha del Abono *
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
                  disabled={!ventaInfo}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Registrar Abono
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
