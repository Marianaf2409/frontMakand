import { useState } from "react";
import { 
  Search, 
  Eye, 
  Edit, 
  Plus, 
  X, 
  CheckCircle, 
  Clock, 
  XCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  Save,
  Trash2
} from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";
import React from "react";

interface OrderEquipment {
  idDetallePedido: string;
  proveedor: string;
  equipo: string;
  cantidadDespachada: number;
  precioUnitario: number;
  estado: "En servicio" | "Devuelto";
  precioProveedor: number;
}

interface OrderCharge {
  idCobro: string;
  descripcion: string;
  monto: number;
  tipoCobro: "Daños" | "Pérdidas" | "Transporte";
  vehiculo?: string;
}

interface Order {
  id: string;
  fechaPedido: string;
  cliente: string;
  proyectoCliente: string;
  estado: "Creado" | "Confirmado" | "Cancelado";
  pedidoPor: string;
  valorDescuento: number;
  equipos: OrderEquipment[];
  cobros: OrderCharge[];
}

// Mock de datos
const mockClients = [
  { id: "CLI-001", nombre: "Constructora López S.A.", proyectos: ["Edificio Torre Central", "Proyecto Residencial Norte"] },
  { id: "CLI-002", nombre: "Infraestructura SPS", proyectos: ["Puente Autopista", "Túnel Metro Línea 3"] },
  { id: "CLI-003", nombre: "Obra Providencia 100", proyectos: ["Remodelación Oficinas", "Plaza Comercial"] }
];

const mockProveedores = [
  "Makand",
  "Makand Y Equipos",
  "Maquinaria y Equipos Ltda",
  "Herramientas del Norte S.A.S"
];

const mockEquiposPorProveedor = {
  "Makand": [
    { nombre: "Excavadora CAT 320D", precio: 450, motorizado: true, disponible: true },
    { nombre: "Taladro Inalámbrico DeWalt", precio: 15, motorizado: false, disponible: true },
    { nombre: "Andamio Tubular Completo", precio: 25, motorizado: false, disponible: true }
  ],
  "Makand Y Equipos": [
    { nombre: "Compresor de Aire Industrial", precio: 55, motorizado: true, disponible: true },
    { nombre: "Martillo Demoledor Bosch", precio: 35, motorizado: true, disponible: false }
  ],
  "Maquinaria y Equipos Ltda": [
    { nombre: "Grúa Torre 50t", precio: 2500, motorizado: true, disponible: true }
  ],
  "Herramientas del Norte S.A.S": [
    { nombre: "Sierra Circular Profesional", precio: 20, motorizado: false, disponible: true }
  ]
};

const mockVehiculos = [
  "Camión Volvo FH 540 - Patente ABC123",
  "Camioneta Ford F-150 - Patente XYZ789",
  "Furgón Mercedes Sprinter - Patente DEF456"
];

const initialOrders: Order[] = [
  {
    id: "PED-001",
    fechaPedido: "2025-12-15",
    cliente: "Constructora López S.A.",
    proyectoCliente: "Edificio Torre Central",
    estado: "Confirmado",
    pedidoPor: "Juan Pérez",
    valorDescuento: 500,
    equipos: [
      {
        idDetallePedido: "DET-001",
        proveedor: "Makand",
        equipo: "Excavadora CAT 320D",
        cantidadDespachada: 1,
        precioUnitario: 450,
        estado: "En servicio",
        precioProveedor: 400
      },
      {
        idDetallePedido: "DET-002",
        proveedor: "Makand",
        equipo: "Andamio Tubular Completo",
        cantidadDespachada: 5,
        precioUnitario: 25,
        estado: "En servicio",
        precioProveedor: 20
      }
    ],
    cobros: [
      {
        idCobro: "COB-001",
        descripcion: "Transporte de equipos a obra",
        monto: 150,
        tipoCobro: "Transporte",
        vehiculo: "Camión Volvo FH 540 - Patente ABC123"
      }
    ]
  },
  {
    id: "PED-002",
    fechaPedido: "2025-12-18",
    cliente: "Infraestructura SPS",
    proyectoCliente: "Puente Autopista",
    estado: "Creado",
    pedidoPor: "María González",
    valorDescuento: 0,
    equipos: [
      {
        idDetallePedido: "DET-003",
        proveedor: "Maquinaria y Equipos Ltda",
        equipo: "Grúa Torre 50t",
        cantidadDespachada: 1,
        precioUnitario: 2500,
        estado: "En servicio",
        precioProveedor: 2300
      }
    ],
    cobros: []
  },
  {
    id: "PED-003",
    fechaPedido: "2025-12-10",
    cliente: "Obra Providencia 100",
    proyectoCliente: "Remodelación Oficinas",
    estado: "Cancelado",
    pedidoPor: "Carlos Rodríguez",
    valorDescuento: 200,
    equipos: [
      {
        idDetallePedido: "DET-004",
        proveedor: "Makand",
        equipo: "Taladro Inalámbrico DeWalt",
        cantidadDespachada: 8,
        precioUnitario: 15,
        estado: "Devuelto",
        precioProveedor: 12
      }
    ],
    cobros: [
      {
        idCobro: "COB-002",
        descripcion: "Taladro con motor dañado por mal uso",
        monto: 350,
        tipoCobro: "Daños"
      }
    ]
  }
];

export function Orders() {
  const theme = useTheme();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEstado, setFilterEstado] = useState<string>("todos");
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  
  // Modales
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Formulario de pedido
  const [orderForm, setOrderForm] = useState<Order>({
    id: "",
    fechaPedido: new Date().toISOString().split('T')[0],
    cliente: "",
    proyectoCliente: "",
    estado: "Creado",
    pedidoPor: "Usuario Actual", // En producción vendría del contexto de autenticación
    valorDescuento: 0,
    equipos: [],
    cobros: []
  });

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.proyectoCliente.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEstado = filterEstado === "todos" || order.estado === filterEstado;

    return matchesSearch && matchesEstado;
  });

  const toggleRow = (orderId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedRows(newExpanded);
  };

  const getEstadoBadge = (estado: Order["estado"]) => {
    const config = {
      "Creado": { color: "bg-blue-100 text-blue-700", icon: Clock },
      "Confirmado": { color: "bg-green-100 text-green-700", icon: CheckCircle },
      "Cancelado": { color: "bg-red-100 text-red-700", icon: XCircle }
    };
    const { color, icon: Icon } = config[estado];
    return (
      <Badge className={`${color} border-0 flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {estado}
      </Badge>
    );
  };

  const getEstadoEquipoBadge = (estado: OrderEquipment["estado"]) => {
    const config = {
      "En servicio": { color: "bg-green-100 text-green-700" },
      "Devuelto": { color: "bg-gray-100 text-gray-700" }
    };
    const { color } = config[estado];
    return <Badge className={`${color} border-0 text-[12px]`}>{estado}</Badge>;
  };

  const handleOpenCreateModal = () => {
    setOrderForm({
      id: "",
      fechaPedido: new Date().toISOString().split('T')[0],
      cliente: "",
      proyectoCliente: "",
      estado: "Creado",
      pedidoPor: "Usuario Actual",
      valorDescuento: 0,
      equipos: [],
      cobros: []
    });
    setShowCreateModal(true);
  };

  const handleOpenEditModal = (order: Order) => {
    setOrderForm(order);
    setSelectedOrder(order);
    setShowEditModal(true);
  };

  const handleOpenViewModal = (order: Order) => {
    setSelectedOrder(order);
    setShowViewModal(true);
  };

  const handleSaveOrder = () => {
    if (!orderForm.cliente || !orderForm.proyectoCliente) {
      toast.error("Por favor complete Cliente y Proyecto");
      return;
    }

    if (orderForm.equipos.length === 0) {
      toast.error("Debe agregar al menos un equipo al pedido");
      return;
    }

    if (orderForm.id) {
      // Editar
      setOrders(orders.map((o) => o.id === orderForm.id ? orderForm : o));
      toast.success(`Pedido ${orderForm.id} actualizado exitosamente`);
      setShowEditModal(false);
    } else {
      // Crear nuevo
      const newOrder = {
        ...orderForm,
        id: `PED-${String(orders.length + 1).padStart(3, '0')}`,
        equipos: orderForm.equipos.map((eq, idx) => ({
          ...eq,
          idDetallePedido: `DET-${String(orders.length * 10 + idx + 1).padStart(3, '0')}`
        })),
        cobros: orderForm.cobros.map((cob, idx) => ({
          ...cob,
          idCobro: `COB-${String(orders.length * 5 + idx + 1).padStart(3, '0')}`
        }))
      };
      setOrders([...orders, newOrder]);
      toast.success(`Pedido ${newOrder.id} creado exitosamente`);
      setShowCreateModal(false);
    }
  };

  const addEquipment = () => {
    setOrderForm({
      ...orderForm,
      equipos: [
        ...orderForm.equipos,
        {
          idDetallePedido: "",
          proveedor: "",
          equipo: "",
          cantidadDespachada: 1,
          precioUnitario: 0,
          estado: "En servicio",
          precioProveedor: 0
        }
      ]
    });
  };

  const removeEquipment = (index: number) => {
    setOrderForm({
      ...orderForm,
      equipos: orderForm.equipos.filter((_, i) => i !== index)
    });
  };

  const updateEquipment = (index: number, field: string, value: any) => {
    const newEquipos = [...orderForm.equipos];
    
    if (field === "proveedor") {
      newEquipos[index] = {
        ...newEquipos[index],
        proveedor: value,
        equipo: "",
        precioUnitario: 0,
        precioProveedor: 0
      };
    } else if (field === "equipo") {
      const equiposDisponibles = mockEquiposPorProveedor[newEquipos[index].proveedor] || [];
      const equipoSeleccionado = equiposDisponibles.find(e => e.nombre === value);
      
      if (equipoSeleccionado) {
        newEquipos[index] = {
          ...newEquipos[index],
          equipo: value,
          precioUnitario: equipoSeleccionado.precio,
          precioProveedor: equipoSeleccionado.precio * 0.85, // 15% de margen
          cantidadDespachada: equipoSeleccionado.motorizado ? 1 : newEquipos[index].cantidadDespachada
        };
      }
    } else {
      newEquipos[index] = { ...newEquipos[index], [field]: value };
    }
    
    setOrderForm({ ...orderForm, equipos: newEquipos });
  };

  const addCharge = () => {
    setOrderForm({
      ...orderForm,
      cobros: [
        ...orderForm.cobros,
        {
          idCobro: "",
          descripcion: "",
          monto: 0,
          tipoCobro: "Daños"
        }
      ]
    });
  };

  const removeCharge = (index: number) => {
    setOrderForm({
      ...orderForm,
      cobros: orderForm.cobros.filter((_, i) => i !== index)
    });
  };

  const updateCharge = (index: number, field: string, value: any) => {
    const newCobros = [...orderForm.cobros];
    
    if (field === "tipoCobro" && value !== "Transporte") {
      delete newCobros[index].vehiculo;
    }
    
    newCobros[index] = { ...newCobros[index], [field]: value };
    setOrderForm({ ...orderForm, cobros: newCobros });
  };

  const exportToPDF = (order: Order) => {
    toast.success(`Exportando pedido ${order.id} a PDF...`);
    // Aquí iría la lógica real de exportación a PDF
  };

  const getClientProjects = (clientName: string) => {
    const client = mockClients.find(c => c.nombre === clientName);
    return client ? client.proyectos : [];
  };

  const isEquipmentMotorized = (proveedorIdx: number) => {
    const equipo = orderForm.equipos[proveedorIdx];
    if (!equipo.proveedor || !equipo.equipo) return false;
    
    const equiposDisponibles = mockEquiposPorProveedor[equipo.proveedor] || [];
    const equipoData = equiposDisponibles.find(e => e.nombre === equipo.equipo);
    return equipoData?.motorizado || false;
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Pedidos
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Gestión de pedidos de alquiler de equipos
          </p>
        </div>
        <Button
          onClick={handleOpenCreateModal}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Pedido
        </Button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Buscar por ID, cliente o proyecto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div>
            <select
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
            >
              <option value="todos">Todos los estados</option>
              <option value="Creado">Creado</option>
              <option value="Confirmado">Confirmado</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de Pedidos */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID Pedido</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Fecha</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Cliente</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Proyecto</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Pedido por</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Descuento</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Equipos</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <React.Fragment key={order.id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                      {order.id}
                    </td>
                    <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                      {new Date(order.fechaPedido).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                      {order.cliente}
                    </td>
                    <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                      {order.proyectoCliente}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      {getEstadoBadge(order.estado)}
                    </td>
                    <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                      {order.pedidoPor}
                    </td>
                    <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                      ${order.valorDescuento}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <button
                        onClick={() => toggleRow(order.id)}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-['Arimo',sans-serif] text-[13px] md:text-[14px]"
                      >
                        {expandedRows.has(order.id) ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                        Ver ({order.equipos.length})
                      </button>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenViewModal(order)}
                          className="p-1 hover:bg-gray-100 rounded"
                          title="Ver detalles"
                        >
                          <Eye className="w-4 h-4 text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(order)}
                          className="p-1 hover:bg-gray-100 rounded"
                          title="Editar pedido"
                        >
                          <Edit className="w-4 h-4 text-green-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {/* Fila expandible con subtablas */}
                  {expandedRows.has(order.id) && (
                    <tr>
                      <td colSpan={9} className="px-6 py-4 bg-gray-50">
                        <div className="space-y-6">
                          {/* Subtabla 1: Equipos del pedido */}
                          <div>
                            <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3">
                              Equipos del Pedido
                            </h3>
                            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                              <table className="w-full">
                                <thead className="bg-gray-100">
                                  <tr>
                                    <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">ID Detalle</th>
                                    <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Nombre Equipo</th>
                                    <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Cantidad</th>
                                    <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Precio Unitario</th>
                                    <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Estado</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                  {order.equipos.map((eq) => (
                                    <tr key={eq.idDetallePedido}>
                                      <td className="px-4 py-3 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                        {eq.idDetallePedido}
                                      </td>
                                      <td className="px-4 py-3 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                        {eq.equipo}
                                      </td>
                                      <td className="px-4 py-3 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                        {eq.cantidadDespachada}
                                      </td>
                                      <td className="px-4 py-3 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                        ${eq.precioUnitario}/día
                                      </td>
                                      <td className="px-4 py-3">
                                        {getEstadoEquipoBadge(eq.estado)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* Subtabla 2: Cobros asociados */}
                          {order.cobros.length > 0 && (
                            <div>
                              <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3">
                                Cobros Asociados al Pedido
                              </h3>
                              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                                <table className="w-full">
                                  <thead className="bg-gray-100">
                                    <tr>
                                      <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">ID Cobro</th>
                                      <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Descripción</th>
                                      <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Monto</th>
                                      <th className="px-4 py-2 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-gray-700">Tipo de Cobro</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-200">
                                    {order.cobros.map((cob) => (
                                      <tr key={cob.idCobro}>
                                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                          {cob.idCobro}
                                        </td>
                                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                          {cob.descripcion}
                                        </td>
                                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                          ${cob.monto}
                                        </td>
                                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                          {cob.tipoCobro}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron pedidos
            </p>
          </div>
        )}
      </div>

      {/* MODAL: Crear Pedido */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[1000px] w-full shadow-2xl border border-gray-200 my-8 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-orange-50 to-white sticky top-0 z-10 rounded-t-[20px]">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: '#fff5f2' }}
                >
                  <Plus className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                    Nuevo Pedido
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    Complete la información del pedido
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Información General */}
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-4">
                  Información General
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      ID Pedido (auto-generado)
                    </label>
                    <Input
                      value={orderForm.id || "Se generará automáticamente"}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Fecha de Pedido
                    </label>
                    <Input
                      type="date"
                      value={orderForm.fechaPedido}
                      onChange={(e) => setOrderForm({...orderForm, fechaPedido: e.target.value})}
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Cliente *
                    </label>
                    <select
                      value={orderForm.cliente}
                      onChange={(e) => setOrderForm({...orderForm, cliente: e.target.value, proyectoCliente: ""})}
                      className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    >
                      <option value="">Seleccione un cliente</option>
                      {mockClients.map((client) => (
                        <option key={client.id} value={client.nombre}>{client.nombre}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Proyecto *
                    </label>
                    <select
                      value={orderForm.proyectoCliente}
                      onChange={(e) => setOrderForm({...orderForm, proyectoCliente: e.target.value})}
                      className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                      disabled={!orderForm.cliente}
                    >
                      <option value="">Seleccione un proyecto</option>
                      {getClientProjects(orderForm.cliente).map((project) => (
                        <option key={project} value={project}>{project}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Estado
                    </label>
                    <Input
                      value={orderForm.estado}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Pedido por
                    </label>
                    <Input
                      value={orderForm.pedidoPor}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Valor Descuento
                    </label>
                    <Input
                      type="number"
                      min="0"
                      value={orderForm.valorDescuento}
                      onChange={(e) => setOrderForm({...orderForm, valorDescuento: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                </div>
              </div>

              {/* Equipos del Pedido */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900">
                    Equipos del Pedido
                  </h3>
                  <Button
                    onClick={addEquipment}
                    style={{ backgroundColor: theme.primaryColor }}
                    className="text-white hover:opacity-90 text-[14px] h-8"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Agregar Equipo
                  </Button>
                </div>

                {orderForm.equipos.length === 0 ? (
                  <div className="bg-gray-50 rounded-lg p-6 text-center">
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                      No hay equipos agregados. Haga clic en "Agregar Equipo" para comenzar.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orderForm.equipos.map((equipo, index) => (
                      <div key={`create-equipo-${index}`} className="bg-gray-50 rounded-lg p-4 relative">
                        <button
                          onClick={() => removeEquipment(index)}
                          className="absolute top-2 right-2 p-1 hover:bg-gray-200 rounded"
                          title="Eliminar equipo"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Proveedor *
                            </label>
                            <select
                              value={equipo.proveedor}
                              onChange={(e) => updateEquipment(index, "proveedor", e.target.value)}
                              className="w-full h-9 px-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                            >
                              <option value="">Seleccione proveedor</option>
                              {mockProveedores.map((prov) => (
                                <option key={prov} value={prov}>{prov}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Equipo *
                            </label>
                            <select
                              value={equipo.equipo}
                              onChange={(e) => updateEquipment(index, "equipo", e.target.value)}
                              className="w-full h-9 px-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                              disabled={!equipo.proveedor}
                            >
                              <option value="">Seleccione equipo</option>
                              {(mockEquiposPorProveedor[equipo.proveedor] || [])
                                .filter((eq) => eq.disponible)
                                .map((eq) => (
                                  <option key={eq.nombre} value={eq.nombre}>{eq.nombre}</option>
                                ))}
                            </select>
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Cantidad a Despachar *
                            </label>
                            <Input
                              type="number"
                              min="1"
                              value={equipo.cantidadDespachada}
                              onChange={(e) => updateEquipment(index, "cantidadDespachada", parseInt(e.target.value) || 1)}
                              disabled={isEquipmentMotorized(index)}
                              className="h-9 text-[13px]"
                            />
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Precio Alquiler Diario *
                            </label>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={equipo.precioUnitario}
                              onChange={(e) => updateEquipment(index, "precioUnitario", parseFloat(e.target.value) || 0)}
                              className="h-9 text-[13px]"
                            />
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Estado de Alquiler
                            </label>
                            <Input
                              value={equipo.estado}
                              disabled
                              className="bg-gray-100 h-9 text-[13px]"
                            />
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Precio Proveedor (info)
                            </label>
                            <Input
                              value={`$${equipo.precioProveedor}`}
                              disabled
                              className="bg-gray-100 h-9 text-[13px]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Cobros */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900">
                    Cobros (opcional)
                  </h3>
                  <Button
                    onClick={addCharge}
                    variant="outline"
                    className="text-[14px] h-8"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Agregar Cobro
                  </Button>
                </div>

                {orderForm.cobros.length > 0 && (
                  <div className="space-y-4">
                    {orderForm.cobros.map((cobro, index) => (
                      <div key={`create-cobro-${index}`} className="bg-blue-50 rounded-lg p-4 relative">
                        <button
                          onClick={() => removeCharge(index)}
                          className="absolute top-2 right-2 p-1 hover:bg-blue-100 rounded"
                          title="Eliminar cobro"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Descripción del Cobro
                            </label>
                            <textarea
                              value={cobro.descripcion}
                              onChange={(e) => updateCharge(index, "descripcion", e.target.value)}
                              className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                              rows={2}
                            />
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Monto
                            </label>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={cobro.monto}
                              onChange={(e) => updateCharge(index, "monto", parseFloat(e.target.value) || 0)}
                              className="h-9 text-[13px]"
                            />
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Tipo de Cobro
                            </label>
                            <select
                              value={cobro.tipoCobro}
                              onChange={(e) => updateCharge(index, "tipoCobro", e.target.value)}
                              className="w-full h-9 px-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                            >
                              <option value="Daños">Daños</option>
                              <option value="Pérdidas">Extraviación</option>
                              <option value="Transporte">Transporte</option>
                            </select>
                          </div>

                          {cobro.tipoCobro === "Transporte" && (
                            <div className="md:col-span-2">
                              <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                                Vehículo
                              </label>
                              <select
                                value={cobro.vehiculo || ""}
                                onChange={(e) => updateCharge(index, "vehiculo", e.target.value)}
                                className="w-full h-9 px-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                              >
                                <option value="">Seleccione un vehículo</option>
                                {mockVehiculos.map((vehiculo) => (
                                  <option key={vehiculo} value={vehiculo}>{vehiculo}</option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => setShowCreateModal(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveOrder}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                <Save className="w-4 h-4 mr-2" />
                Guardar Pedido
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Editar Pedido */}
      {showEditModal && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[1000px] w-full shadow-2xl border border-gray-200 my-8 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-orange-50 to-white sticky top-0 z-10 rounded-t-[20px]">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: '#fff5f2' }}
                >
                  <Edit className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                    Editar Pedido - {orderForm.id}
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    Modifique la información del pedido
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Información General */}
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-4">
                  Información General
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      ID Pedido
                    </label>
                    <Input
                      value={orderForm.id}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Fecha de Pedido
                    </label>
                    <Input
                      type="date"
                      value={orderForm.fechaPedido}
                      onChange={(e) => setOrderForm({...orderForm, fechaPedido: e.target.value})}
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Cliente *
                    </label>
                    <select
                      value={orderForm.cliente}
                      onChange={(e) => setOrderForm({...orderForm, cliente: e.target.value, proyectoCliente: ""})}
                      className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    >
                      <option value="">Seleccione un cliente</option>
                      {mockClients.map((client) => (
                        <option key={client.id} value={client.nombre}>{client.nombre}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Proyecto *
                    </label>
                    <select
                      value={orderForm.proyectoCliente}
                      onChange={(e) => setOrderForm({...orderForm, proyectoCliente: e.target.value})}
                      className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                      disabled={!orderForm.cliente}
                    >
                      <option value="">Seleccione un proyecto</option>
                      {getClientProjects(orderForm.cliente).map((project) => (
                        <option key={project} value={project}>{project}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Estado
                    </label>
                    <select
                      value={orderForm.estado}
                      onChange={(e) => setOrderForm({...orderForm, estado: e.target.value as any})}
                      className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    >
                      <option value="Creado">Creado</option>
                      <option value="Confirmado">Confirmado</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Pedido por
                    </label>
                    <Input
                      value={orderForm.pedidoPor}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                      Valor Descuento
                    </label>
                    <Input
                      type="number"
                      min="0"
                      value={orderForm.valorDescuento}
                      onChange={(e) => setOrderForm({...orderForm, valorDescuento: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                </div>
              </div>

              {/* Equipos del Pedido */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900">
                    Equipos del Pedido
                  </h3>
                  <Button
                    onClick={addEquipment}
                    style={{ backgroundColor: theme.primaryColor }}
                    className="text-white hover:opacity-90 text-[14px] h-8"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Agregar Equipo
                  </Button>
                </div>

                {orderForm.equipos.length === 0 ? (
                  <div className="bg-gray-50 rounded-lg p-6 text-center">
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                      No hay equipos agregados. Haga clic en "Agregar Equipo" para comenzar.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orderForm.equipos.map((equipo, index) => (
                      <div key={`edit-equipo-${index}`} className="bg-gray-50 rounded-lg p-4 relative">
                        <button
                          onClick={() => removeEquipment(index)}
                          className="absolute top-2 right-2 p-1 hover:bg-gray-200 rounded"
                          title="Eliminar equipo"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Proveedor *
                            </label>
                            <select
                              value={equipo.proveedor}
                              onChange={(e) => updateEquipment(index, "proveedor", e.target.value)}
                              className="w-full h-9 px-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                            >
                              <option value="">Seleccione proveedor</option>
                              {mockProveedores.map((prov) => (
                                <option key={prov} value={prov}>{prov}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Equipo *
                            </label>
                            <select
                              value={equipo.equipo}
                              onChange={(e) => updateEquipment(index, "equipo", e.target.value)}
                              className="w-full h-9 px-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                              disabled={!equipo.proveedor}
                            >
                              <option value="">Seleccione equipo</option>
                              {(mockEquiposPorProveedor[equipo.proveedor] || [])
                                .filter((eq) => eq.disponible)
                                .map((eq) => (
                                  <option key={eq.nombre} value={eq.nombre}>{eq.nombre}</option>
                                ))}
                            </select>
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Cantidad a Despachar *
                            </label>
                            <Input
                              type="number"
                              min="1"
                              value={equipo.cantidadDespachada}
                              onChange={(e) => updateEquipment(index, "cantidadDespachada", parseInt(e.target.value) || 1)}
                              disabled={isEquipmentMotorized(index)}
                              className="h-9 text-[13px]"
                            />
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Precio Alquiler Diario *
                            </label>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={equipo.precioUnitario}
                              onChange={(e) => updateEquipment(index, "precioUnitario", parseFloat(e.target.value) || 0)}
                              className="h-9 text-[13px]"
                            />
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Estado de Alquiler
                            </label>
                            <select
                              value={equipo.estado}
                              onChange={(e) => updateEquipment(index, "estado", e.target.value)}
                              className="w-full h-9 px-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                            >
                              <option value="En servicio">En servicio</option>
                              <option value="Devuelto">Devuelto</option>
                            </select>
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Precio Proveedor (info)
                            </label>
                            <Input
                              value={`$${equipo.precioProveedor}`}
                              disabled
                              className="bg-gray-100 h-9 text-[13px]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Cobros */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900">
                    Cobros (opcional)
                  </h3>
                  <Button
                    onClick={addCharge}
                    variant="outline"
                    className="text-[14px] h-8"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Agregar Cobro
                  </Button>
                </div>

                {orderForm.cobros.length > 0 && (
                  <div className="space-y-4">
                    {orderForm.cobros.map((cobro, index) => (
                      <div key={`edit-cobro-${index}`} className="bg-blue-50 rounded-lg p-4 relative">
                        <button
                          onClick={() => removeCharge(index)}
                          className="absolute top-2 right-2 p-1 hover:bg-blue-100 rounded"
                          title="Eliminar cobro"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Descripción del Cobro
                            </label>
                            <textarea
                              value={cobro.descripcion}
                              onChange={(e) => updateCharge(index, "descripcion", e.target.value)}
                              className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                              rows={2}
                            />
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Monto
                            </label>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={cobro.monto}
                              onChange={(e) => updateCharge(index, "monto", parseFloat(e.target.value) || 0)}
                              className="h-9 text-[13px]"
                            />
                          </div>

                          <div>
                            <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                              Tipo de Cobro
                            </label>
                            <select
                              value={cobro.tipoCobro}
                              onChange={(e) => updateCharge(index, "tipoCobro", e.target.value)}
                              className="w-full h-9 px-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                            >
                              <option value="Daños">Daños</option>
                              <option value="Pérdidas">Extraviación</option>
                              <option value="Transporte">Transporte</option>
                            </select>
                          </div>

                          {cobro.tipoCobro === "Transporte" && (
                            <div className="md:col-span-2">
                              <label className="block font-['Arimo',sans-serif] text-[12px] text-gray-700 mb-1">
                                Vehículo
                              </label>
                              <select
                                value={cobro.vehiculo || ""}
                                onChange={(e) => updateCharge(index, "vehiculo", e.target.value)}
                                className="w-full h-9 px-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px]"
                              >
                                <option value="">Seleccione un vehículo</option>
                                {mockVehiculos.map((vehiculo) => (
                                  <option key={vehiculo} value={vehiculo}>{vehiculo}</option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => setShowEditModal(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveOrder}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                <Save className="w-4 h-4 mr-2" />
                Actualizar Pedido
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Ver Detalles del Pedido */}
      {showViewModal && selectedOrder && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[900px] w-full shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-orange-50 to-white sticky top-0 z-10 rounded-t-[20px]">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: '#fff5f2' }}
                >
                  <Eye className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                    Detalles del Pedido - {selectedOrder.id}
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    Información completa del pedido
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Información General */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-4">
                  Información General
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID Pedido</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedOrder.id}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Fecha del Pedido</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {new Date(selectedOrder.fechaPedido).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Cliente</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedOrder.cliente}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Proyecto</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedOrder.proyectoCliente}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Estado</p>
                    <div className="mt-1">{getEstadoBadge(selectedOrder.estado)}</div>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Pedido por</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedOrder.pedidoPor}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Descuento</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">${selectedOrder.valorDescuento}</p>
                  </div>
                </div>
              </div>

              {/* Lista de Equipos */}
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3">
                  Equipos del Pedido
                </h3>
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left font-['Arimo',sans-serif] text-[12px] text-gray-700">Proveedor</th>
                        <th className="px-4 py-2 text-left font-['Arimo',sans-serif] text-[12px] text-gray-700">Equipo</th>
                        <th className="px-4 py-2 text-left font-['Arimo',sans-serif] text-[12px] text-gray-700">Cantidad</th>
                        <th className="px-4 py-2 text-left font-['Arimo',sans-serif] text-[12px] text-gray-700">Precio Unitario</th>
                        <th className="px-4 py-2 text-left font-['Arimo',sans-serif] text-[12px] text-gray-700">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {selectedOrder.equipos.map((eq) => (
                        <tr key={eq.idDetallePedido}>
                          <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">{eq.proveedor}</td>
                          <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">{eq.equipo}</td>
                          <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">{eq.cantidadDespachada}</td>
                          <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">${eq.precioUnitario}/día</td>
                          <td className="px-4 py-3">{getEstadoEquipoBadge(eq.estado)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Lista de Cobros */}
              {selectedOrder.cobros.length > 0 && (
                <div>
                  <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3">
                    Cobros Asociados
                  </h3>
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left font-['Arimo',sans-serif] text-[12px] text-gray-700">Descripción</th>
                          <th className="px-4 py-2 text-left font-['Arimo',sans-serif] text-[12px] text-gray-700">Monto</th>
                          <th className="px-4 py-2 text-left font-['Arimo',sans-serif] text-[12px] text-gray-700">Tipo</th>
                          <th className="px-4 py-2 text-left font-['Arimo',sans-serif] text-[12px] text-gray-700">Vehículo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {selectedOrder.cobros.map((cob) => (
                          <tr key={cob.idCobro}>
                            <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">{cob.descripcion}</td>
                            <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">${cob.monto}</td>
                            <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">{cob.tipoCobro}</td>
                            <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">{cob.vehiculo || "N/A"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowViewModal(false)}
              >
                Cerrar
              </Button>
              <Button
                onClick={() => exportToPDF(selectedOrder)}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                <FileText className="w-4 h-4 mr-2" />
                Exportar a PDF
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
