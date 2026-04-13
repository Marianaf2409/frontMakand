import { useState } from "react";
import { Search, Download, CheckCircle, Clock, Eye, X, Plus, DollarSign, User, Phone, Mail, Building2, ShoppingCart, AlertCircle, FileText } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Client {
  id: string;
  name: string;
  company: string;
  documentType: string;
  documentNumber: string;
  email: string;
  phone: string;
  address: string;
}

interface CutoffRecord {
  id: string;
  cutoffNumber: number;
  cutoffDate: string;
  periodStart: string;
  periodEnd: string;
  cutoffAmount: number;
  totalPaid: number;
  pendingAmount: number;
  status: "pendiente" | "parcial" | "pagado";
}

interface OrderWithCutoffs {
  orderId: string;
  orderDate: string;
  totalBudget: number;
  deposit: number;
  totalAccumulated: number;
  totalPaid: number;
  totalPending: number;
  status: "activo" | "finalizado";
  cutoffs: CutoffRecord[];
}

interface Payment {
  id: string;
  clientId: string;
  orderId: string;
  cutoffId?: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  paymentType: "corte" | "final"; // Pago de corte específico o pago final
  status: "completado";
  notes?: string;
}

interface ClientWithOrders extends Client {
  orders: OrderWithCutoffs[];
  totalPendingAllOrders: number;
  activeOrdersCount: number;
}

const mockClients: ClientWithOrders[] = [
  {
    id: "CLI-001",
    name: "Carlos López",
    company: "Constructora López S.A.",
    documentType: "RUC",
    documentNumber: "J0310000123456",
    email: "carlos@constructoralopez.com",
    phone: "+505 8888-1111",
    address: "Managua, Barrio Los Robles",
    activeOrdersCount: 1,
    totalPendingAllOrders: 120000, // Suma de TODOS los cortes pendientes
    orders: [
      {
        orderId: "ORD-001",
        orderDate: "01/12/2024",
        totalBudget: 200000,
        deposit: 150000,
        totalAccumulated: 120000, // Total de cortes
        totalPaid: 150000, // Solo depósito
        totalPending: 120000, // Tiene 3 cortes pendientes
        status: "activo",
        cutoffs: [
          {
            id: "CUT-001",
            cutoffNumber: 1,
            cutoffDate: "15/12/2024",
            periodStart: "01/12/2024",
            periodEnd: "15/12/2024",
            cutoffAmount: 40000,
            totalPaid: 0,
            pendingAmount: 40000,
            status: "pendiente"
          },
          {
            id: "CUT-002",
            cutoffNumber: 2,
            cutoffDate: "30/12/2024",
            periodStart: "16/12/2024",
            periodEnd: "30/12/2024",
            cutoffAmount: 40000,
            totalPaid: 0,
            pendingAmount: 40000,
            status: "pendiente"
          },
          {
            id: "CUT-003",
            cutoffNumber: 3,
            cutoffDate: "15/01/2025",
            periodStart: "31/12/2024",
            periodEnd: "15/01/2025",
            cutoffAmount: 40000,
            totalPaid: 0,
            pendingAmount: 40000,
            status: "pendiente"
          }
        ]
      }
    ]
  },
  {
    id: "CLI-002",
    name: "María García",
    company: "Infraestructura SPS",
    documentType: "RUC",
    documentNumber: "J0310000654321",
    email: "maria@infrasps.com",
    phone: "+505 8888-2222",
    address: "León, Centro Comercial",
    activeOrdersCount: 1,
    totalPendingAllOrders: 45000,
    orders: [
      {
        orderId: "ORD-002",
        orderDate: "05/12/2024",
        totalBudget: 150000,
        deposit: 112500,
        totalAccumulated: 90000,
        totalPaid: 157500, // Depósito + 1 corte pagado
        totalPending: 45000, // 1 corte pendiente
        status: "activo",
        cutoffs: [
          {
            id: "CUT-004",
            cutoffNumber: 1,
            cutoffDate: "20/12/2024",
            periodStart: "05/12/2024",
            periodEnd: "20/12/2024",
            cutoffAmount: 45000,
            totalPaid: 45000,
            pendingAmount: 0,
            status: "pagado"
          },
          {
            id: "CUT-005",
            cutoffNumber: 2,
            cutoffDate: "05/01/2025",
            periodStart: "21/12/2024",
            periodEnd: "05/01/2025",
            cutoffAmount: 45000,
            totalPaid: 0,
            pendingAmount: 45000,
            status: "pendiente"
          }
        ]
      }
    ]
  }
];

const mockPayments: Payment[] = [
  {
    id: "PAY-001",
    clientId: "CLI-002",
    orderId: "ORD-002",
    cutoffId: "CUT-004",
    amount: 45000,
    paymentMethod: "Transferencia",
    paymentDate: "21/12/2024",
    paymentType: "corte",
    status: "completado",
    notes: "Pago completo corte 1"
  }
];

const paymentMethods = ["Efectivo", "Transferencia", "Cheque", "Tarjeta", "Depósito"];
const documentTypes = ["RUC", "Cédula", "Cédula Extranjería", "Pasaporte"];

type MainTab = "clientes" | "pagos";

export function ClientesYPagos() {
  const theme = useTheme();
  const [clients, setClients] = useState<ClientWithOrders[]>(mockClients);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [searchTerm, setSearchTerm] = useState("");
  const [mainTab, setMainTab] = useState<MainTab>("clientes");
  const [expandedClients, setExpandedClients] = useState<Set<string>>(new Set());
  
  // Modales
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  
  // Estados para pagos
  const [selectedClient, setSelectedClient] = useState<ClientWithOrders | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithCutoffs | null>(null);
  const [selectedCutoff, setSelectedCutoff] = useState<CutoffRecord | null>(null);
  const [paymentType, setPaymentType] = useState<"corte" | "final">("corte");
  
  // Formularios
  const [clientForm, setClientForm] = useState({
    name: "",
    company: "",
    documentType: "RUC",
    documentNumber: "",
    email: "",
    phone: "",
    address: ""
  });
  
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    paymentMethod: "Transferencia",
    paymentDate: new Date().toISOString().split('T')[0],
    notes: ""
  });

  const toggleClientExpansion = (clientId: string) => {
    const newExpanded = new Set(expandedClients);
    if (newExpanded.has(clientId)) {
      newExpanded.delete(clientId);
    } else {
      newExpanded.add(clientId);
    }
    setExpandedClients(newExpanded);
  };

  // REGISTRAR NUEVO CLIENTE
  const handleAddClient = () => {
    if (!clientForm.name || !clientForm.documentNumber || !clientForm.phone) {
      toast.error("Complete los campos obligatorios");
      return;
    }

    const newClient: ClientWithOrders = {
      id: `CLI-${Date.now()}`,
      ...clientForm,
      orders: [],
      totalPendingAllOrders: 0,
      activeOrdersCount: 0
    };

    setClients([...clients, newClient]);
    setClientForm({
      name: "",
      company: "",
      documentType: "RUC",
      documentNumber: "",
      email: "",
      phone: "",
      address: ""
    });
    setShowAddClientModal(false);
    toast.success("Cliente registrado exitosamente");
  };

  // ABRIR MODAL DE PAGO
  const handleOpenPaymentModal = (
    client: ClientWithOrders, 
    order: OrderWithCutoffs, 
    type: "corte" | "final",
    cutoff?: CutoffRecord
  ) => {
    setSelectedClient(client);
    setSelectedOrder(order);
    setPaymentType(type);
    
    if (type === "corte" && cutoff) {
      setSelectedCutoff(cutoff);
      setPaymentForm({
        amount: cutoff.pendingAmount,
        paymentMethod: "Transferencia",
        paymentDate: new Date().toISOString().split('T')[0],
        notes: `Pago corte #${cutoff.cutoffNumber}`
      });
    } else if (type === "final") {
      // Pago final = suma de TODOS los cortes pendientes
      setSelectedCutoff(null);
      setPaymentForm({
        amount: order.totalPending,
        paymentMethod: "Transferencia",
        paymentDate: new Date().toISOString().split('T')[0],
        notes: "Pago final - Devolución de equipo"
      });
    }
    
    setShowPaymentModal(true);
  };

  // REGISTRAR PAGO
  const handleRegisterPayment = () => {
    if (!selectedClient || !selectedOrder) return;

    if (paymentForm.amount <= 0) {
      toast.error("El monto debe ser mayor a 0");
      return;
    }

    if (paymentType === "corte" && selectedCutoff) {
      // PAGO DE UN CORTE ESPECÍFICO
      if (paymentForm.amount > selectedCutoff.pendingAmount) {
        toast.error("El monto excede el saldo pendiente del corte");
        return;
      }

      const newPayment: Payment = {
        id: `PAY-${Date.now()}`,
        clientId: selectedClient.id,
        orderId: selectedOrder.orderId,
        cutoffId: selectedCutoff.id,
        amount: paymentForm.amount,
        paymentMethod: paymentForm.paymentMethod,
        paymentDate: new Date(paymentForm.paymentDate).toLocaleDateString('es-ES'),
        paymentType: "corte",
        status: "completado",
        notes: paymentForm.notes
      };

      setPayments([...payments, newPayment]);

      // Actualizar corte
      const updatedClients = clients.map(client => {
        if (client.id === selectedClient.id) {
          const updatedOrders = client.orders.map(order => {
            if (order.orderId === selectedOrder.orderId) {
              const updatedCutoffs = order.cutoffs.map(cutoff => {
                if (cutoff.id === selectedCutoff.id) {
                  const newTotalPaid = cutoff.totalPaid + paymentForm.amount;
                  const newPendingAmount = cutoff.cutoffAmount - newTotalPaid;
                  const newStatus = 
                    newPendingAmount === 0 ? "pagado" :
                    newTotalPaid > 0 ? "parcial" : "pendiente";

                  return {
                    ...cutoff,
                    totalPaid: newTotalPaid,
                    pendingAmount: newPendingAmount,
                    status: newStatus as any
                  };
                }
                return cutoff;
              });

              const newTotalPaid = order.totalPaid + paymentForm.amount;
              const newTotalPending = order.totalPending - paymentForm.amount;

              return {
                ...order,
                cutoffs: updatedCutoffs,
                totalPaid: newTotalPaid,
                totalPending: newTotalPending
              };
            }
            return order;
          });

          const newTotalPending = updatedOrders.reduce((sum, o) => sum + o.totalPending, 0);

          return {
            ...client,
            orders: updatedOrders,
            totalPendingAllOrders: newTotalPending
          };
        }
        return client;
      });

      setClients(updatedClients);
      toast.success("Pago de corte registrado exitosamente");

    } else if (paymentType === "final") {
      // PAGO FINAL - PAGA TODO LO ACUMULADO
      if (paymentForm.amount > selectedOrder.totalPending) {
        toast.error("El monto excede el total pendiente");
        return;
      }

      const newPayment: Payment = {
        id: `PAY-${Date.now()}`,
        clientId: selectedClient.id,
        orderId: selectedOrder.orderId,
        amount: paymentForm.amount,
        paymentMethod: paymentForm.paymentMethod,
        paymentDate: new Date(paymentForm.paymentDate).toLocaleDateString('es-ES'),
        paymentType: "final",
        status: "completado",
        notes: paymentForm.notes
      };

      setPayments([...payments, newPayment]);

      // Actualizar orden - distribuir el pago entre los cortes pendientes
      const updatedClients = clients.map(client => {
        if (client.id === selectedClient.id) {
          const updatedOrders = client.orders.map(order => {
            if (order.orderId === selectedOrder.orderId) {
              let remainingPayment = paymentForm.amount;
              
              const updatedCutoffs = order.cutoffs.map(cutoff => {
                if (cutoff.pendingAmount > 0 && remainingPayment > 0) {
                  const paymentForThisCutoff = Math.min(remainingPayment, cutoff.pendingAmount);
                  remainingPayment -= paymentForThisCutoff;
                  
                  const newTotalPaid = cutoff.totalPaid + paymentForThisCutoff;
                  const newPendingAmount = cutoff.cutoffAmount - newTotalPaid;
                  const newStatus = newPendingAmount === 0 ? "pagado" : "parcial";

                  return {
                    ...cutoff,
                    totalPaid: newTotalPaid,
                    pendingAmount: newPendingAmount,
                    status: newStatus as any
                  };
                }
                return cutoff;
              });

              const newTotalPaid = order.totalPaid + paymentForm.amount;
              const newTotalPending = order.totalPending - paymentForm.amount;
              const newStatus = newTotalPending === 0 ? "finalizado" : order.status;

              return {
                ...order,
                cutoffs: updatedCutoffs,
                totalPaid: newTotalPaid,
                totalPending: newTotalPending,
                status: newStatus as any
              };
            }
            return order;
          });

          const newTotalPending = updatedOrders.reduce((sum, o) => sum + o.totalPending, 0);
          const newActiveOrdersCount = updatedOrders.filter(o => o.status === "activo").length;

          return {
            ...client,
            orders: updatedOrders,
            totalPendingAllOrders: newTotalPending,
            activeOrdersCount: newActiveOrdersCount
          };
        }
        return client;
      });

      setClients(updatedClients);
      toast.success("Pago final registrado exitosamente");
    }

    setShowPaymentModal(false);
    setSelectedClient(null);
    setSelectedOrder(null);
    setSelectedCutoff(null);
  };

  const getClientPayments = (clientId: string) => {
    return payments.filter(p => p.clientId === clientId);
  };

  const getOrderPayments = (orderId: string) => {
    return payments.filter(p => p.orderId === orderId);
  };

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.documentNumber.includes(searchTerm)
  );

  const totalClients = clients.length;
  const totalPendiente = clients.reduce((sum, c) => sum + c.totalPendingAllOrders, 0);
  const clientsWithDebt = clients.filter(c => c.totalPendingAllOrders > 0).length;
  const totalPagado = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-4 md:space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[24px] md:text-[28px] text-gray-900">
            Clientes y Pagos
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-500 mt-1">
            Gestiona clientes, pedidos y registra pagos
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => setShowAddClientModal(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="text-white hover:opacity-90 text-[13px] md:text-[14px]"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Cliente
          </Button>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <User className="w-5 h-5 text-blue-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total Clientes</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-gray-900">{totalClients}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Con Deuda</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-red-600">{clientsWithDebt}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total Pagado</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-green-600">${totalPagado.toLocaleString('es-ES')}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total Pendiente</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-orange-600">${totalPendiente.toLocaleString('es-ES')}</p>
        </div>
      </div>

      {/* Búsqueda */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar cliente por nombre, empresa o documento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200 flex">
          <button
            onClick={() => setMainTab("clientes")}
            className={`flex-1 px-4 md:px-6 py-3 md:py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] transition-colors border-b-2 ${
              mainTab === "clientes"
                ? "border-[#FF6B35] text-gray-900 bg-orange-50"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <User className="w-4 h-4 inline mr-2" />
            Clientes y Pedidos
          </button>
          <button
            onClick={() => setMainTab("pagos")}
            className={`flex-1 px-4 md:px-6 py-3 md:py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] transition-colors border-b-2 ${
              mainTab === "pagos"
                ? "border-[#FF6B35] text-gray-900 bg-orange-50"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <DollarSign className="w-4 h-4 inline mr-2" />
            Historial de Pagos
          </button>
        </div>

        {/* CONTENIDO TAB CLIENTES */}
        {mainTab === "clientes" && (
          <div className="p-4 md:p-6">
            <div className="space-y-4">
              {filteredClients.map((client) => (
                <div key={client.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                  {/* Header del Cliente */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-['Arimo',sans-serif] text-[16px] md:text-[18px] text-gray-900 font-medium">
                          {client.name}
                        </h3>
                        <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-600">
                          {client.company}
                        </p>
                        <div className="flex flex-wrap gap-3 mt-2 text-[12px] md:text-[13px] text-gray-500">
                          <span><Phone className="w-3 h-3 inline mr-1" />{client.phone}</span>
                          <span><Mail className="w-3 h-3 inline mr-1" />{client.email}</span>
                          <span>{client.documentType}: {client.documentNumber}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Deuda Total</p>
                      <p className={`font-['Arimo',sans-serif] text-[20px] md:text-[24px] font-medium ${
                        client.totalPendingAllOrders > 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        ${client.totalPendingAllOrders.toLocaleString('es-ES')}
                      </p>
                      <Badge className={client.activeOrdersCount > 0 ? "bg-green-100 text-green-700 border-0 mt-2" : "bg-gray-200 text-gray-700 border-0 mt-2"}>
                        {client.activeOrdersCount} pedidos activos
                      </Badge>
                    </div>
                  </div>

                  {/* Pedidos del Cliente */}
                  {client.orders.length > 0 && (
                    <div className="space-y-3 border-t border-gray-200 pt-4">
                      <h4 className="font-['Arimo',sans-serif] text-[14px] md:text-[15px] text-gray-900 font-medium">
                        Pedidos ({client.orders.length})
                      </h4>
                      
                      {client.orders.map((order) => (
                        <div key={order.orderId} className="bg-white rounded-lg border border-gray-200 p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <p className="font-['Arimo',sans-serif] text-[14px] md:text-[15px] text-gray-900 font-medium">
                                {order.orderId}
                              </p>
                              <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                                Fecha: {order.orderDate}
                              </p>
                            </div>
                            <Badge className={order.status === "activo" ? "bg-green-100 text-green-700 border-0" : "bg-gray-200 text-gray-700 border-0"}>
                              {order.status === "activo" ? "Activo" : "Finalizado"}
                            </Badge>
                          </div>

                          {/* Resumen del Pedido */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 p-3 bg-gray-50 rounded">
                            <div>
                              <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500">Presupuesto</p>
                              <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">
                                ${order.totalBudget.toLocaleString('es-ES')}
                              </p>
                            </div>
                            <div>
                              <p className="font-['Arimo',sans-serif] text-[11px] text-blue-600">Depósito (75%)</p>
                              <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-blue-600 font-medium">
                                ${order.deposit.toLocaleString('es-ES')}
                              </p>
                            </div>
                            <div>
                              <p className="font-['Arimo',sans-serif] text-[11px] text-green-600">Pagado</p>
                              <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-green-600 font-medium">
                                ${order.totalPaid.toLocaleString('es-ES')}
                              </p>
                            </div>
                            <div>
                              <p className="font-['Arimo',sans-serif] text-[11px] text-red-600">Pendiente</p>
                              <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-red-600 font-medium">
                                ${order.totalPending.toLocaleString('es-ES')}
                              </p>
                            </div>
                          </div>

                          {/* Botón Pago Final (si hay deuda acumulada) */}
                          {order.totalPending > 0 && (
                            <div className="mb-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-orange-900 font-medium">
                                    💰 Deuda Acumulada Total
                                  </p>
                                  <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-orange-700">
                                    {order.cutoffs.filter(c => c.status !== "pagado").length} cortes pendientes
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-['Arimo',sans-serif] text-[18px] md:text-[20px] text-orange-600 font-medium">
                                    ${order.totalPending.toLocaleString('es-ES')}
                                  </p>
                                  <Button
                                    onClick={() => handleOpenPaymentModal(client, order, "final")}
                                    size="sm"
                                    className="bg-orange-600 text-white hover:bg-orange-700 mt-2 text-[12px]"
                                  >
                                    <DollarSign className="w-3 h-3 mr-1" />
                                    Pagar Todo
                                  </Button>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Cortes cada 15 días */}
                          <div className="space-y-2">
                            <button
                              onClick={() => toggleClientExpansion(client.id + order.orderId)}
                              className="flex items-center gap-2 text-[13px] text-gray-600 hover:text-gray-900"
                            >
                              <ShoppingCart className="w-4 h-4" />
                              Ver {order.cutoffs.length} cortes cada 15 días
                            </button>

                            {expandedClients.has(client.id + order.orderId) && (
                              <div className="space-y-2 pl-4 border-l-2 border-gray-200">
                                {order.cutoffs.map((cutoff) => (
                                  <div key={cutoff.id} className="bg-gray-50 rounded p-3 border border-gray-200">
                                    <div className="flex items-center justify-between mb-2">
                                      <div>
                                        <p className="font-['Arimo',sans-serif] text-[13px] text-gray-900 font-medium">
                                          Corte #{cutoff.cutoffNumber} - {cutoff.cutoffDate}
                                        </p>
                                        <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500">
                                          {cutoff.periodStart} - {cutoff.periodEnd}
                                        </p>
                                      </div>
                                      <Badge className={
                                        cutoff.status === "pagado" ? "bg-green-100 text-green-700 border-0" :
                                        cutoff.status === "parcial" ? "bg-yellow-100 text-yellow-700 border-0" :
                                        "bg-red-100 text-red-700 border-0"
                                      }>
                                        {cutoff.status === "pagado" ? "Pagado" : 
                                         cutoff.status === "parcial" ? "Parcial" : "Pendiente"}
                                      </Badge>
                                    </div>
                                    
                                    <div className="grid grid-cols-3 gap-2 mb-2">
                                      <div>
                                        <p className="font-['Arimo',sans-serif] text-[10px] text-gray-500">Monto</p>
                                        <p className="font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                          ${cutoff.cutoffAmount.toLocaleString('es-ES')}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="font-['Arimo',sans-serif] text-[10px] text-green-600">Pagado</p>
                                        <p className="font-['Arimo',sans-serif] text-[12px] text-green-600">
                                          ${cutoff.totalPaid.toLocaleString('es-ES')}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="font-['Arimo',sans-serif] text-[10px] text-red-600">Pendiente</p>
                                        <p className="font-['Arimo',sans-serif] text-[12px] text-red-600">
                                          ${cutoff.pendingAmount.toLocaleString('es-ES')}
                                        </p>
                                      </div>
                                    </div>

                                    {cutoff.status !== "pagado" && (
                                      <Button
                                        onClick={() => handleOpenPaymentModal(client, order, "corte", cutoff)}
                                        size="sm"
                                        style={{ backgroundColor: theme.primaryColor }}
                                        className="text-white hover:opacity-90 w-full text-[11px]"
                                      >
                                        <DollarSign className="w-3 h-3 mr-1" />
                                        Pagar Corte
                                      </Button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Pagos de este pedido */}
                          {getOrderPayments(order.orderId).length > 0 && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                              <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-2">
                                Pagos registrados ({getOrderPayments(order.orderId).length}):
                              </p>
                              <div className="space-y-1">
                                {getOrderPayments(order.orderId).map((payment) => (
                                  <div key={payment.id} className="flex items-center justify-between bg-green-50 rounded p-2 text-[11px]">
                                    <span className="text-gray-700">
                                      {payment.paymentDate} - {payment.paymentMethod}
                                      {payment.paymentType === "final" && " (Pago Final)"}
                                    </span>
                                    <span className="text-green-600 font-medium">
                                      ${payment.amount.toLocaleString('es-ES')}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {client.orders.length === 0 && (
                    <div className="text-center py-6 text-gray-500 text-[13px]">
                      Este cliente no tiene pedidos registrados
                    </div>
                  )}
                </div>
              ))}

              {filteredClients.length === 0 && (
                <div className="text-center py-12">
                  <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                    No se encontraron clientes
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CONTENIDO TAB PAGOS */}
        {mainTab === "pagos" && (
          <div className="p-4 md:p-6">
            <div className="space-y-3">
              <h3 className="font-['Arimo',sans-serif] text-[16px] text-gray-900 font-medium mb-4">
                Historial Completo de Pagos ({payments.length})
              </h3>
              
              {payments.map((payment) => {
                const client = clients.find(c => c.id === payment.clientId);
                return (
                  <div key={payment.id} className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900 font-medium">
                            {client?.name || "Cliente Desconocido"}
                          </p>
                          <Badge className={payment.paymentType === "final" ? "bg-orange-100 text-orange-700 border-0" : "bg-blue-100 text-blue-700 border-0"}>
                            {payment.paymentType === "final" ? "Pago Final" : "Pago de Corte"}
                          </Badge>
                        </div>
                        <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                          Pedido: {payment.orderId} • {payment.paymentDate} • {payment.paymentMethod}
                        </p>
                        {payment.notes && (
                          <p className="font-['Arimo',sans-serif] text-[11px] text-gray-400 mt-1">
                            {payment.notes}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-['Arimo',sans-serif] text-[18px] md:text-[20px] text-green-600 font-medium">
                          ${payment.amount.toLocaleString('es-ES')}
                        </p>
                        <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500">
                          ID: {payment.id}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {payments.length === 0 && (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                    No hay pagos registrados
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MODAL: Registrar Cliente */}
      {showAddClientModal && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                  Registrar Nuevo Cliente
                </h2>
              </div>
              <button onClick={() => setShowAddClientModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                    Nombre Completo *
                  </label>
                  <Input
                    value={clientForm.name}
                    onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                    placeholder="Ej: Carlos López"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                    Empresa
                  </label>
                  <Input
                    value={clientForm.company}
                    onChange={(e) => setClientForm({ ...clientForm, company: e.target.value })}
                    placeholder="Ej: Constructora López S.A."
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                    Tipo Documento *
                  </label>
                  <select
                    value={clientForm.documentType}
                    onChange={(e) => setClientForm({ ...clientForm, documentType: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 font-['Arimo',sans-serif] text-[14px]"
                  >
                    {documentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                    Número Documento *
                  </label>
                  <Input
                    value={clientForm.documentNumber}
                    onChange={(e) => setClientForm({ ...clientForm, documentNumber: e.target.value })}
                    placeholder="Ej: J0310000123456"
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                    Teléfono *
                  </label>
                  <Input
                    value={clientForm.phone}
                    onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                    placeholder="+505 8888-1111"
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                    Email
                  </label>
                  <Input
                    type="email"
                    value={clientForm.email}
                    onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                    placeholder="cliente@ejemplo.com"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                    Dirección
                  </label>
                  <Input
                    value={clientForm.address}
                    onChange={(e) => setClientForm({ ...clientForm, address: e.target.value })}
                    placeholder="Ej: Managua, Barrio Los Robles"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowAddClientModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAddClient} style={{ backgroundColor: theme.primaryColor }} className="text-white">
                <CheckCircle className="w-4 h-4 mr-2" />
                Registrar Cliente
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Registrar Pago */}
      {showPaymentModal && selectedClient && selectedOrder && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #fff5f2, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fff5f2' }}>
                  <DollarSign className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                    {paymentType === "final" ? "Pago Final - Total Acumulado" : "Pago de Corte"}
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mt-1">
                    {selectedClient.name} - {selectedOrder.orderId}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-4">
              {/* Resumen */}
              {paymentType === "final" ? (
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <h3 className="font-['Arimo',sans-serif] text-[14px] text-orange-900 font-medium mb-3">
                    💰 Deuda Total Acumulada
                  </h3>
                  <div className="space-y-2 text-[13px]">
                    <div className="flex justify-between">
                      <span className="text-orange-700">Cortes Pendientes:</span>
                      <span className="text-orange-900 font-medium">
                        {selectedOrder.cutoffs.filter(c => c.status !== "pagado").length} de {selectedOrder.cutoffs.length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-orange-700">Total a Pagar:</span>
                      <span className="text-orange-900 font-medium text-[16px]">
                        ${selectedOrder.totalPending.toLocaleString('es-ES')}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-orange-600 mt-2">
                    Este pago se distribuirá automáticamente entre todos los cortes pendientes
                  </p>
                </div>
              ) : selectedCutoff && (
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <h3 className="font-['Arimo',sans-serif] text-[14px] text-blue-900 font-medium mb-2">
                    Corte #{selectedCutoff.cutoffNumber} - {selectedCutoff.cutoffDate}
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-[13px]">
                    <div>
                      <p className="text-blue-700">Monto del Corte:</p>
                      <p className="text-blue-900 font-medium">${selectedCutoff.cutoffAmount.toLocaleString('es-ES')}</p>
                    </div>
                    <div>
                      <p className="text-blue-700">Ya Pagado:</p>
                      <p className="text-blue-900 font-medium">${selectedCutoff.totalPaid.toLocaleString('es-ES')}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-blue-700">Saldo Pendiente:</p>
                      <p className="text-blue-900 font-medium text-[16px]">${selectedCutoff.pendingAmount.toLocaleString('es-ES')}</p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Monto a Pagar *
                </label>
                <Input
                  type="number"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: parseFloat(e.target.value) || 0 })}
                  placeholder="0"
                  min="0"
                />
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Método de Pago *
                </label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-gray-200 font-['Arimo',sans-serif] text-[14px]"
                >
                  {paymentMethods.map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Fecha de Pago *
                </label>
                <Input
                  type="date"
                  value={paymentForm.paymentDate}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Notas
                </label>
                <Input
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                  placeholder="Observaciones adicionales"
                />
              </div>
            </div>

            <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowPaymentModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleRegisterPayment} style={{ backgroundColor: theme.primaryColor }} className="text-white">
                <CheckCircle className="w-4 h-4 mr-2" />
                Registrar Pago
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
