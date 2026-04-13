import { useState } from "react";
import { Search, Plus, Edit, Eye, X, DollarSign, Building2, User as UserIcon, MapPin, AlertCircle, Calendar, IdCard } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Payment {
  id: string;
  orderId: string;
  amount: number;
  date: string;
  status: "paid" | "pending" | "overdue";
}

interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  personType: "natural" | "juridica";
  location: string;
  observations: string;
  status: "active" | "inactive";
  payments: Payment[];
}

const initialClients: Client[] = [
  {
    id: "CLI-001",
    name: "Carlos López",
    company: "Constructora López S.A.",
    email: "carlos@constructoralopez.com",
    phone: "+505 8888-1111",
    personType: "juridica",
    location: "Managua, Barrio Los Robles",
    observations: "",
    status: "active",
    payments: [
      { id: "PAY-001", orderId: "ORD-001", amount: 16800, date: "01/11/2025", status: "paid" },
      { id: "PAY-003", orderId: "ORD-003", amount: 4250, date: "05/11/2025", status: "paid" },
    ],
  },
  {
    id: "CLI-002",
    name: "María García",
    company: "Infraestructura SPS",
    email: "maria@infrasps.com",
    phone: "+505 8888-2222",
    personType: "juridica",
    location: "León, Centro Comercial",
    observations: "",
    status: "active",
    payments: [
      { id: "PAY-002", orderId: "ORD-002", amount: 42500, date: "03/11/2025", status: "pending" },
    ],
  },
  {
    id: "CLI-003",
    name: "Roberto Martínez",
    company: "Obra Providencia 100",
    email: "roberto@providencia.com",
    phone: "+505 8888-3333",
    personType: "natural",
    location: "Granada, Calle Central",
    observations: "Cliente con saldo pendiente. Verificar pagos antes de nuevos alquileres.",
    status: "inactive",
    payments: [
      { id: "PAY-004", orderId: "ORD-004", amount: 4500, date: "20/10/2025", status: "overdue" },
    ],
  },
];

export function Clients() {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState("");
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [showClientModal, setShowClientModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [clientFormData, setClientFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    personType: "juridica" as "natural" | "juridica",
    location: "",
    observations: "",
    status: "active" as "active" | "inactive",
  });

  const [paymentFormData, setPaymentFormData] = useState({
    orderId: "",
    amount: "" as number | string,
    date: "",
    status: "pending" as "paid" | "pending" | "overdue",
  });

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenClientModal = (client?: Client) => {
    if (client) {
      setEditingId(client.id);
      setClientFormData({
        name: client.name,
        company: client.company,
        email: client.email,
        phone: client.phone,
        personType: client.personType,
        location: client.location,
        observations: client.observations,
        status: client.status,
      });
    } else {
      setEditingId(null);
      setClientFormData({
        name: "",
        company: "",
        email: "",
        phone: "",
        personType: "juridica",
        location: "",
        observations: "",
        status: "active",
      });
    }
    setShowClientModal(true);
  };

  const handleOpenPaymentModal = (client: Client) => {
    setSelectedClient(client);
    setPaymentFormData({
      orderId: "",
      amount: "",
      date: new Date().toLocaleDateString('es-ES'),
      status: "pending",
    });
    setShowPaymentModal(true);
  };

  const handleSubmitClient = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      setClients(
        clients.map((c) =>
          c.id === editingId ? { ...c, ...clientFormData } : c
        )
      );
      toast.success("Cliente actualizado exitosamente");
    } else {
      const newClient: Client = {
        id: `CLI-${String(clients.length + 1).padStart(3, "0")}`,
        ...clientFormData,
        payments: [],
      };
      setClients([...clients, newClient]);
      toast.success("Cliente agregado exitosamente");
    }
    
    setShowClientModal(false);
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedClient) return;

    const newPayment: Payment = {
      id: `PAY-${String(Math.random()).substring(2, 5)}`,
      orderId: paymentFormData.orderId,
      amount: typeof paymentFormData.amount === 'string' ? parseFloat(paymentFormData.amount) : paymentFormData.amount,
      date: paymentFormData.date,
      status: paymentFormData.status,
    };

    setClients(
      clients.map((c) =>
        c.id === selectedClient.id
          ? { ...c, payments: [...c.payments, newPayment] }
          : c
      )
    );

    toast.success("Pago agregado exitosamente");
    setShowPaymentModal(false);
    setSelectedClient(null);
  };

  const handleViewClient = (client: Client) => {
    setSelectedClient(client);
    setShowViewModal(true);
  };

  const getStatusBadge = (status: "paid" | "pending" | "overdue") => {
    const variants = {
      paid: { label: "Pagado", className: "bg-green-100 text-green-700" },
      pending: { label: "Pendiente", className: "bg-yellow-100 text-yellow-700" },
      overdue: { label: "Vencido", className: "bg-red-100 text-red-700" },
    };
    const variant = variants[status];
    return (
      <Badge className={`${variant.className} rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
        {variant.label}
      </Badge>
    );
  };

  const getClientStatusBadge = (status: "active" | "inactive") => {
    return (
      <Badge className={`${status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"} rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
        {status === "active" ? "Activo" : "Inactivo"}
      </Badge>
    );
  };

  return (
    <div className="w-full">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="font-['Arimo',sans-serif] font-normal leading-[36px] text-[20px] md:text-[24px] text-gray-800 mb-2">
          Gestión de Clientes
        </h1>
        <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[14px] md:text-[16px] text-gray-500">
          Administra clientes y sus pagos
        </p>
      </div>

      {/* Barra de búsqueda y agregar */}
      <div className="bg-white rounded-[14px] border border-gray-200 p-4 md:p-6 mb-4 md:mb-6">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex-1 max-w-full md:max-w-md relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Buscar clientes por nombre, empresa o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 font-['Arimo',sans-serif]"
            />
          </div>
          <Button
            className="font-['Arimo',sans-serif] text-white"
            style={{ backgroundColor: theme.primaryColor }}
            onClick={() => handleOpenClientModal()}
          >
            <Plus className="w-4 h-4 mr-2" />
            Agregar Cliente
          </Button>
        </div>
      </div>

      {/* Tabla de clientes */}
      <div className="bg-white rounded-[14px] border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">ID</p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Nombre</p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Empresa</p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Tipo</p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Email</p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Teléfono</p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Estado</p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Pagos</p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Acciones</p>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr key={client.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">{client.id}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">{client.name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{client.company}</p>
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={`${client.personType === "juridica" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"} rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
                      {client.personType === "juridica" ? "Jurídica" : "Natural"}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{client.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{client.phone}</p>
                  </td>
                  <td className="px-6 py-4">
                    {getClientStatusBadge(client.status)}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-md text-xs bg-gray-100 text-gray-700">
                      {client.payments.length} pago{client.payments.length !== 1 ? "s" : ""}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewClient(client)}
                        className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleOpenClientModal(client)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Editar cliente"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                      <Button
                        onClick={() => handleOpenPaymentModal(client)}
                        size="sm"
                        className="font-['Arimo',sans-serif] text-white ml-2"
                        style={{ backgroundColor: theme.primaryColor }}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Pago
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: Agregar/Editar Cliente - FORMULARIO BONITO */}
      {showClientModal && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[800px] w-full shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white rounded-t-[20px] sticky top-0 z-10">
              <h2 className="font-['Arimo',sans-serif] text-[20px] text-gray-800">
                {editingId ? "✏️ Editar Cliente" : "➕ Nuevo Cliente"}
              </h2>
              <button onClick={() => setShowClientModal(false)} className="p-2 hover:bg-white rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <form onSubmit={handleSubmitClient} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Fila 1 */}
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5 flex items-center gap-2">
                    <UserIcon className="w-4 h-4" />
                    Nombre Completo *
                  </label>
                  <Input required value={clientFormData.name} onChange={(e) => setClientFormData({ ...clientFormData, name: e.target.value })} placeholder="Juan Pérez" className="font-['Arimo',sans-serif] h-10" />
                </div>
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5 flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    Empresa *
                  </label>
                  <Input required value={clientFormData.company} onChange={(e) => setClientFormData({ ...clientFormData, company: e.target.value })} placeholder="Constructora ABC S.A." className="font-['Arimo',sans-serif] h-10" />
                </div>

                {/* Fila 2 */}
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Email *</label>
                  <Input type="email" required value={clientFormData.email} onChange={(e) => setClientFormData({ ...clientFormData, email: e.target.value })} placeholder="juan@empresa.com" className="font-['Arimo',sans-serif] h-10" />
                </div>
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Teléfono *</label>
                  <Input required value={clientFormData.phone} onChange={(e) => setClientFormData({ ...clientFormData, phone: e.target.value })} placeholder="+505 8888-8888" className="font-['Arimo',sans-serif] h-10" />
                </div>

                {/* Fila 3 */}
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Tipo de Persona *</label>
                  <select required value={clientFormData.personType} onChange={(e) => setClientFormData({ ...clientFormData, personType: e.target.value as "natural" | "juridica" })} className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]">
                    <option value="juridica">Persona Jurídica</option>
                    <option value="natural">Persona Natural</option>
                  </select>
                </div>
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Ubicación *
                  </label>
                  <Input required value={clientFormData.location} onChange={(e) => setClientFormData({ ...clientFormData, location: e.target.value })} placeholder="Managua, Barrio Los Robles" className="font-['Arimo',sans-serif] h-10" />
                </div>

                {/* Fila 4 - Estado */}
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Estado *</label>
                  <select required value={clientFormData.status} onChange={(e) => setClientFormData({ ...clientFormData, status: e.target.value as "active" | "inactive" })} className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]">
                    <option value="active">Activo</option>
                    <option value="inactive">Inactivo</option>
                  </select>
                </div>

                {/* Observaciones */}
                <div className="col-span-2">
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Observaciones
                  </label>
                  <textarea
                    value={clientFormData.observations}
                    onChange={(e) => setClientFormData({ ...clientFormData, observations: e.target.value })}
                    placeholder="Notas importantes sobre el cliente..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px] min-h-[80px]"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button type="submit" className="flex-1 h-11 font-['Arimo',sans-serif] text-white" style={{ backgroundColor: theme.primaryColor }}>
                  {editingId ? "Actualizar" : "Agregar"} Cliente
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowClientModal(false)} className="flex-1 h-11 font-['Arimo',sans-serif]">
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Agregar Pago */}
      {showPaymentModal && selectedClient && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-green-50 to-white rounded-t-[20px]">
              <h2 className="font-['Arimo',sans-serif] text-[20px] text-gray-800">💰 Agregar Pago</h2>
              <button onClick={() => setShowPaymentModal(false)} className="p-2 hover:bg-white rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <form onSubmit={handleSubmitPayment} className="p-6 space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-['Arimo',sans-serif] text-[15px] text-blue-900 mb-2">📌 Cliente</h3>
                <p className="font-['Arimo',sans-serif] text-[14px] text-blue-900">{selectedClient.name}</p>
                <p className="font-['Arimo',sans-serif] text-[13px] text-blue-700">{selectedClient.company}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">ID Pedido *</label>
                  <Input required value={paymentFormData.orderId} onChange={(e) => setPaymentFormData({ ...paymentFormData, orderId: e.target.value })} placeholder="ORD-001" className="font-['Arimo',sans-serif] h-10" />
                </div>
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Monto (C$) *</label>
                  <Input type="number" required value={paymentFormData.amount} onChange={(e) => setPaymentFormData({ ...paymentFormData, amount: e.target.value })} placeholder="15000" min="0" className="font-['Arimo',sans-serif] h-10" />
                </div>
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Fecha *</label>
                  <Input required value={paymentFormData.date} onChange={(e) => setPaymentFormData({ ...paymentFormData, date: e.target.value })} placeholder="DD/MM/AAAA" className="font-['Arimo',sans-serif] h-10" />
                </div>
                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Estado *</label>
                  <select required value={paymentFormData.status} onChange={(e) => setPaymentFormData({ ...paymentFormData, status: e.target.value as "paid" | "pending" | "overdue" })} className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]">
                    <option value="pending">Pendiente</option>
                    <option value="paid">Pagado</option>
                    <option value="overdue">Vencido</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <Button type="submit" className="flex-1 h-11 font-['Arimo',sans-serif] text-white" style={{ backgroundColor: theme.primaryColor }}>
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Pago
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowPaymentModal(false)} className="flex-1 h-11 font-['Arimo',sans-serif]">
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Ver Cliente - INFORMACIÓN COMPLETA */}
      {showViewModal && selectedClient && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[900px] w-full shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white rounded-t-[20px] sticky top-0 z-10">
              <div>
                <h2 className="font-['Arimo',sans-serif] text-[20px] text-gray-800">👤 Perfil Completo del Cliente</h2>
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500 mt-1">{selectedClient.id}</p>
              </div>
              <button onClick={() => setShowViewModal(false)} className="p-2 hover:bg-white rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Información del Cliente */}
              <div className="bg-blue-50 rounded-lg p-5 border border-blue-200">
                <h3 className="font-['Arimo',sans-serif] text-[16px] text-blue-900 mb-4 flex items-center gap-2">
                  <IdCard className="w-5 h-5" />
                  Información del Cliente
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Nombre Completo</p>
                    <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedClient.name}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Empresa</p>
                    <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedClient.company}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Email</p>
                    <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedClient.email}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Teléfono</p>
                    <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedClient.phone}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Tipo de Persona</p>
                    <Badge className={`${selectedClient.personType === "juridica" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"} rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
                      {selectedClient.personType === "juridica" ? "Persona Jurídica" : "Persona Natural"}
                    </Badge>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Estado</p>
                    {getClientStatusBadge(selectedClient.status)}
                  </div>
                  <div className="col-span-2">
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Ubicación
                    </p>
                    <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedClient.location}</p>
                  </div>
                </div>
              </div>

              {/* Observaciones */}
              {selectedClient.observations && (
                <div className="bg-yellow-50 rounded-lg p-5 border border-yellow-200">
                  <h3 className="font-['Arimo',sans-serif] text-[16px] text-yellow-900 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Observaciones Importantes
                  </h3>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-800 leading-relaxed">{selectedClient.observations}</p>
                </div>
              )}

              {/* Pagos */}
              <div className="bg-green-50 rounded-lg p-5 border border-green-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Arimo',sans-serif] text-[16px] text-green-900 flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Historial de Pagos
                  </h3>
                  <span className="bg-green-200 text-green-900 px-3 py-1 rounded-full text-[13px]">
                    {selectedClient.payments.length} pago{selectedClient.payments.length !== 1 ? "s" : ""}
                  </span>
                </div>
                {selectedClient.payments.length > 0 ? (
                  <div className="space-y-3">
                    {selectedClient.payments.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-green-100">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <p className="font-['Arimo',sans-serif] text-[15px] text-gray-900">{payment.orderId}</p>
                            {getStatusBadge(payment.status)}
                          </div>
                          <p className="font-['Arimo',sans-serif] text-[13px] text-gray-500 flex items-center gap-2">
                            <Calendar className="w-3 h-3" />
                            {payment.date}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-['Arimo',sans-serif] text-[20px] text-gray-900">C$ {payment.amount.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                    {/* Totales */}
                    <div className="pt-3 border-t-2 border-green-200">
                      <div className="flex items-center justify-between">
                        <p className="font-['Arimo',sans-serif] text-[15px] text-green-900">Total de Pagos:</p>
                        <p className="font-['Arimo',sans-serif] text-[22px] text-green-900">
                          C$ {selectedClient.payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <DollarSign className="w-12 h-12 text-green-300 mx-auto mb-2" />
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">No hay pagos registrados</p>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <Button onClick={() => setShowViewModal(false)} className="flex-1 h-11 font-['Arimo',sans-serif]" variant="outline">
                  Cerrar
                </Button>
                <Button onClick={() => { setShowViewModal(false); handleOpenClientModal(selectedClient); }} className="flex-1 h-11 font-['Arimo',sans-serif] text-white" style={{ backgroundColor: theme.primaryColor }}>
                  <Edit className="w-4 h-4 mr-2" />
                  Editar Cliente
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
