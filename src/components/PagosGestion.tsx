import { useState } from "react";
import { Search, Download, CheckCircle, Clock, XCircle, Eye, X, Plus, DollarSign, Calendar, FileText, ShoppingCart, AlertCircle, TrendingUp, Receipt } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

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
  accumulatedDebt: number; // Deuda acumulada hasta esta fecha
  daysOverdue: number; // Días de atraso
}

interface Payment {
  id: string;
  orderId: string;
  cutoffId: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  status: "completado";
  notes?: string;
}

interface OrderWithPayments {
  id: string;
  orderId: string;
  orderDate: string;
  clientName: string;
  clientDocument: string;
  totalBudget: number;
  deposit: number;
  totalAccumulated: number;
  totalPaid: number;
  totalPending: number;
  status: "activo" | "finalizado";
  cutoffs: CutoffRecord[];
  payments: Payment[];
}

const mockOrders: OrderWithPayments[] = [
  {
    id: "ORD-001",
    orderId: "ORD-001",
    orderDate: "01/12/2024",
    clientName: "Carlos López",
    clientDocument: "J0310000123456",
    totalBudget: 200000,
    deposit: 150000,
    totalAccumulated: 120000,
    totalPaid: 150000, // Solo depósito
    totalPending: 120000,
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
        status: "pendiente",
        accumulatedDebt: 40000,
        daysOverdue: 7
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
        status: "pendiente",
        accumulatedDebt: 80000, // Se acumula
        daysOverdue: 0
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
        status: "pendiente",
        accumulatedDebt: 120000, // Se sigue acumulando
        daysOverdue: 0
      }
    ],
    payments: []
  },
  {
    id: "ORD-002",
    orderId: "ORD-002",
    orderDate: "05/12/2024",
    clientName: "María García",
    clientDocument: "J0310000654321",
    totalBudget: 150000,
    deposit: 112500,
    totalAccumulated: 90000,
    totalPaid: 157500, // Depósito + 1 pago
    totalPending: 45000,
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
        status: "pagado",
        accumulatedDebt: 0,
        daysOverdue: 0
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
        status: "pendiente",
        accumulatedDebt: 45000,
        daysOverdue: 0
      }
    ],
    payments: [
      {
        id: "PAY-001",
        orderId: "ORD-002",
        cutoffId: "CUT-004",
        amount: 45000,
        paymentMethod: "Transferencia",
        paymentDate: "21/12/2024",
        status: "completado",
        notes: "Pago corte 1"
      }
    ]
  }
];

const paymentMethods = ["Efectivo", "Transferencia", "Cheque", "Tarjeta", "Depósito"];

type StatusTab = "all" | "activos" | "pendientes" | "finalizados";

export function PagosGestion() {
  const theme = useTheme();
  const [orders, setOrders] = useState<OrderWithPayments[]>(mockOrders);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<StatusTab>("all");
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());
  
  // Modales
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAddCutoffModal, setShowAddCutoffModal] = useState(false);
  const [showFinalPaymentModal, setShowFinalPaymentModal] = useState(false);
  
  // Estados seleccionados
  const [selectedOrder, setSelectedOrder] = useState<OrderWithPayments | null>(null);
  const [selectedCutoff, setSelectedCutoff] = useState<CutoffRecord | null>(null);
  
  // Formularios
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    paymentMethod: "Transferencia",
    paymentDate: new Date().toISOString().split('T')[0],
    notes: ""
  });

  const [cutoffForm, setCutoffForm] = useState({
    cutoffDate: new Date().toISOString().split('T')[0],
    periodStart: "",
    periodEnd: "",
    cutoffAmount: 0
  });

  // Función para obtener la fecha del último corte
  const getLastCutoffEndDate = (order: OrderWithPayments) => {
    if (order.cutoffs.length === 0) {
      // Si no hay cortes, usar la fecha del pedido
      return order.orderDate;
    }
    // Obtener el último corte y retornar su fecha de fin
    const lastCutoff = order.cutoffs[order.cutoffs.length - 1];
    return lastCutoff.periodEnd;
  };

  // Función para calcular el presupuesto basado en días
  const calculateBudgetByDays = (startDate: string, endDate: string, dailyRate: number) => {
    if (!startDate || !endDate) return 0;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 para incluir el día final
    
    return diffDays * dailyRate;
  };

  // Calcular la tarifa diaria del pedido (presupuesto total / días estimados o valor fijo)
  const getDailyRate = (order: OrderWithPayments) => {
    // Por ahora usaremos un cálculo simple: presupuesto total / 30 días como ejemplo
    // Esto puede ajustarse según la lógica de negocio real
    return order.totalBudget / 30;
  };

  const toggleOrderExpansion = (orderId: string) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  // REGISTRAR PAGO
  const handleRegisterPayment = () => {
    if (!selectedOrder || !selectedCutoff) return;

    if (paymentForm.amount <= 0) {
      toast.error("El monto debe ser mayor a 0");
      return;
    }

    if (paymentForm.amount > selectedCutoff.pendingAmount) {
      toast.error("El monto excede el saldo pendiente");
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

    // Actualizar orden
    const updatedOrders = orders.map(order => {
      if (order.orderId === selectedOrder.orderId) {
        const updatedCutoffs = order.cutoffs.map(cutoff => {
          if (cutoff.id === selectedCutoff.id) {
            const newTotalPaid = cutoff.totalPaid + paymentForm.amount;
            const newPendingAmount = cutoff.cutoffAmount - newTotalPaid;
            const newStatus = 
              newPendingAmount === 0 ? "pagado" :
              newTotalPaid > 0 ? "parcial" : "pendiente";

            // Recalcular deuda acumulada
            const newAccumulatedDebt = Math.max(0, cutoff.accumulatedDebt - paymentForm.amount);

            return {
              ...cutoff,
              totalPaid: newTotalPaid,
              pendingAmount: newPendingAmount,
              status: newStatus as any,
              accumulatedDebt: newAccumulatedDebt
            };
          }
          // Actualizar deuda acumulada de cortes siguientes
          const currentIndex = order.cutoffs.findIndex(c => c.id === selectedCutoff.id);
          const thisIndex = order.cutoffs.findIndex(c => c.id === cutoff.id);
          if (thisIndex > currentIndex) {
            return {
              ...cutoff,
              accumulatedDebt: Math.max(0, cutoff.accumulatedDebt - paymentForm.amount)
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
          totalPending: newTotalPending,
          payments: [...order.payments, newPayment]
        };
      }
      return order;
    });

    setOrders(updatedOrders);
    setShowPaymentModal(false);
    setPaymentForm({
      amount: 0,
      paymentMethod: "Transferencia",
      paymentDate: new Date().toISOString().split('T')[0],
      notes: ""
    });
    toast.success("Pago registrado exitosamente");
  };

  // AGREGAR NUEVO CORTE
  const handleAddCutoff = () => {
    if (!selectedOrder) return;

    if (!cutoffForm.cutoffDate || !cutoffForm.periodStart || !cutoffForm.periodEnd || cutoffForm.cutoffAmount <= 0) {
      toast.error("Complete todos los campos");
      return;
    }

    const updatedOrders = orders.map(order => {
      if (order.orderId === selectedOrder.orderId) {
        const newCutoffNumber = order.cutoffs.length + 1;
        const previousAccumulatedDebt = order.cutoffs.length > 0 
          ? order.cutoffs[order.cutoffs.length - 1].accumulatedDebt 
          : 0;

        const newCutoff: CutoffRecord = {
          id: `CUT-${Date.now()}`,
          cutoffNumber: newCutoffNumber,
          cutoffDate: new Date(cutoffForm.cutoffDate).toLocaleDateString('es-ES'),
          periodStart: new Date(cutoffForm.periodStart).toLocaleDateString('es-ES'),
          periodEnd: new Date(cutoffForm.periodEnd).toLocaleDateString('es-ES'),
          cutoffAmount: cutoffForm.cutoffAmount,
          totalPaid: 0,
          pendingAmount: cutoffForm.cutoffAmount,
          status: "pendiente",
          accumulatedDebt: previousAccumulatedDebt + cutoffForm.cutoffAmount,
          daysOverdue: 0
        };

        const newTotalAccumulated = order.totalAccumulated + cutoffForm.cutoffAmount;
        const newTotalPending = order.totalPending + cutoffForm.cutoffAmount;

        return {
          ...order,
          cutoffs: [...order.cutoffs, newCutoff],
          totalAccumulated: newTotalAccumulated,
          totalPending: newTotalPending
        };
      }
      return order;
    });

    setOrders(updatedOrders);
    setShowAddCutoffModal(false);
    setCutoffForm({
      cutoffDate: new Date().toISOString().split('T')[0],
      periodStart: "",
      periodEnd: "",
      cutoffAmount: 0
    });
    toast.success("Corte agregado exitosamente");
  };

  const openPaymentModal = (order: OrderWithPayments, cutoff: CutoffRecord) => {
    setSelectedOrder(order);
    setSelectedCutoff(cutoff);
    setPaymentForm({
      amount: cutoff.pendingAmount,
      paymentMethod: "Transferencia",
      paymentDate: new Date().toISOString().split('T')[0],
      notes: `Pago corte #${cutoff.cutoffNumber}`
    });
    setShowPaymentModal(true);
  };

  const openAddCutoffModal = (order: OrderWithPayments) => {
    setSelectedOrder(order);
    
    // Obtener la fecha del último corte
    const lastDate = getLastCutoffEndDate(order);
    
    // Convertir la fecha de formato dd/mm/yyyy a yyyy-mm-dd
    const convertToInputDate = (dateStr: string) => {
      const [day, month, year] = dateStr.split('/');
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    };
    
    // Calcular la siguiente fecha de inicio (un día después del último corte)
    const lastDateObj = new Date(convertToInputDate(lastDate));
    lastDateObj.setDate(lastDateObj.getDate() + 1);
    const nextStartDate = lastDateObj.toISOString().split('T')[0];
    
    setCutoffForm({
      cutoffDate: new Date().toISOString().split('T')[0],
      periodStart: nextStartDate,
      periodEnd: "",
      cutoffAmount: 0
    });
    
    setShowAddCutoffModal(true);
  };

  // ABRIR MODAL DE PAGO FINAL
  const openFinalPaymentModal = (order: OrderWithPayments) => {
    setSelectedOrder(order);
    setPaymentForm({
      amount: order.totalPending,
      paymentMethod: "Transferencia",
      paymentDate: new Date().toISOString().split('T')[0],
      notes: "Pago final - Liquidación total"
    });
    setShowFinalPaymentModal(true);
  };

  // REGISTRAR PAGO FINAL (PAGAR TODA LA DEUDA)
  const handleFinalPayment = () => {
    if (!selectedOrder) return;

    if (paymentForm.amount <= 0) {
      toast.error("El monto debe ser mayor a 0");
      return;
    }

    if (paymentForm.amount > selectedOrder.totalPending) {
      toast.error("El monto excede la deuda total pendiente");
      return;
    }

    // Crear un pago general para liquidación final
    const finalPayment: Payment = {
      id: `PAY-FINAL-${Date.now()}`,
      orderId: selectedOrder.orderId,
      cutoffId: "FINAL", // Identificador especial para pago final
      amount: paymentForm.amount,
      paymentMethod: paymentForm.paymentMethod,
      paymentDate: new Date(paymentForm.paymentDate).toLocaleDateString('es-ES'),
      status: "completado",
      notes: paymentForm.notes
    };

    // Actualizar orden
    const updatedOrders = orders.map(order => {
      if (order.orderId === selectedOrder.orderId) {
        let remainingPayment = paymentForm.amount;
        
        // Actualizar todos los cortes pendientes
        const updatedCutoffs = order.cutoffs.map(cutoff => {
          if (cutoff.status === "pendiente" || cutoff.status === "parcial") {
            const pendingAmount = cutoff.pendingAmount;
            
            if (remainingPayment >= pendingAmount) {
              // Pagar completamente este corte
              remainingPayment -= pendingAmount;
              return {
                ...cutoff,
                totalPaid: cutoff.cutoffAmount,
                pendingAmount: 0,
                status: "pagado" as const,
                accumulatedDebt: 0
              };
            } else if (remainingPayment > 0) {
              // Pago parcial
              const newTotalPaid = cutoff.totalPaid + remainingPayment;
              const newPendingAmount = cutoff.cutoffAmount - newTotalPaid;
              const paymentUsed = remainingPayment;
              remainingPayment = 0;
              
              return {
                ...cutoff,
                totalPaid: newTotalPaid,
                pendingAmount: newPendingAmount,
                status: "parcial" as const,
                accumulatedDebt: Math.max(0, cutoff.accumulatedDebt - paymentUsed)
              };
            }
          }
          return cutoff;
        });

        const newTotalPaid = order.totalPaid + paymentForm.amount;
        const newTotalPending = Math.max(0, order.totalPending - paymentForm.amount);

        return {
          ...order,
          cutoffs: updatedCutoffs,
          totalPaid: newTotalPaid,
          totalPending: newTotalPending,
          payments: [...order.payments, finalPayment]
        };
      }
      return order;
    });

    setOrders(updatedOrders);
    setShowFinalPaymentModal(false);
    setPaymentForm({
      amount: 0,
      paymentMethod: "Transferencia",
      paymentDate: new Date().toISOString().split('T')[0],
      notes: ""
    });
    toast.success("Pago final registrado exitosamente - Todos los cortes actualizados");
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.clientDocument.includes(searchTerm);
    
    const matchesTab = 
      activeTab === "all" ||
      (activeTab === "activos" && order.status === "activo") ||
      (activeTab === "finalizados" && order.status === "finalizado") ||
      (activeTab === "pendientes" && order.totalPending > 0);
    
    return matchesSearch && matchesTab;
  });

  const tabsConfig = [
    { id: "all" as StatusTab, label: "Todos", count: orders.length },
    { id: "activos" as StatusTab, label: "Activos", count: orders.filter(o => o.status === "activo").length },
    { id: "pendientes" as StatusTab, label: "Con Deuda", count: orders.filter(o => o.totalPending > 0).length },
    { id: "finalizados" as StatusTab, label: "Finalizados", count: orders.filter(o => o.status === "finalizado").length }
  ];

  const totalOrders = orders.length;
  const totalPendiente = orders.reduce((sum, o) => sum + o.totalPending, 0);
  const totalPagado = orders.reduce((sum, o) => sum + o.totalPaid, 0);
  const ordersWithDebt = orders.filter(o => o.totalPending > 0).length;

  return (
    <div className="space-y-4 md:space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[24px] md:text-[28px] text-gray-900">
            Gestión de Pagos
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-500 mt-1">
            Manejo de pagos por pedidos con cortes cada 15 días
          </p>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-blue-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total Pedidos</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-gray-900">{totalOrders}</p>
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
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Total Pendiente</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-red-600">${totalPendiente.toLocaleString('es-ES')}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-orange-600" />
            </div>
            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-500">Con Deuda</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[20px] md:text-[24px] text-orange-600">{ordersWithDebt}</p>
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
                    ? `text-gray-900 bg-orange-50`
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
                style={{ borderBottomColor: activeTab === tab.id ? theme.primaryColor : undefined }}
              >
                {tab.label}
                <Badge className="ml-2 bg-gray-200 text-gray-700 border-0 text-[11px] md:text-[12px]">{tab.count}</Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Contenido - Lista de Pedidos */}
        <div className="p-4 md:p-6 space-y-4">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4 md:p-6">
              {/* Header del Pedido */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-['Arimo',sans-serif] text-[16px] md:text-[18px] text-gray-900 font-medium">
                      {order.orderId}
                    </h3>
                    <Badge className={order.status === "activo" ? "bg-green-100 text-green-700 border-0" : "bg-gray-200 text-gray-700 border-0"}>
                      {order.status === "activo" ? "Activo" : "Finalizado"}
                    </Badge>
                  </div>
                  <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-600">
                    {order.clientName} - {order.clientDocument}
                  </p>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                    Fecha: {order.orderDate}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Deuda Pendiente</p>
                  <p className={`font-['Arimo',sans-serif] text-[20px] md:text-[24px] font-medium ${
                    order.totalPending > 0 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    ${order.totalPending.toLocaleString('es-ES')}
                  </p>
                </div>
              </div>

              {/* Resumen del Presupuesto */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 p-3 md:p-4 bg-white rounded-lg border border-gray-200">
                <div>
                  <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500">Presupuesto Total</p>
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
                  <p className="font-['Arimo',sans-serif] text-[11px] text-green-600">Total Pagado</p>
                  <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-green-600 font-medium">
                    ${order.totalPaid.toLocaleString('es-ES')}
                  </p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[11px] text-orange-600">Acumulado</p>
                  <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-orange-600 font-medium">
                    ${order.totalAccumulated.toLocaleString('es-ES')}
                  </p>
                </div>
              </div>

              {/* Botones */}
              <div className="flex flex-wrap gap-2 mb-4">
                <Button
                  onClick={() => toggleOrderExpansion(order.orderId)}
                  size="sm"
                  variant="outline"
                  className="text-[12px] md:text-[13px]"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {expandedOrders.has(order.orderId) ? "Ocultar" : "Ver"} {order.cutoffs.length} Cortes
                </Button>
                <Button
                  onClick={() => openAddCutoffModal(order)}
                  size="sm"
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90 text-[12px] md:text-[13px]"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Corte
                </Button>
                {order.totalPending > 0 && (
                  <Button
                    onClick={() => openFinalPaymentModal(order)}
                    size="sm"
                    style={{ backgroundColor: theme.primaryColor }}
                    className="text-white hover:opacity-90 text-[12px] md:text-[13px]"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Pagar Todo
                  </Button>
                )}
              </div>

              {/* Cortes Expandidos */}
              {expandedOrders.has(order.orderId) && (
                <div className="space-y-3 border-t border-gray-200 pt-4">
                  <h4 className="font-['Arimo',sans-serif] text-[14px] md:text-[15px] text-gray-900 font-medium">
                    Cortes cada 15 días ({order.cutoffs.length})
                  </h4>
                  
                  {order.cutoffs.map((cutoff) => (
                    <div key={cutoff.id} className="bg-white rounded-lg border border-gray-200 p-3 md:p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900 font-medium">
                            Corte #{cutoff.cutoffNumber} - {cutoff.cutoffDate}
                          </p>
                          <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500">
                            Período: {cutoff.periodStart} - {cutoff.periodEnd}
                          </p>
                          {cutoff.daysOverdue > 0 && (
                            <p className="font-['Arimo',sans-serif] text-[11px] text-red-600 mt-1">
                              ⚠️ {cutoff.daysOverdue} días de atraso
                            </p>
                          )}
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
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 p-3 bg-gray-50 rounded">
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-gray-500">Monto Corte</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-gray-900">
                            ${cutoff.cutoffAmount.toLocaleString('es-ES')}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-green-600">Pagado</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-green-600 font-medium">
                            ${cutoff.totalPaid.toLocaleString('es-ES')}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-red-600">Pendiente</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-red-600 font-medium">
                            ${cutoff.pendingAmount.toLocaleString('es-ES')}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-orange-600">Deuda Acumulada</p>
                          <p className="font-['Arimo',sans-serif] text-[12px] md:text-[13px] text-orange-600 font-medium">
                            ${cutoff.accumulatedDebt.toLocaleString('es-ES')}
                          </p>
                        </div>
                      </div>

                      {cutoff.status !== "pagado" && (
                        <Button
                          onClick={() => openPaymentModal(order, cutoff)}
                          size="sm"
                          style={{ backgroundColor: theme.primaryColor }}
                          className="text-white hover:opacity-90 w-full text-[11px] md:text-[12px]"
                        >
                          <DollarSign className="w-3 h-3 mr-1" />
                          Registrar Pago
                        </Button>
                      )}
                    </div>
                  ))}

                  {/* Pagos Registrados */}
                  {order.payments.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <h5 className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-900 font-medium mb-2">
                        Pagos Registrados ({order.payments.length})
                      </h5>
                      <div className="space-y-2">
                        {order.payments.map((payment) => (
                          <div key={payment.id} className="flex items-center justify-between bg-green-50 rounded p-2 md:p-3 border border-green-200">
                            <div>
                              <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-green-900 font-medium">
                                {payment.paymentDate} - {payment.paymentMethod}
                              </p>
                              {payment.notes && (
                                <p className="font-['Arimo',sans-serif] text-[10px] md:text-[11px] text-green-700">
                                  {payment.notes}
                                </p>
                              )}
                            </div>
                            <p className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-green-600 font-medium">
                              ${payment.amount.toLocaleString('es-ES')}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                No se encontraron pedidos
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Registrar Pago */}
      {showPaymentModal && selectedOrder && selectedCutoff && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #fff5f2, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fff5f2' }}>
                  <DollarSign className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                    Registrar Pago
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mt-1">
                    {selectedOrder.orderId} - Corte #{selectedCutoff.cutoffNumber}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-4">
              {/* Resumen del Corte */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h3 className="font-['Arimo',sans-serif] text-[14px] text-blue-900 font-medium mb-2">
                  Corte #{selectedCutoff.cutoffNumber} - {selectedCutoff.cutoffDate}
                </h3>
                <div className="grid grid-cols-2 gap-3 text-[13px]">
                  <div>
                    <p className="text-blue-700">Monto del Corte:</p>
                    <p className="text-blue-900 font-medium">${selectedCutoff.cutoffAmount.toLocaleString('es-ES')}</p>
                  </div>
                  <div>
                    <p className="text-blue-700">Ya Pagado:</p>
                    <p className="text-blue-900 font-medium">${selectedCutoff.totalPaid.toLocaleString('es-ES')}</p>
                  </div>
                  <div>
                    <p className="text-blue-700">Saldo Pendiente:</p>
                    <p className="text-blue-900 font-medium text-[16px]">${selectedCutoff.pendingAmount.toLocaleString('es-ES')}</p>
                  </div>
                  <div>
                    <p className="text-orange-700">Deuda Acumulada:</p>
                    <p className="text-orange-900 font-medium text-[16px]">${selectedCutoff.accumulatedDebt.toLocaleString('es-ES')}</p>
                  </div>
                </div>
              </div>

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

      {/* MODAL: Agregar Corte */}
      {showAddCutoffModal && selectedOrder && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #fff5f2, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fff5f2' }}>
                  <Calendar className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                    Agregar Nuevo Corte
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mt-1">
                    {selectedOrder.orderId}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowAddCutoffModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-4">
              <div>
                <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Fecha del Corte *
                </label>
                <Input
                  type="date"
                  value={cutoffForm.cutoffDate}
                  onChange={(e) => setCutoffForm({ ...cutoffForm, cutoffDate: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                    Inicio del Período *
                  </label>
                  <Input
                    type="date"
                    value={cutoffForm.periodStart}
                    onChange={(e) => setCutoffForm({ ...cutoffForm, periodStart: e.target.value })}
                    disabled
                    className="bg-gray-100"
                  />
                  <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500 mt-1">
                    Auto: Día siguiente al último corte
                  </p>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                    Fin del Período *
                  </label>
                  <Input
                    type="date"
                    value={cutoffForm.periodEnd}
                    onChange={(e) => {
                      const newEndDate = e.target.value;
                      setCutoffForm({ ...cutoffForm, periodEnd: newEndDate });
                      
                      // Calcular automáticamente el presupuesto
                      if (cutoffForm.periodStart && newEndDate && selectedOrder) {
                        const dailyRate = getDailyRate(selectedOrder);
                        const calculatedAmount = calculateBudgetByDays(cutoffForm.periodStart, newEndDate, dailyRate);
                        setCutoffForm(prev => ({ ...prev, periodEnd: newEndDate, cutoffAmount: Math.round(calculatedAmount) }));
                      }
                    }}
                  />
                  <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500 mt-1">
                    Al seleccionar, se calcula el presupuesto
                  </p>
                </div>
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700 mb-2">
                  Monto del Corte * {cutoffForm.periodStart && cutoffForm.periodEnd && (
                    <span className="text-green-600 text-[12px]">
                      ({Math.ceil((new Date(cutoffForm.periodEnd).getTime() - new Date(cutoffForm.periodStart).getTime()) / (1000 * 60 * 60 * 24)) + 1} días)
                    </span>
                  )}
                </label>
                <Input
                  type="number"
                  value={cutoffForm.cutoffAmount}
                  onChange={(e) => setCutoffForm({ ...cutoffForm, cutoffAmount: parseFloat(e.target.value) || 0 })}
                  placeholder="0"
                  min="0"
                />
                <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500 mt-1">
                  Calculado automáticamente. Puede editarse manualmente.
                </p>
              </div>

              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="font-['Arimo',sans-serif] text-[12px] text-blue-900">
                  💡 El inicio de período se toma automáticamente del último corte. El presupuesto se calcula según los días del período.
                </p>
              </div>
            </div>

            <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowAddCutoffModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAddCutoff} style={{ backgroundColor: theme.primaryColor }} className="text-white">
                <Plus className="w-4 h-4 mr-2" />
                Agregar Corte
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Pago Final */}
      {showFinalPaymentModal && selectedOrder && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-4 md:p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #fff5f2, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fff5f2' }}>
                  <DollarSign className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[20px] text-gray-900">
                    Pago Final
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[11px] md:text-[12px] text-gray-500 mt-1">
                    {selectedOrder.orderId}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowFinalPaymentModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-4">
              {/* Resumen del Pedido */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h3 className="font-['Arimo',sans-serif] text-[14px] text-blue-900 font-medium mb-2">
                  {selectedOrder.orderId} - {selectedOrder.clientName}
                </h3>
                <div className="grid grid-cols-2 gap-3 text-[13px]">
                  <div>
                    <p className="text-blue-700">Presupuesto Total:</p>
                    <p className="text-blue-900 font-medium">${selectedOrder.totalBudget.toLocaleString('es-ES')}</p>
                  </div>
                  <div>
                    <p className="text-blue-700">Ya Pagado:</p>
                    <p className="text-blue-900 font-medium">${selectedOrder.totalPaid.toLocaleString('es-ES')}</p>
                  </div>
                  <div>
                    <p className="text-blue-700">Saldo Pendiente:</p>
                    <p className="text-blue-900 font-medium text-[16px]">${selectedOrder.totalPending.toLocaleString('es-ES')}</p>
                  </div>
                </div>
              </div>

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
              <Button variant="outline" onClick={() => setShowFinalPaymentModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleFinalPayment} style={{ backgroundColor: theme.primaryColor }} className="text-white">
                <CheckCircle className="w-4 h-4 mr-2" />
                Registrar Pago Final
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}