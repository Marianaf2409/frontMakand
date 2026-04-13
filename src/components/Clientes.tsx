import { useState } from "react";
import { Search, Plus, Edit, Eye, Trash2, X, User } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Client {
  id: string;
  nombre: string;
  documento: string;
  estado: "activo" | "inactivo";
  tipoOrganizacion: string;
  email: string;
  celular: string;
  direccionCompleta: string;
}

const mockClients: Client[] = [
  {
    id: "CLI-001",
    nombre: "Carlos López",
    documento: "J0310000123456",
    estado: "activo",
    tipoOrganizacion: "Empresa",
    email: "carlos@constructoralopez.com",
    celular: "+505 8888-1111",
    direccionCompleta: "Managua, Barrio Los Robles, Calle Principal #123"
  },
  {
    id: "CLI-002",
    nombre: "María García",
    documento: "J0310000654321",
    estado: "activo",
    tipoOrganizacion: "Empresa",
    email: "maria@infrasps.com",
    celular: "+505 8888-2222",
    direccionCompleta: "León, Centro Comercial, Local 45"
  },
  {
    id: "CLI-003",
    nombre: "Roberto Martínez",
    documento: "001-123456-0001X",
    estado: "inactivo",
    tipoOrganizacion: "Persona Natural",
    email: "roberto@providencia.com",
    celular: "+505 8888-3333",
    direccionCompleta: "Granada, Calle Central, Casa #67"
  },
];

export function Clientes() {
  const theme = useTheme();
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<{client: Client, newStatus: "activo" | "inactivo"} | null>(null);

  const [formData, setFormData] = useState({
    id: "",
    nombre: "",
    documento: "",
    estado: "activo" as "activo" | "inactivo",
    tipoOrganizacion: "Empresa",
    email: "",
    celular: "",
    direccionCompleta: "",
  });

  const filteredClients = clients.filter(client =>
    client.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.documento.includes(searchTerm) ||
    client.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", client?: Client) => {
    setViewMode(mode);
    if (client && mode === "edit") {
      setSelectedClient(client);
      setFormData({
        id: client.id,
        nombre: client.nombre,
        documento: client.documento,
        estado: client.estado,
        tipoOrganizacion: client.tipoOrganizacion,
        email: client.email,
        celular: client.celular,
        direccionCompleta: client.direccionCompleta,
      });
    } else {
      setFormData({
        id: `CLI-${String(clients.length + 1).padStart(3, '0')}`,
        nombre: "",
        documento: "",
        estado: "activo",
        tipoOrganizacion: "Empresa",
        email: "",
        celular: "",
        direccionCompleta: "",
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedClient(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nombre || !formData.documento || !formData.email || !formData.celular) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    const clientData: Client = {
      id: formData.id,
      nombre: formData.nombre,
      documento: formData.documento,
      estado: formData.estado,
      tipoOrganizacion: formData.tipoOrganizacion,
      email: formData.email,
      celular: formData.celular,
      direccionCompleta: formData.direccionCompleta,
    };

    if (viewMode === "create") {
      setClients([...clients, clientData]);
      toast.success("Cliente registrado exitosamente");
    } else if (viewMode === "edit" && selectedClient) {
      setClients(clients.map(c => 
        c.id === selectedClient.id ? clientData : c
      ));
      toast.success("Cliente actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleViewDetails = (client: Client) => {
    setSelectedClient(client);
    setShowDetailsModal(true);
  };

  const handleStatusToggle = (client: Client) => {
    const newStatus = client.estado === "activo" ? "inactivo" : "activo";
    setPendingStatusChange({ client, newStatus });
    setShowStatusModal(true);
  };

  const confirmStatusChange = () => {
    if (pendingStatusChange) {
      setClients(clients.map(c =>
        c.id === pendingStatusChange.client.id
          ? { ...c, estado: pendingStatusChange.newStatus }
          : c
      ));
      toast.success(`Estado cambiado a ${pendingStatusChange.newStatus}`);
    }
    setShowStatusModal(false);
    setPendingStatusChange(null);
  };

  const handleDeleteClick = (client: Client) => {
    setSelectedClient(client);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedClient) {
      setClients(clients.filter(c => c.id !== selectedClient.id));
      toast.success("Cliente eliminado exitosamente");
    }
    setShowDeleteModal(false);
    setSelectedClient(null);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Clientes
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Gestión de clientes y contactos
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Cliente
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID, nombre o documento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Nombre</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Documento</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {client.id}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fff5f2' }}
                      >
                        <User className="w-4 h-4" style={{ color: theme.primaryColor }} />
                      </div>
                      <span className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {client.nombre}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {client.documento}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={client.estado === "activo"}
                        onCheckedChange={() => handleStatusToggle(client)}
                      />
                      <span className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700">
                        {client.estado === "activo" ? "Activo" : "Inactivo"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetails(client)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal("edit", client)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(client)}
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
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron clientes
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {viewMode === "create" ? "Nuevo Cliente" : "Editar Cliente"}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Nombre *
                  </label>
                  <Input
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej: Carlos López"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Documento *
                  </label>
                  <Input
                    value={formData.documento}
                    onChange={(e) => setFormData({ ...formData, documento: e.target.value })}
                    placeholder="Ej: J0310000123456"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Tipo de Organización *
                  </label>
                  <select
                    value={formData.tipoOrganizacion}
                    onChange={(e) => setFormData({ ...formData, tipoOrganizacion: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    required
                  >
                    <option value="Empresa">Empresa</option>
                    <option value="Persona Natural">Persona Natural</option>
                    <option value="Gobierno">Gobierno</option>
                    <option value="ONG">ONG</option>
                  </select>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Email *
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Ej: cliente@empresa.com"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Celular *
                  </label>
                  <Input
                    type="tel"
                    value={formData.celular}
                    onChange={(e) => setFormData({ ...formData, celular: e.target.value })}
                    placeholder="Ej: +505 8888-1111"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Dirección Completa *
                  </label>
                  <Input
                    value={formData.direccionCompleta}
                    onChange={(e) => setFormData({ ...formData, direccionCompleta: e.target.value })}
                    placeholder="Ej: Managua, Barrio Los Robles, Calle Principal #123"
                    className="border-gray-200"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6">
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
                  {viewMode === "create" ? "Registrar" : "Actualizar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedClient && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Cliente - {selectedClient.id}
              </h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Nombre</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.nombre}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Documento</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.documento}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Tipo de Organización</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.tipoOrganizacion}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Email</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.email}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Celular</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.celular}</p>
                </div>
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Dirección Completa</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.direccionCompleta}</p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white/95">
              <Button variant="outline" onClick={() => setShowDetailsModal(false)}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Status Change Confirmation Modal */}
      {showStatusModal && pendingStatusChange && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar cambio de estado
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Deseas cambiar el estado del cliente <strong>{pendingStatusChange.client.nombre}</strong> a <strong>{pendingStatusChange.newStatus}</strong>?
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowStatusModal(false);
                    setPendingStatusChange(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={confirmStatusChange}
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90"
                >
                  Confirmar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedClient && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar eliminación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas eliminar el cliente <strong>{selectedClient.nombre}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedClient(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={confirmDelete}
                  className="bg-red-600 text-white hover:bg-red-700"
                >
                  Eliminar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
