import { useState } from "react";
import { Search, Download, CheckCircle, Clock, XCircle, Eye, X, Plus, DollarSign, Calendar, FileText, ShoppingCart, AlertCircle, TrendingUp } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface OrderWithCutoffs {
  id: string;
  orderId: string;
  orderDate: string;
  clientName: string;
  clientDocument: string;
  totalBudget: number; // Presupuesto total
  deposit: number; // 75% de garantía
  cutoffs: CutoffRecord[];
  totalAccumulated: number; // Total acumulado en cortes
  totalPaid: number; // Total pagado
  totalPending: number; // Total pendiente
}

interface CutoffRecord {
  id: string;
  cutoffNumber: number;
  cutoffDate: string; // Fecha del corte (cada 15 días)
  periodStart: string;
  periodEnd: string;
  cutoffAmount: number; // Monto de este corte
  totalPaid: number; // Total pagado en este corte
  pendingAmount: number; // Pendiente de este corte
  status: "pendiente" | "parcial" | "pagado";
}

interface Payment {
  id: string;
  orderId: string; // ID del pedido
  cutoffId?: string; // ID del corte (opcional)
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  status: "pendiente" | "completado" | "cancelado";
  notes?: string;
}

const mockOrders: OrderWithCutoffs[] = [
  {
    id: "ORD-001",
    orderId: "ORD-001",
    orderDate: "01/12/2024",
    clientName: "Carlos López",
    clientDocument: "J0310000123456",
    totalBudget: 200000,
    deposit: 150000, // 75%
    totalAccumulated: 80000,
    totalPaid: 180000, // Depósito + pagos
    totalPending: 20000,
    cutoffs: [
      {
        id: "CUT-001",
        cutoffNumber: 1,
        cutoffDate: "15/12/2024",
        periodStart: "01/12/2024",
        periodEnd: "15/12/2024",
        cutoffAmount: 40000,
        totalPaid: 40000,
        pendingAmount: 0,
        status: "pagado"
      },
      {
        id: "CUT-002",
        cutoffNumber: 2,
        cutoffDate: "30/12/2024",
        periodStart: "16/12/2024",
        periodEnd: "30/12/2024",
        cutoffAmount: 40000,
        totalPaid: 20000,
        pendingAmount: 20000,
        status: "parcial"
      }
    ]
  },
  {
    id: "ORD-002",
    orderId: "ORD-002",
    orderDate: "05/12/2024",
    clientName: "María García",
    clientDocument: "J0310000654321",
    totalBudget: 150000,
    deposit: 112500, // 75%
    totalAccumulated: 60000,
    totalPaid: 172500,
    totalPending: 0,
    cutoffs: [
      {
        id: "CUT-003",
        cutoffNumber: 1,
        cutoffDate: "20/12/2024",
        periodStart: "05/12/2024",
        periodEnd: "20/12/2024",
        cutoffAmount: 60000,
        totalPaid: 60000,
        pendingAmount: 0,
        status: "pagado"
      }
    ]
  },
  {
    id: "ORD-003",
    orderId: "ORD-003",
    orderDate: "10/12/2024",
    clientName: "Roberto Martínez",
    clientDocument: "001-123456-0001X",
    totalBudget: 180000,
    deposit: 135000, // 75%
    totalAccumulated: 45000,
    totalPaid: 135000, // Solo depósito
    totalPending: 45000,
    cutoffs: [
      {
        id: "CUT-004",
        cutoffNumber: 1,
        cutoffDate: "25/12/2024",
        periodStart: "10/12/2024",
        periodEnd: "25/12/2024",
        cutoffAmount: 45000,
        totalPaid: 0,
        pendingAmount: 45000,
        status: "pendiente"
      }
    ]
  }
];

const mockPayments: Payment[] = [
  {
    id: "PAY-001",
    orderId: "ORD-001",
    cutoffId: "CUT-001",
    amount: 40000,
    paymentMethod: "Transferencia",
    paymentDate: "16/12/2024",
    status: "completado",
    notes: "Pago completo corte 1"
  },
  {
    id: "PAY-002",
    orderId: "ORD-001",
    cutoffId: "CUT-002",
    amount: 20000,
    paymentMethod: "Efectivo",
    paymentDate: "31/12/2024",
    status: "completado",
    notes: "Abono parcial corte 2"
  },
  {
    id: "PAY-003",
    orderId: "ORD-002",
    cutoffId: "CUT-003",
    amount: 60000,
    paymentMethod: "Transferencia",
    paymentDate: "21/12/2024",
    status: "completado"
  }
];

const paymentMethods = ["Efectivo", "Transferencia", "Cheque", "Tarjeta", "Depósito"];

type StatusTab = "all" | "pendiente" | "parcial" | "pagado";

export function Pagos() {
  const theme = useTheme();
  const [orders, setOrders] = useState<OrderWithCutoffs[]>(mockOrders);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<StatusTab>("all");
  const [selectedOrder, setSelectedOrder] = useState<OrderWithCutoffs | null>(null);
  const [selectedCutoff, setSelectedCutoff] = useState<CutoffRecord | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showFinalPaymentModal, setShowFinalPaymentModal] = useState(false);
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());
  
  // Formulario de pago
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    paymentMethod: "Transferencia",
    paymentDate: new Date().toISOString().split('T')[0],
    notes: ""
  });

  const toggleOrderExpansion = (orderId: string) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  // Filtrar pedidos según el estado de sus cortes
  const getOrderStatus = (order: OrderWithCutoffs): "pendiente" | "parcial" | "pagado" => {
    const allPaid = order.cutoffs.every(c => c.status === "pagado") && order.totalPending === 0;
    const somePaid = order.cutoffs.some(c => c.status === "pagado" || c.status === "parcial");
    
    if (allPaid) return "pagado";
    if (somePaid) return "parcial";
    return "pendiente";
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.clientDocument.includes(searchTerm);
    
    const orderStatus = getOrderStatus(order);
    const matchesTab = activeTab === "all" || orderStatus === activeTab;
    
    return matchesSearch && matchesTab;
  });

  const handleOpenDetailsModal = (order: OrderWithCutoffs) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const handleOpenPaymentModal = (order: OrderWithCutoffs, cutoff: CutoffRecord) => {
    setSelectedOrder(order);
    setSelectedCutoff(cutoff);
    setPaymentForm({
      amount: 0,
      paymentMethod: "Transferencia",
      paymentDate: new Date().toISOString().split('T')[0],
      notes: ""
    });
    setShowPaymentModal(true);
  };

  const handleRegisterPayment = () => {
    if (!selectedOrder || !selectedCutoff) return;

    if (paymentForm.amount <= 0) {
      toast.error("El monto debe ser mayor a 0");
      return;
    }

    if (paymentForm.amount > selectedCutoff.pendingAmount) {
      toast.error("El monto excede el saldo pendiente del corte");
      return;
    }

    const newPayment: Payment = {
      id: `PAY-${Date.now()}`,
      orderId: selectedOrder.orderId,
      cutoffId: selectedCutoff.id,
      amount: paymentForm.amount,
      paymentMethod: paymentForm.paymentMethod,
      paymentDate: new Date(paymentForm.paymentDate).toLocaleDateString('es-ES'),
      status: "completado",
      notes: paymentForm.notes
    };

    // Actualizar pagos
    setPayments([...payments, newPayment]);

    // Actualizar orden y corte
    const updatedOrders = orders.map(order => {
      if (order.id === selectedOrder.id) {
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

    setOrders(updatedOrders);
    toast.success("Pago registrado exitosamente");
    setShowPaymentModal(false);
    setSelectedOrder(null);
    setSelectedCutoff(null);
  };

  const getOrderPayments = (orderId: string) => {
    return payments.filter(p => p.orderId === orderId);
  };

  const getCutoffPayments = (cutoffId: string) => {
    return payments.filter(p => p.cutoffId === cutoffId);
  };

  const handleDownloadReceipt = (order: OrderWithCutoffs) => {
    const orderPayments = getOrderPayments(order.orderId);
    
    const receiptContent = `
=================================================
COMPROBANTE DE PAGOS - ${order.orderId}
=================================================

INFORMACIÓN DEL PEDIDO:
Pedido: ${order.orderId}
Fecha del Pedido: ${order.orderDate}
Cliente: ${order.clientName}
Documento: ${order.clientDocument}

PRESUPUESTO Y GARANTÍA:
Presupuesto Total: $${order.totalBudget.toLocaleString('es-ES')}
Depósito (75%): $${order.deposit.toLocaleString('es-ES')}

RESUMEN FINANCIERO:
Total Acumulado en Cortes: $${order.totalAccumulated.toLocaleString('es-ES')}
Total Pagado: $${order.totalPaid.toLocaleString('es-ES')}
Saldo Pendiente: $${order.totalPending.toLocaleString('es-ES')}

=================================================
CORTES CADA 15 DÍAS (${order.cutoffs.length}):
=================================================
${order.cutoffs.map((cutoff, i) => `
Corte #${cutoff.cutoffNumber}
Fecha del Corte: ${cutoff.cutoffDate}
Período: ${cutoff.periodStart} - ${cutoff.periodEnd}
Monto del Corte: $${cutoff.cutoffAmount.toLocaleString('es-ES')}
Pagado: $${cutoff.totalPaid.toLocaleString('es-ES')}
Pendiente: $${cutoff.pendingAmount.toLocaleString('es-ES')}
Estado: ${cutoff.status === "pagado" ? "PAGADO" : cutoff.status === "parcial" ? "PAGO PARCIAL" : "PENDIENTE"}

Pagos de este corte:
${getCutoffPayments(cutoff.id).map((p, j) => `  ${j + 1}. ${p.paymentDate} - $${p.amount.toLocaleString('es-ES')} (${p.paymentMethod})${p.notes ? ' - ' + p.notes : ''}`).join('\n') || '  Sin pagos registrados'}
`).join('\n')}

=================================================
HISTORIAL COMPLETO DE PAGOS (${orderPayments.length}):
=================================================
${orderPayments.length > 0 ? orderPayments.map((p, i) => `
${i + 1}. Fecha: ${p.paymentDate}
   Monto: $${p.amount.toLocaleString('es-ES')}
   Método: ${p.paymentMethod}
   Estado: ${p.status}
   ${p.notes ? `Notas: ${p.notes}` : ''}
`).join('\n') : 'Sin pagos registrados'}

=================================================
Generado el ${new Date().toLocaleString('es-ES')}
=================================================
    `;

    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Comprobante_Pagos_${order.orderId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Comprobante descargado");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pagado":
        return <Badge className="bg-green-100 text-green-700 border-0">Pagado</Badge>;
      case "parcial":
        return <Badge className="bg-yellow-100 text-yellow-700 border-0">Parcial</Badge>;
      case "pendiente":
        return <Badge className="bg-red-100 text-red-700 border-0">Pendiente</Badge>;
      default:
        return <Badge className="bg-gray-200 text-gray-700 border-0">{status}</Badge>;
    }
  };

  const tabsConfig = [
    { id: "all" as StatusTab, label: "Todos", count: orders.length },
    { id: "pendiente" as StatusTab, label: "Pendientes", count: orders.filter(o => getOrderStatus(o) === "pendiente").length },
    { id: "parcial" as StatusTab, label: "Parciales", count: orders.filter(o => getOrderStatus(o) === "parcial").length },
    { id: "pagado" as StatusTab, label: "Pagados", count: orders.filter(o => getOrderStatus(o) === "pagado").length }
  ];

  const totalPendiente = orders.reduce((sum, o) => sum + o.totalPending, 0);
  const totalPagado = orders.reduce((sum, o) => sum + o.totalPaid, 0);
  const totalPresupuesto = orders.reduce((sum, o) => sum + o.totalBudget, 0);

  return (
    <div className="space-y-4 md:space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[24px] md:text-[28px] text-gray-900">
            Gestión de Pagos por Pedido
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-500 mt-1">
            Control de cortes cada 15 días y pagos
          </p>
        </div>
      </div>

      {/* Resumen General */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-blue-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Presupuesto Total</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-gray-900">${totalPresupuesto.toLocaleString('es-ES')}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total Pagado</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-green-600">${totalPagado.toLocaleString('es-ES')}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-red-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Saldo Pendiente</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-red-600">${totalPendiente.toLocaleString('es-ES')}</p>
        </div>
      </div>

      {/* Búsqueda */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por pedido, cliente o documento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200 overflow-x-auto">
          <div className="flex min-w-max">
            {tabsConfig.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 md:px-6 py-3 md:py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] transition-colors border-b-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-[#FF6B35] text-gray-900 bg-orange-50"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {tab.label}
                <Badge className="ml-2 bg-gray-200 text-gray-700 border-0 text-[11px] md:text-[12px]">{tab.count}</Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Tabla - Vista Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Pedido</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Cliente</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Presupuesto</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Depósito 75%</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Pagado</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Pendiente</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Cortes</th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <>
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleOrderExpansion(order.id)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          {expandedOrders.has(order.id) ? (
                            <XCircle className="w-4 h-4 text-gray-500" />
                          ) : (
                            <TrendingUp className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{order.orderId}</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">{order.orderDate}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{order.clientName}</p>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">{order.clientDocument}</p>
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      ${order.totalBudget.toLocaleString('es-ES')}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-blue-600">
                      ${order.deposit.toLocaleString('es-ES')}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-green-600">
                      ${order.totalPaid.toLocaleString('es-ES')}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-red-600">
                      ${order.totalPending.toLocaleString('es-ES')}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className="bg-gray-200 text-gray-700 border-0">
                        {order.cutoffs.length} cortes
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenDetailsModal(order)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                          title="Ver Detalles"
                        >
                          <Eye className="w-4 h-4 text-green-600" />
                        </button>
                        <button
                          onClick={() => handleDownloadReceipt(order)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                          title="Descargar Comprobante"
                        >
                          <Download className="w-4 h-4 text-blue-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {/* Cortes expandidos */}
                  {expandedOrders.has(order.id) && (
                    <tr>
                      <td colSpan={8} className="px-6 py-4 bg-gray-50">
                        <div className="space-y-3">
                          <h4 className="font-['Arimo',sans-serif] text-[14px] text-gray-900 font-medium">
                            Cortes cada 15 días:
                          </h4>
                          {order.cutoffs.map((cutoff) => (
                            <div key={cutoff.id} className="bg-white rounded-lg border border-gray-200 p-4">
                              <div className="flex items-center justify-between mb-3">
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900 font-medium">
                                    Corte #{cutoff.cutoffNumber} - {cutoff.cutoffDate}
                                  </p>
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                                    Período: {cutoff.periodStart} - {cutoff.periodEnd}
                                  </p>
                                </div>
                                {getStatusBadge(cutoff.status)}
                              </div>
                              
                              <div className="grid grid-cols-4 gap-4 mb-3">
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Monto Corte</p>
                                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                                    ${cutoff.cutoffAmount.toLocaleString('es-ES')}
                                  </p>
                                </div>
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Pagado</p>
                                  <p className="font-['Arimo',sans-serif] text-[14px] text-green-600">
                                    ${cutoff.totalPaid.toLocaleString('es-ES')}
                                  </p>
                                </div>
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Pendiente</p>
                                  <p className="font-['Arimo',sans-serif] text-[14px] text-red-600">
                                    ${cutoff.pendingAmount.toLocaleString('es-ES')}
                                  </p>
                                </div>
                                <div className="flex items-end">
                                  {cutoff.status !== "pagado" && (
                                    <Button
                                      onClick={() => handleOpenPaymentModal(order, cutoff)}
                                      size="sm"
                                      style={{ backgroundColor: theme.primaryColor }}
                                      className="text-white hover:opacity-90"
                                    >
                                      <Plus className="w-3 h-3 mr-1" />
                                      Pagar
                                    </Button>
                                  )}
                                </div>
                              </div>

                              {/* Pagos de este corte */}
                              {getCutoffPayments(cutoff.id).length > 0 && (
                                <div className="border-t border-gray-200 pt-3">
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-2">
                                    Pagos registrados:
                                  </p>
                                  <div className="space-y-2">
                                    {getCutoffPayments(cutoff.id).map((payment) => (
                                      <div key={payment.id} className="flex items-center justify-between bg-gray-50 rounded p-2">
                                        <div>
                                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-900">
                                            {payment.paymentDate} - {payment.paymentMethod}
                                          </p>
                                          {payment.notes && (
                                            <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500">{payment.notes}</p>
                                          )}
                                        </div>
                                        <p className="font-['Arimo',sans-serif] text-[13px] text-green-600 font-medium">
                                          ${payment.amount.toLocaleString('es-ES')}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                No se encontraron pedidos
              </p>
            </div>
          )}
        </div>

        {/* Vista Tablet/Mobile - Cards */}
        <div className="md:hidden p-4 space-y-4">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg border border-gray-200 p-4">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900 font-medium">{order.orderId}</p>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">{order.orderDate}</p>
                </div>
                <button
                  onClick={() => toggleOrderExpansion(order.id)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  {expandedOrders.has(order.id) ? (
                    <XCircle className="w-5 h-5 text-gray-500" />
                  ) : (
                    <TrendingUp className="w-5 h-5 text-gray-500" />
                  )}
                </button>
              </div>

              {/* Cliente */}
              <div className="mb-3">
                <p className="font-['Arimo',sans-serif] text-[13px] text-gray-900">{order.clientName}</p>
                <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500">{order.clientDocument}</p>
              </div>

              {/* Montos */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-blue-50 rounded p-2">
                  <p className="font-['Arimo',sans-serif] text-[11px] text-blue-600">Presupuesto</p>
                  <p className="font-['Arimo',sans-serif] text-[13px] text-blue-900">${order.totalBudget.toLocaleString('es-ES')}</p>
                </div>
                <div className="bg-green-50 rounded p-2">
                  <p className="font-['Arimo',sans-serif] text-[11px] text-green-600">Pagado</p>
                  <p className="font-['Arimo',sans-serif] text-[13px] text-green-900">${order.totalPaid.toLocaleString('es-ES')}</p>
                </div>
                <div className="bg-purple-50 rounded p-2">
                  <p className="font-['Arimo',sans-serif] text-[11px] text-purple-600">Depósito 75%</p>
                  <p className="font-['Arimo',sans-serif] text-[13px] text-purple-900">${order.deposit.toLocaleString('es-ES')}</p>
                </div>
                <div className="bg-red-50 rounded p-2">
                  <p className="font-['Arimo',sans-serif] text-[11px] text-red-600">Pendiente</p>
                  <p className="font-['Arimo',sans-serif] text-[13px] text-red-900">${order.totalPending.toLocaleString('es-ES')}</p>
                </div>
              </div>

              {/* Badge y Acciones */}
              <div className="flex items-center justify-between">
                <Badge className="bg-gray-200 text-gray-700 border-0 text-[11px]">
                  {order.cutoffs.length} cortes
                </Badge>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenDetailsModal(order)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Eye className="w-4 h-4 text-green-600" />
                  </button>
                  <button
                    onClick={() => handleDownloadReceipt(order)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Download className="w-4 h-4 text-blue-600" />
                  </button>
                </div>
              </div>

              {/* Cortes expandidos */}
              {expandedOrders.has(order.id) && (
                <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                  <h4 className="font-['Arimo',sans-serif] text-[13px] text-gray-900 font-medium">
                    Cortes cada 15 días:
                  </h4>
                  {order.cutoffs.map((cutoff) => (
                    <div key={cutoff.id} className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[13px] text-gray-900 font-medium">
                            Corte #{cutoff.cutoffNumber}
                          </p>
                          <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500">
                            {cutoff.periodStart} - {cutoff.periodEnd}
                          </p>
                        </div>
                        {getStatusBadge(cutoff.status)}
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 mb-2">
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] text-gray-500">Monto</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-900">
                            ${cutoff.cutoffAmount.toLocaleString('es-ES')}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] text-gray-500">Pagado</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-green-600">
                            ${cutoff.totalPaid.toLocaleString('es-ES')}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] text-gray-500">Pendiente</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-red-600">
                            ${cutoff.pendingAmount.toLocaleString('es-ES')}
                          </p>
                        </div>
                      </div>

                      {cutoff.status !== "pagado" && (
                        <Button
                          onClick={() => handleOpenPaymentModal(order, cutoff)}
                          size="sm"
                          style={{ backgroundColor: theme.primaryColor }}
                          className="text-white hover:opacity-90 w-full text-[12px]"
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          Registrar Pago
                        </Button>
                      )}

                      {/* Pagos del corte */}
                      {getCutoffPayments(cutoff.id).length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <p className="font-['Arimo',sans-serif] text-[10px] text-gray-500 mb-1">Pagos:</p>
                          {getCutoffPayments(cutoff.id).map((payment) => (
                            <div key={payment.id} className="flex items-center justify-between bg-white rounded p-2 mb-1">
                              <p className="font-['Arimo',sans-serif] text-[10px] text-gray-900">
                                {payment.paymentDate}
                              </p>
                              <p className="font-['Arimo',sans-serif] text-[11px] text-green-600 font-medium">
                                ${payment.amount.toLocaleString('es-ES')}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="font-['Arimo',sans-serif] text-[13px] text-gray-500">
                No se encontraron pedidos
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Ver Detalles */}
      {showDetailsModal && selectedOrder && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[700px] w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between sticky top-0 bg-white rounded-t-[20px]" style={{ background: 'linear-gradient(to right, #e8f5e9, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                    Detalles del Pedido
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mt-1">
                    {selectedOrder.orderId}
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

            <div className="p-4 md:p-6 space-y-4 md:space-y-6">
              {/* Información del Pedido */}
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[15px] md:text-[16px] text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  Información del Pedido
                </h3>
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Pedido</p>
                    <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">{selectedOrder.orderId}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Fecha</p>
                    <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">{selectedOrder.orderDate}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Cliente</p>
                    <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">{selectedOrder.clientName}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Documento</p>
                    <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900">{selectedOrder.clientDocument}</p>
                  </div>
                </div>
              </div>

              {/* Resumen Financiero */}
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[15px] md:text-[16px] text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  Resumen Financiero
                </h3>
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Presupuesto Total</p>
                    <p className="font-['Arimo',sans-serif] text-[16px] md:text-[18px] text-gray-900">
                      ${selectedOrder.totalBudget.toLocaleString('es-ES')}
                    </p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Depósito (75%)</p>
                    <p className="font-['Arimo',sans-serif] text-[16px] md:text-[18px] text-blue-600">
                      ${selectedOrder.deposit.toLocaleString('es-ES')}
                    </p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Total Pagado</p>
                    <p className="font-['Arimo',sans-serif] text-[16px] md:text-[18px] text-green-600">
                      ${selectedOrder.totalPaid.toLocaleString('es-ES')}
                    </p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mb-1">Saldo Pendiente</p>
                    <p className="font-['Arimo',sans-serif] text-[16px] md:text-[18px] text-red-600">
                      ${selectedOrder.totalPending.toLocaleString('es-ES')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Cortes */}
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[15px] md:text-[16px] text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  Cortes cada 15 días ({selectedOrder.cutoffs.length})
                </h3>
                <div className="space-y-3">
                  {selectedOrder.cutoffs.map((cutoff) => (
                    <div key={cutoff.id} className="bg-gray-50 rounded-lg border border-gray-200 p-3 md:p-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between mb-2 gap-2">
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900 font-medium">
                            Corte #{cutoff.cutoffNumber} - {cutoff.cutoffDate}
                          </p>
                          <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500">
                            {cutoff.periodStart} - {cutoff.periodEnd}
                          </p>
                        </div>
                        {getStatusBadge(cutoff.status)}
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 md:gap-3">
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-gray-500">Monto</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-gray-900">
                            ${cutoff.cutoffAmount.toLocaleString('es-ES')}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-gray-500">Pagado</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-green-600">
                            ${cutoff.totalPaid.toLocaleString('es-ES')}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-gray-500">Pendiente</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-red-600">
                            ${cutoff.pendingAmount.toLocaleString('es-ES')}
                          </p>
                        </div>
                      </div>

                      {getCutoffPayments(cutoff.id).length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-gray-500 mb-1">Pagos:</p>
                          {getCutoffPayments(cutoff.id).map((payment) => (
                            <div key={payment.id} className="flex items-center justify-between bg-white rounded p-2 mb-1">
                              <div>
                                <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-900">
                                  {payment.paymentDate} - {payment.paymentMethod}
                                </p>
                                {payment.notes && (
                                  <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-gray-500">{payment.notes}</p>
                                )}
                              </div>
                              <p className="font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-green-600 font-medium">
                                ${payment.amount.toLocaleString('es-ES')}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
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
              <Button
                onClick={() => handleDownloadReceipt(selectedOrder)}
                className="bg-blue-600 text-white hover:bg-blue-700 text-[13px] md:text-[14px]"
              >
                <Download className="w-4 h-4 mr-2" />
                Descargar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Registrar Pago */}
      {showPaymentModal && selectedOrder && selectedCutoff && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between sticky top-0 bg-white rounded-t-[20px]" style={{ background: 'linear-gradient(to right, #fff5f2, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fff5f2' }}>
                  <DollarSign className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                    Registrar Pago
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mt-1">
                    Corte #{selectedCutoff.cutoffNumber} - {selectedOrder.orderId}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-4 md:space-y-6">
              <div className="bg-blue-50 rounded-lg p-3 md:p-4 border border-blue-200">
                <div className="grid grid-cols-2 gap-2 text-[12px] md:text-[13px]">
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
                    <p className="text-blue-900 font-medium text-[15px] md:text-[16px]">${selectedCutoff.pendingAmount.toLocaleString('es-ES')}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Monto a Pagar *
                </label>
                <Input
                  type="number"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: parseFloat(e.target.value) || 0 })}
                  placeholder="0"
                  min="0"
                  max={selectedCutoff.pendingAmount}
                  className="text-[14px] md:text-[15px]"
                />
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Método de Pago *
                </label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[13px] md:text-[14px]"
                >
                  {paymentMethods.map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Fecha de Pago *
                </label>
                <Input
                  type="date"
                  value={paymentForm.paymentDate}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                  className="text-[13px] md:text-[14px]"
                />
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Notas (Opcional)
                </label>
                <Input
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                  placeholder="Ej: Pago parcial"
                  className="text-[13px] md:text-[14px]"
                />
              </div>
            </div>

            <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => setShowPaymentModal(false)}
                className="text-[13px] md:text-[14px]"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleRegisterPayment}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90 text-[13px] md:text-[14px]"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Registrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}