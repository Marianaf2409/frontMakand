import { useState } from "react";
import { Search, Download, CheckCircle, Clock, XCircle, ChevronDown, ChevronRight, Eye, User, Building2, MapPin, Mail, Phone, X, Plus, Edit, Trash2, Users, FileText, DollarSign, Calendar } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface ClientInfo {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  personType: "natural" | "juridica";
  location: string;
  documentType: string;
  documentNumber: string;
}

interface CutoffRecord {
  id: string;
  orderId: string;
  clientId: string;
  cutoffDate: string; // Fecha de corte (cada 15 días)
  cutoffAmount: number; // Monto total del corte
  totalPaid: number; // Total pagado de este corte
  status: "por-cobrar" | "abono" | "pago-completo";
  payments: Payment[]; // Pagos asociados a este corte
}

interface Payment {
  id: string;
  cutoffId: string; // ID del corte al que pertenece
  amount: number;
  paymentMethod: string;
  paymentDate: string; // Fecha en que se hizo el pago
  notes?: string;
}

const mockClients: ClientInfo[] = [
  {
    id: "CLI-001",
    name: "Carlos López",
    company: "Constructora López S.A.",
    email: "carlos@constructoralopez.com",
    phone: "+505 8888-1111",
    personType: "juridica",
    location: "Managua, Barrio Los Robles",
    documentType: "RUC",
    documentNumber: "J0310000123456"
  },
  {
    id: "CLI-002",
    name: "María García",
    company: "Infraestructura SPS",
    email: "maria@infrasps.com",
    phone: "+505 8888-2222",
    personType: "juridica",
    location: "León, Centro Comercial",
    documentType: "RUC",
    documentNumber: "J0310000654321"
  },
  {
    id: "CLI-003",
    name: "Roberto Martínez",
    company: "Obra Providencia 100",
    email: "roberto@providencia.com",
    phone: "+505 8888-3333",
    personType: "natural",
    location: "Granada, Calle Central",
    documentType: "Cédula",
    documentNumber: "001-123456-0001X"
  },
  {
    id: "CLI-004",
    name: "Ana Sánchez",
    company: "Pavimentos del Sur",
    email: "ana@pavimentosur.com",
    phone: "+505 8888-4444",
    personType: "juridica",
    location: "Masaya, Zona Industrial",
    documentType: "RUC",
    documentNumber: "J0310000789012"
  }
];

const mockCutoffs: CutoffRecord[] = [
  {
    id: "CUT-001",
    orderId: "ORD-001",
    clientId: "CLI-001",
    cutoffDate: "01/12/2025",
    cutoffAmount: 25000,
    totalPaid: 16800,
    status: "abono",
    payments: [
      { id: "PAY-001", cutoffId: "CUT-001", amount: 10000, paymentMethod: "Transferencia", paymentDate: "05/12/2025", notes: "Abono inicial 40%" },
      { id: "PAY-002", cutoffId: "CUT-001", amount: 6800, paymentMethod: "Transferencia", paymentDate: "10/12/2025", notes: "Segundo abono" }
    ]
  },
  {
    id: "CUT-002",
    orderId: "ORD-001",
    clientId: "CLI-001",
    cutoffDate: "15/12/2025",
    cutoffAmount: 18000,
    totalPaid: 0,
    status: "por-cobrar",
    payments: []
  },
  {
    id: "CUT-003",
    orderId: "ORD-002",
    clientId: "CLI-002",
    cutoffDate: "01/12/2025",
    cutoffAmount: 60000,
    totalPaid: 43780,
    status: "abono",
    payments: [
      { id: "PAY-003", cutoffId: "CUT-003", amount: 30000, paymentMethod: "Cheque", paymentDate: "03/12/2025", notes: "Abono 50%" },
      { id: "PAY-004", cutoffId: "CUT-003", amount: 13780, paymentMethod: "Transferencia", paymentDate: "08/12/2025" }
    ]
  },
  {
    id: "CUT-004",
    orderId: "ORD-003",
    clientId: "CLI-003",
    cutoffDate: "01/12/2025",
    cutoffAmount: 4500,
    totalPaid: 0,
    status: "por-cobrar",
    payments: []
  },
  {
    id: "CUT-005",
    orderId: "ORD-004",
    clientId: "CLI-004",
    cutoffDate: "15/11/2025",
    cutoffAmount: 6800,
    totalPaid: 6800,
    status: "pago-completo",
    payments: [
      { id: "PAY-005", cutoffId: "CUT-005", amount: 6800, paymentMethod: "Efectivo", paymentDate: "15/11/2025", notes: "Pago completo del corte" }
    ]
  }
];

type CutoffTab = "all" | "por-cobrar" | "abono" | "pago-completo";
type MainTab = "cutoffs" | "clients";

export function Payments() {
  const theme = useTheme();
  const [mainTab, setMainTab] = useState<MainTab>("cutoffs");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<CutoffTab>("all");
  const [cutoffs, setCutoffs] = useState<CutoffRecord[]>(mockCutoffs);
  const [clients, setClients] = useState<ClientInfo[]>(mockClients);
  const [expandedCutoffs, setExpandedCutoffs] = useState<string[]>([]);
  const [showViewCutoffModal, setShowViewCutoffModal] = useState(false);
  const [showAddCutoffModal, setShowAddCutoffModal] = useState(false);
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [showViewClientModal, setShowViewClientModal] = useState(false);
  const [selectedCutoff, setSelectedCutoff] = useState<CutoffRecord | null>(null);
  const [selectedClient, setSelectedClient] = useState<ClientInfo | null>(null);
  const [editingCutoffId, setEditingCutoffId] = useState<string | null>(null);
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  
  const [cutoffFormData, setCutoffFormData] = useState({
    orderId: "",
    clientId: "",
    cutoffDate: "",
    cutoffAmount: "" as number | string
  });

  const [paymentFormData, setPaymentFormData] = useState({
    amount: "" as number | string,
    paymentMethod: "Transferencia",
    paymentDate: "",
    notes: ""
  });

  const [clientFormData, setClientFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    personType: "juridica" as ClientInfo["personType"],
    location: "",
    documentType: "RUC",
    documentNumber: ""
  });

  const filteredCutoffs = cutoffs.filter((cutoff) => {
    const client = clients.find(c => c.id === cutoff.clientId);
    const matchesSearch =
      cutoff.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cutoff.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client?.company.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTab = activeTab === "all" || cutoff.status === activeTab;
    
    return matchesSearch && matchesTab;
  });

  const filteredClients = clients.filter((client) =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone.includes(searchTerm)
  );

  // Agrupar cortes por cliente
  const groupedByClient = filteredCutoffs.reduce((acc, cutoff) => {
    const client = clients.find(c => c.id === cutoff.clientId);
    if (!client) return acc;

    if (!acc[client.id]) {
      acc[client.id] = {
        client,
        cutoffs: [],
        totalDebt: 0,
        totalPaid: 0
      };
    }
    acc[client.id].cutoffs.push(cutoff);
    acc[client.id].totalDebt += cutoff.cutoffAmount;
    acc[client.id].totalPaid += cutoff.totalPaid;
    return acc;
  }, {} as Record<string, { client: ClientInfo; cutoffs: CutoffRecord[]; totalDebt: number; totalPaid: number }>);

  const toggleCutoffExpand = (cutoffId: string) => {
    if (expandedCutoffs.includes(cutoffId)) {
      setExpandedCutoffs(expandedCutoffs.filter((id) => id !== cutoffId));
    } else {
      setExpandedCutoffs([...expandedCutoffs, cutoffId]);
    }
  };

  const handleOpenAddCutoffModal = (cutoff?: CutoffRecord) => {
    if (cutoff) {
      setEditingCutoffId(cutoff.id);
      setCutoffFormData({
        orderId: cutoff.orderId,
        clientId: cutoff.clientId,
        cutoffDate: cutoff.cutoffDate,
        cutoffAmount: cutoff.cutoffAmount
      });
    } else {
      setEditingCutoffId(null);
      setCutoffFormData({
        orderId: "",
        clientId: "",
        cutoffDate: "",
        cutoffAmount: ""
      });
    }
    setShowAddCutoffModal(true);
  };

  const handleOpenAddPaymentModal = (cutoff: CutoffRecord) => {
    setSelectedCutoff(cutoff);
    setPaymentFormData({
      amount: "",
      paymentMethod: "Transferencia",
      paymentDate: "",
      notes: ""
    });
    setShowAddPaymentModal(true);
  };

  const handleOpenAddClientModal = (client?: ClientInfo) => {
    if (client) {
      setEditingClientId(client.id);
      setClientFormData({
        name: client.name,
        company: client.company,
        email: client.email,
        phone: client.phone,
        personType: client.personType,
        location: client.location,
        documentType: client.documentType,
        documentNumber: client.documentNumber
      });
    } else {
      setEditingClientId(null);
      setClientFormData({
        name: "",
        company: "",
        email: "",
        phone: "",
        personType: "juridica",
        location: "",
        documentType: "RUC",
        documentNumber: ""
      });
    }
    setShowAddClientModal(true);
  };

  const handleSubmitCutoff = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingCutoffId) {
      setCutoffs(cutoffs.map(c => 
        c.id === editingCutoffId ? { ...c, ...cutoffFormData, cutoffAmount: Number(cutoffFormData.cutoffAmount) } : c
      ));
      toast.success("Corte actualizado exitosamente");
    } else {
      const newCutoff: CutoffRecord = {
        id: `CUT-${String(cutoffs.length + 1).padStart(3, "0")}`,
        orderId: cutoffFormData.orderId,
        clientId: cutoffFormData.clientId,
        cutoffDate: cutoffFormData.cutoffDate,
        cutoffAmount: Number(cutoffFormData.cutoffAmount),
        totalPaid: 0,
        status: "por-cobrar",
        payments: []
      };
      setCutoffs([...cutoffs, newCutoff]);
      toast.success("Corte de 15 días registrado exitosamente");
    }
    
    setShowAddCutoffModal(false);
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedCutoff) return;

    const newPayment: Payment = {
      id: `PAY-${String(Math.random()).substring(2, 8)}`,
      cutoffId: selectedCutoff.id,
      amount: Number(paymentFormData.amount),
      paymentMethod: paymentFormData.paymentMethod,
      paymentDate: paymentFormData.paymentDate,
      notes: paymentFormData.notes
    };

    setCutoffs(cutoffs.map(c => {
      if (c.id === selectedCutoff.id) {
        const updatedPayments = [...c.payments, newPayment];
        const newTotalPaid = c.totalPaid + newPayment.amount;
        let newStatus: CutoffRecord["status"] = "abono";
        
        if (newTotalPaid >= c.cutoffAmount) {
          newStatus = "pago-completo";
        } else if (newTotalPaid > 0) {
          newStatus = "abono";
        } else {
          newStatus = "por-cobrar";
        }

        return {
          ...c,
          payments: updatedPayments,
          totalPaid: newTotalPaid,
          status: newStatus
        };
      }
      return c;
    }));

    toast.success("Pago registrado exitosamente");
    setShowAddPaymentModal(false);
    setPaymentFormData({
      amount: "",
      paymentMethod: "Transferencia",
      paymentDate: "",
      notes: ""
    });
  };

  const handleDeleteCutoff = (cutoffId: string) => {
    if (confirm("¿Estás seguro de eliminar este corte?")) {
      setCutoffs(cutoffs.filter(c => c.id !== cutoffId));
      toast.success("Corte eliminado exitosamente");
    }
  };

  const handleDeletePayment = (cutoffId: string, paymentId: string) => {
    if (confirm("¿Estás seguro de eliminar este pago?")) {
      setCutoffs(cutoffs.map(c => {
        if (c.id === cutoffId) {
          const payment = c.payments.find(p => p.id === paymentId);
          if (!payment) return c;

          const updatedPayments = c.payments.filter(p => p.id !== paymentId);
          const newTotalPaid = c.totalPaid - payment.amount;
          let newStatus: CutoffRecord["status"] = "por-cobrar";
          
          if (newTotalPaid >= c.cutoffAmount) {
            newStatus = "pago-completo";
          } else if (newTotalPaid > 0) {
            newStatus = "abono";
          }

          return {
            ...c,
            payments: updatedPayments,
            totalPaid: newTotalPaid,
            status: newStatus
          };
        }
        return c;
      }));
      toast.success("Pago eliminado exitosamente");
    }
  };

  const handleSubmitClient = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingClientId) {
      setClients(clients.map(c => 
        c.id === editingClientId ? { ...c, ...clientFormData } : c
      ));
      toast.success("Cliente actualizado exitosamente");
    } else {
      const newClient: ClientInfo = {
        id: `CLI-${String(clients.length + 1).padStart(3, "0")}`,
        ...clientFormData
      };
      setClients([...clients, newClient]);
      toast.success("Cliente agregado exitosamente");
    }
    
    setShowAddClientModal(false);
  };

  const handleDeleteClient = (clientId: string) => {
    if (confirm("¿Estás seguro de eliminar este cliente?")) {
      setClients(clients.filter(c => c.id !== clientId));
      toast.success("Cliente eliminado exitosamente");
    }
  };

  const getStatusBadge = (status: CutoffRecord["status"]) => {
    const statusConfig = {
      "abono": { color: "bg-blue-100 text-blue-700", label: "Con Abonos", icon: DollarSign },
      "pago-completo": { color: "bg-green-100 text-green-700", label: "Pagado Completo", icon: CheckCircle },
      "por-cobrar": { color: "bg-red-100 text-red-700", label: "Por Cobrar", icon: Clock }
    };
    const config = statusConfig[status];
    const IconComponent = config.icon;
    return (
      <Badge className={`${config.color} border-0 flex items-center gap-1 w-fit`}>
        <IconComponent className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  // Función para generar PDF de comprobante
  const generateReceiptPDF = (client: ClientInfo, cutoffId?: string) => {
    const clientCutoffs = cutoffs.filter(c => c.clientId === client.id);
    const cutoffsToShow = cutoffId 
      ? clientCutoffs.filter(c => c.id === cutoffId)
      : clientCutoffs;

    const totalDebt = cutoffsToShow.reduce((sum, c) => sum + c.cutoffAmount, 0);
    const totalPaid = cutoffsToShow.reduce((sum, c) => sum + c.totalPaid, 0);

    const pdfContent = `
=================================================
        COMPROBANTE DE PAGOS
=================================================

Cliente: ${client.name}
Empresa: ${client.company}
${client.documentType}: ${client.documentNumber}
Ubicación: ${client.location}

=================================================
RESUMEN DE CORTES
=================================================

${cutoffsToShow.map((cutoff, i) => `
--- CORTE ${i + 1} ---
ID: ${cutoff.id}
Orden: ${cutoff.orderId}
Fecha de Corte: ${cutoff.cutoffDate}
Monto del Corte: $${cutoff.cutoffAmount.toLocaleString()}
Total Pagado: $${cutoff.totalPaid.toLocaleString()}
Saldo: $${(cutoff.cutoffAmount - cutoff.totalPaid).toLocaleString()}
Estado: ${cutoff.status}

${cutoff.payments.length > 0 ? 'Pagos Realizados:' : 'Sin pagos registrados'}
${cutoff.payments.map((p, j) => `  ${j + 1}. ${p.paymentDate} - $${p.amount.toLocaleString()} (${p.paymentMethod})${p.notes ? ' - ' + p.notes : ''}`).join('\n')}
`).join('\n')}

=================================================
RESUMEN TOTAL
=================================================
Total de Cortes: $${totalDebt.toLocaleString()}
Total Pagado: $${totalPaid.toLocaleString()}
Saldo Pendiente: $${(totalDebt - totalPaid).toLocaleString()}

=================================================
Generado el ${new Date().toLocaleString()}
=================================================
    `;

    const blob = new Blob([pdfContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Comprobante_${client.id}_${cutoffId || 'completo'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Comprobante descargado exitosamente");
  };

  const tabsConfig = [
    { id: "all" as CutoffTab, label: "Todos", count: cutoffs.length },
    { id: "por-cobrar" as CutoffTab, label: "Por Cobrar", count: cutoffs.filter(c => c.status === "por-cobrar").length },
    { id: "abono" as CutoffTab, label: "Con Abonos", count: cutoffs.filter(c => c.status === "abono").length },
    { id: "pago-completo" as CutoffTab, label: "Pagados", count: cutoffs.filter(c => c.status === "pago-completo").length }
  ];

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Pagos / Clientes
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Gestión de cortes cada 15 días, pagos y abonos
          </p>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setMainTab("cutoffs")}
              className={`flex-1 px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] transition-colors border-b-2 ${
                mainTab === "cutoffs"
                  ? "text-gray-900 border-gray-900"
                  : "text-gray-500 border-transparent hover:text-gray-700"
              }`}
            >
              <Calendar className="w-5 h-5 inline-block mr-2" />
              Cortes de 15 Días
            </button>
            <button
              onClick={() => setMainTab("clients")}
              className={`flex-1 px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] transition-colors border-b-2 ${
                mainTab === "clients"
                  ? "text-gray-900 border-gray-900"
                  : "text-gray-500 border-transparent hover:text-gray-700"
              }`}
            >
              <Users className="w-5 h-5 inline-block mr-2" />
              Clientes
            </button>
          </div>
        </div>

        <div className="p-6">
          {mainTab === "cutoffs" ? (
            <>
              {/* Filters and Actions */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    placeholder="Buscar por ID, orden o cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={() => handleOpenAddCutoffModal()}
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Registrar Corte
                </Button>
              </div>

              {/* Cutoff Status Tabs */}
              <div className="flex gap-2 mb-6 overflow-x-auto">
                {tabsConfig.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-lg font-['Arimo',sans-serif] font-normal text-[14px] whitespace-nowrap transition-colors ${
                      activeTab === tab.id
                        ? "text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                    style={{
                      backgroundColor: activeTab === tab.id ? theme.primaryColor : undefined
                    }}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>

              {/* Cutoffs Grouped by Client */}
              <div className="space-y-4">
                {Object.values(groupedByClient).map(({ client, cutoffs: clientCutoffs, totalDebt, totalPaid }) => (
                  <div key={client.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-10 h-10 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: '#fff5f2' }}
                          >
                            <User className="w-5 h-5" style={{ color: theme.primaryColor }} />
                          </div>
                          <div>
                            <p className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900">
                              {client.name} - {client.company}
                            </p>
                            <p className="font-['Arimo',sans-serif] text-[12px] text-gray-600 mt-1">
                              Total Cortes: <span className="font-medium">${totalDebt.toLocaleString()}</span> | 
                              Pagado: <span className="font-medium text-green-600">${totalPaid.toLocaleString()}</span> | 
                              Debe: <span className="font-medium text-red-600">${(totalDebt - totalPaid).toLocaleString()}</span>
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-gray-200 text-gray-700 border-0">
                          {clientCutoffs.length} {clientCutoffs.length === 1 ? 'corte' : 'cortes'}
                        </Badge>
                      </div>

                      {/* Botón para descargar comprobante completo del cliente */}
                      <div className="mt-3">
                        <Button
                          variant="outline"
                          onClick={() => generateReceiptPDF(client)}
                          className="w-full"
                          size="sm"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Descargar Comprobante Completo del Cliente
                        </Button>
                      </div>
                    </div>

                    {/* Lista de cortes */}
                    <div className="p-4 bg-white space-y-3">
                      {clientCutoffs.map((cutoff) => (
                        <div key={cutoff.id} className="border border-gray-200 rounded-lg overflow-hidden">
                          <div
                            className="bg-gray-50 p-3 flex items-center justify-between cursor-pointer hover:bg-gray-100"
                            onClick={() => toggleCutoffExpand(cutoff.id)}
                          >
                            <div className="flex items-center gap-3">
                              {expandedCutoffs.includes(cutoff.id) ? (
                                <ChevronDown className="w-5 h-5 text-gray-500" />
                              ) : (
                                <ChevronRight className="w-5 h-5 text-gray-500" />
                              )}
                              <div>
                                <div className="flex items-center gap-3">
                                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                                    {cutoff.id} - Corte del {cutoff.cutoffDate}
                                  </p>
                                  {getStatusBadge(cutoff.status)}
                                </div>
                                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                                  Orden: {cutoff.orderId} | Monto: ${cutoff.cutoffAmount.toLocaleString()} | 
                                  Pagado: ${cutoff.totalPaid.toLocaleString()} | 
                                  Debe: ${(cutoff.cutoffAmount - cutoff.totalPaid).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCutoff(cutoff);
                                  setShowViewCutoffModal(true);
                                }}
                                className="p-1 hover:bg-gray-200 rounded"
                                title="Ver detalles"
                              >
                                <Eye className="w-4 h-4 text-gray-600" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenAddCutoffModal(cutoff);
                                }}
                                className="p-1 hover:bg-gray-200 rounded"
                                title="Editar corte"
                              >
                                <Edit className="w-4 h-4 text-blue-600" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteCutoff(cutoff.id);
                                }}
                                className="p-1 hover:bg-gray-200 rounded"
                                title="Eliminar corte"
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </div>

                          {expandedCutoffs.includes(cutoff.id) && (
                            <div className="p-3 bg-white border-t border-gray-200">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                                  Pagos Registrados ({cutoff.payments.length})
                                </h4>
                                <Button
                                  size="sm"
                                  onClick={() => handleOpenAddPaymentModal(cutoff)}
                                  style={{ backgroundColor: theme.primaryColor }}
                                  className="text-white hover:opacity-90"
                                >
                                  <Plus className="w-3 h-3 mr-1" />
                                  Registrar Pago
                                </Button>
                              </div>

                              {cutoff.payments.length > 0 ? (
                                <div className="space-y-2">
                                  {cutoff.payments.map((payment) => (
                                    <div
                                      key={payment.id}
                                      className="flex items-center justify-between p-2 bg-blue-50 rounded"
                                    >
                                      <div className="flex-1">
                                        <div className="flex items-center gap-3">
                                          <p className="font-['Arimo',sans-serif] text-[13px] text-gray-900">
                                            {payment.paymentDate}
                                          </p>
                                          <Badge className="bg-blue-100 text-blue-700 border-0 text-[11px]">
                                            {payment.paymentMethod}
                                          </Badge>
                                        </div>
                                        {payment.notes && (
                                          <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500 italic mt-1">
                                            {payment.notes}
                                          </p>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <p className="font-['Arimo',sans-serif] font-medium text-[14px] text-gray-900">
                                          ${payment.amount.toLocaleString()}
                                        </p>
                                        <button
                                          onClick={() => handleDeletePayment(cutoff.id, payment.id)}
                                          className="p-1 hover:bg-red-100 rounded"
                                          title="Eliminar pago"
                                        >
                                          <Trash2 className="w-3 h-3 text-red-600" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-center py-6 bg-gray-50 rounded">
                                  <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                                    No hay pagos registrados para este corte
                                  </p>
                                </div>
                              )}

                              {/* Botón para descargar comprobante de este corte */}
                              <div className="mt-3 pt-3 border-t border-gray-200">
                                <Button
                                  variant="outline"
                                  onClick={() => generateReceiptPDF(client, cutoff.id)}
                                  className="w-full"
                                  size="sm"
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Descargar Comprobante de Este Corte
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {Object.keys(groupedByClient).length === 0 && (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                      No se encontraron cortes
                    </p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Clients Tab */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    placeholder="Buscar por nombre, empresa, email o teléfono..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={() => handleOpenAddClientModal()}
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Cliente
                </Button>
              </div>

              {/* Clients List */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                          Cliente
                        </th>
                        <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                          Contacto
                        </th>
                        <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                          Ubicación
                        </th>
                        <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                          Tipo
                        </th>
                        <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredClients.map((client) => (
                        <tr key={client.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-10 h-10 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: '#fff5f2' }}
                              >
                                <User className="w-5 h-5" style={{ color: theme.primaryColor }} />
                              </div>
                              <div>
                                <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                                  {client.name}
                                </p>
                                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                                  {client.company}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                              {client.email}
                            </p>
                            <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                              {client.phone}
                            </p>
                          </td>
                          <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                            {client.location}
                          </td>
                          <td className="px-6 py-4">
                            <Badge className={client.personType === "juridica" ? "bg-blue-100 text-blue-700 border-0" : "bg-green-100 text-green-700 border-0"}>
                              {client.personType === "juridica" ? "Jurídica" : "Natural"}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setSelectedClient(client);
                                  setShowViewClientModal(true);
                                }}
                                className="p-1 hover:bg-gray-100 rounded"
                                title="Ver detalles"
                              >
                                <Eye className="w-4 h-4 text-gray-600" />
                              </button>
                              <button
                                onClick={() => handleOpenAddClientModal(client)}
                                className="p-1 hover:bg-gray-100 rounded"
                                title="Editar"
                              >
                                <Edit className="w-4 h-4 text-blue-600" />
                              </button>
                              <button
                                onClick={() => handleDeleteClient(client.id)}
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

                {filteredClients.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                      No se encontraron clientes
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* MODAL: Agregar/Editar Corte */}
      {showAddCutoffModal && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-orange-50 to-white rounded-t-[20px]">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {editingCutoffId ? "Editar Corte" : "Registrar Nuevo Corte de 15 Días"}
              </h2>
              <button
                onClick={() => setShowAddCutoffModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmitCutoff} className="p-6 space-y-4">
              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  ID de Orden *
                </label>
                <Input
                  value={cutoffFormData.orderId}
                  onChange={(e) => setCutoffFormData({ ...cutoffFormData, orderId: e.target.value })}
                  placeholder="ORD-001"
                  required
                />
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Cliente *
                </label>
                <select
                  value={cutoffFormData.clientId}
                  onChange={(e) => setCutoffFormData({ ...cutoffFormData, clientId: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                  required
                >
                  <option value="">Seleccione un cliente</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name} - {client.company}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Fecha de Corte (cada 15 días) *
                </label>
                <Input
                  type="text"
                  value={cutoffFormData.cutoffDate}
                  onChange={(e) => setCutoffFormData({ ...cutoffFormData, cutoffDate: e.target.value })}
                  placeholder="DD/MM/YYYY"
                  required
                />
                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                  Ejemplo: 01/12/2025 o 15/12/2025
                </p>
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Monto del Corte *
                </label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={cutoffFormData.cutoffAmount}
                  onChange={(e) => setCutoffFormData({ ...cutoffFormData, cutoffAmount: e.target.value })}
                  placeholder="0.00"
                  required
                />
                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                  Monto total que el cliente debe por este período de 15 días
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddCutoffModal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90"
                >
                  {editingCutoffId ? "Actualizar" : "Registrar"} Corte
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Registrar Pago */}
      {showAddPaymentModal && selectedCutoff && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-green-50 to-white rounded-t-[20px]">
              <div>
                <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                  Registrar Pago
                </h2>
                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                  Corte: {selectedCutoff.id} | Debe: ${(selectedCutoff.cutoffAmount - selectedCutoff.totalPaid).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setShowAddPaymentModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmitPayment} className="p-6 space-y-4">
              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Monto del Pago *
                </label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={paymentFormData.amount}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, amount: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Método de Pago *
                </label>
                <select
                  value={paymentFormData.paymentMethod}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, paymentMethod: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                  required
                >
                  <option value="Transferencia">Transferencia</option>
                  <option value="Efectivo">Efectivo</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Tarjeta">Tarjeta</option>
                </select>
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Fecha del Pago *
                </label>
                <Input
                  type="text"
                  value={paymentFormData.paymentDate}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, paymentDate: e.target.value })}
                  placeholder="DD/MM/YYYY"
                  required
                />
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Notas
                </label>
                <textarea
                  value={paymentFormData.notes}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, notes: e.target.value })}
                  className="w-full h-20 px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px] resize-none"
                  placeholder="Notas adicionales..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddPaymentModal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90"
                >
                  Registrar Pago
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Ver Corte Completo */}
      {showViewCutoffModal && selectedCutoff && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[750px] w-full shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-orange-50 to-white rounded-t-[20px] sticky top-0 z-10 bg-white/95 backdrop-blur-md">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Corte - {selectedCutoff.id}
              </h2>
              <button
                onClick={() => setShowViewCutoffModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {(() => {
                const client = clients.find(c => c.id === selectedCutoff.clientId);
                return client ? (
                  <>
                    {/* Client Info */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3">
                        Información del Cliente
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Nombre</p>
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{client.name}</p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Empresa</p>
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{client.company}</p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Email</p>
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{client.email}</p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Teléfono</p>
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{client.phone}</p>
                        </div>
                      </div>
                    </div>

                    {/* Cutoff Info */}
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3">
                        Información del Corte
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID del Corte</p>
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedCutoff.id}</p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID de la Orden</p>
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedCutoff.orderId}</p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Fecha del Corte</p>
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedCutoff.cutoffDate}</p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Estado</p>
                          <div className="mt-1">{getStatusBadge(selectedCutoff.status)}</div>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Monto del Corte</p>
                          <p className="font-['Arimo',sans-serif] font-medium text-[18px] text-gray-900">
                            ${selectedCutoff.cutoffAmount.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Total Pagado</p>
                          <p className="font-['Arimo',sans-serif] font-medium text-[18px] text-green-600">
                            ${selectedCutoff.totalPaid.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Payments List */}
                    <div className="bg-green-50 rounded-lg p-4">
                      <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3">
                        Pagos Registrados ({selectedCutoff.payments.length})
                      </h3>
                      {selectedCutoff.payments.length > 0 ? (
                        <div className="space-y-2">
                          {selectedCutoff.payments.map((payment, index) => (
                            <div key={payment.id} className="bg-white p-3 rounded border border-gray-200">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-['Arimo',sans-serif] text-[13px] text-gray-900">
                                    Pago {index + 1} - {payment.paymentDate}
                                  </p>
                                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">
                                    Método: {payment.paymentMethod}
                                  </p>
                                  {payment.notes && (
                                    <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500 italic mt-1">
                                      {payment.notes}
                                    </p>
                                  )}
                                </div>
                                <p className="font-['Arimo',sans-serif] font-medium text-[16px] text-gray-900">
                                  ${payment.amount.toLocaleString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 text-center py-4">
                          No hay pagos registrados
                        </p>
                      )}
                    </div>

                    {/* Financial Summary */}
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4">
                      <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3">
                        Resumen Financiero
                      </h3>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-['Arimo',sans-serif] text-[14px] text-gray-600">Monto del Corte:</span>
                          <span className="font-['Arimo',sans-serif] font-medium text-[16px] text-gray-900">
                            ${selectedCutoff.cutoffAmount.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-['Arimo',sans-serif] text-[14px] text-gray-600">Total Pagado:</span>
                          <span className="font-['Arimo',sans-serif] font-medium text-[16px] text-green-600">
                            ${selectedCutoff.totalPaid.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                          <span className="font-['Arimo',sans-serif] font-medium text-[14px] text-gray-700">Saldo Pendiente:</span>
                          <span className="font-['Arimo',sans-serif] font-medium text-[18px] text-red-600">
                            ${(selectedCutoff.cutoffAmount - selectedCutoff.totalPaid).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : null;
              })()}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowViewCutoffModal(false)}
              >
                Cerrar
              </Button>
              <Button
                onClick={() => {
                  setShowViewCutoffModal(false);
                  handleOpenAddCutoffModal(selectedCutoff);
                }}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar Corte
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Agregar/Editar Cliente */}
      {showAddClientModal && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[700px] w-full shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white rounded-t-[20px] sticky top-0 z-10 bg-white/95 backdrop-blur-md">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {editingClientId ? "Editar Cliente" : "Agregar Nuevo Cliente"}
              </h2>
              <button
                onClick={() => setShowAddClientModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmitClient} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Nombre Completo *
                  </label>
                  <Input
                    value={clientFormData.name}
                    onChange={(e) => setClientFormData({ ...clientFormData, name: e.target.value })}
                    placeholder="Ej: Carlos López"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Empresa *
                  </label>
                  <Input
                    value={clientFormData.company}
                    onChange={(e) => setClientFormData({ ...clientFormData, company: e.target.value })}
                    placeholder="Ej: Constructora López S.A."
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Email *
                  </label>
                  <Input
                    type="email"
                    value={clientFormData.email}
                    onChange={(e) => setClientFormData({ ...clientFormData, email: e.target.value })}
                    placeholder="ejemplo@email.com"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Teléfono *
                  </label>
                  <Input
                    value={clientFormData.phone}
                    onChange={(e) => setClientFormData({ ...clientFormData, phone: e.target.value })}
                    placeholder="+505 8888-1111"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Tipo de Persona *
                  </label>
                  <select
                    value={clientFormData.personType}
                    onChange={(e) => setClientFormData({ ...clientFormData, personType: e.target.value as ClientInfo["personType"] })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    required
                  >
                    <option value="juridica">Persona Jurídica</option>
                    <option value="natural">Persona Natural</option>
                  </select>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Tipo de Documento *
                  </label>
                  <select
                    value={clientFormData.documentType}
                    onChange={(e) => setClientFormData({ ...clientFormData, documentType: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    required
                  >
                    <option value="RUC">RUC</option>
                    <option value="Cédula">Cédula</option>
                    <option value="Pasaporte">Pasaporte</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Número de Documento *
                  </label>
                  <Input
                    value={clientFormData.documentNumber}
                    onChange={(e) => setClientFormData({ ...clientFormData, documentNumber: e.target.value })}
                    placeholder="Ej: J0310000123456"
                    required
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Ubicación *
                  </label>
                  <Input
                    value={clientFormData.location}
                    onChange={(e) => setClientFormData({ ...clientFormData, location: e.target.value })}
                    placeholder="Ej: Managua, Barrio Los Robles"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddClientModal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90"
                >
                  {editingClientId ? "Actualizar" : "Agregar"} Cliente
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Ver Cliente */}
      {showViewClientModal && selectedClient && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[650px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white rounded-t-[20px]">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Cliente
              </h2>
              <button
                onClick={() => setShowViewClientModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: '#fff5f2' }}
                >
                  <User className="w-8 h-8" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h3 className="font-['Arimo',sans-serif] font-normal text-[18px] text-gray-900">
                    {selectedClient.name}
                  </h3>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                    {selectedClient.company}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Email</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.email}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Teléfono</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.phone}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Tipo de Persona</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                    {selectedClient.personType === "juridica" ? "Persona Jurídica" : "Persona Natural"}
                  </p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">{selectedClient.documentType}</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.documentNumber}</p>
                </div>
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Ubicación</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.location}</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowViewClientModal(false)}
              >
                Cerrar
              </Button>
              <Button
                onClick={() => {
                  setShowViewClientModal(false);
                  handleOpenAddClientModal(selectedClient);
                }}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar Cliente
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
