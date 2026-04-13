import { useState } from "react";
import { Search, Plus, Eye, Edit, X, User } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Client {
  id: string;
  tipoOrganizacion: string;
  nombres: string;
  apellidos: string;
  documento: string;
  email: string;
  celular: string;
  direccion: string;
  estado: boolean;
}

const mockClients: Client[] = [
  {
    id: "CLI-001",
    tipoOrganizacion: "Persona Natural",
    nombres: "Carlos Alberto",
    apellidos: "López García",
    documento: "001-123456-0001X",
    email: "carlos.lopez@example.com",
    celular: "+505 8888-1111",
    direccion: "Managua, Barrio Los Robles, Casa #45",
    estado: true
  },
  {
    id: "CLI-002",
    tipoOrganizacion: "Empresa",
    nombres: "María Teresa",
    apellidos: "García Sánchez",
    documento: "J0310000123456",
    email: "maria.garcia@example.com",
    celular: "+505 8888-2222",
    direccion: "León, Calle Central, Edificio Plaza",
    estado: true
  },
  {
    id: "CLI-003",
    tipoOrganizacion: "Persona Natural",
    nombres: "Roberto José",
    apellidos: "Martínez Pérez",
    documento: "001-654321-0002Y",
    email: "roberto.martinez@example.com",
    celular: "+505 8888-3333",
    direccion: "Granada, Zona Colonial",
    estado: false
  },
  {
    id: "CLI-004",
    tipoOrganizacion: "Empresa",
    nombres: "Ana Lucía",
    apellidos: "Sánchez Rojas",
    documento: "J0310000789012",
    email: "ana.sanchez@example.com",
    celular: "+505 8888-4444",
    direccion: "Masaya, Zona Industrial Norte",
    estado: true
  }
];

const tiposOrganizacion = ["Persona Natural", "Empresa", "Fundación", "ONG"];

export function ClientesSimple() {
  const theme = useTheme();
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [estadoToChange, setEstadoToChange] = useState<{ client: Client; newEstado: boolean } | null>(null);
  
  const [formData, setFormData] = useState({
    id: "",
    tipoOrganizacion: "Persona Natural",
    nombres: "",
    apellidos: "",
    documento: "",
    email: "",
    celular: "",
    direccion: "",
    estado: true
  });

  const handleOpenModal = (mode: "create" | "edit", client?: Client) => {
    setViewMode(mode);
    if (client && mode === "edit") {
      setSelectedClient(client);
      setFormData(client);
    } else {
      setFormData({
        id: `CLI-${String(clients.length + 1).padStart(3, '0')}`,
        tipoOrganizacion: "Persona Natural",
        nombres: "",
        apellidos: "",
        documento: "",
        email: "",
        celular: "",
        direccion: "",
        estado: true
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowDetailsModal(false);
    setShowEstadoModal(false);
    setSelectedClient(null);
    setEstadoToChange(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nombres || !formData.apellidos || !formData.documento || !formData.celular) {
      toast.error("Por favor complete todos los campos obligatorios");
      return;
    }

    const clientData: Client = {
      id: formData.id,
      tipoOrganizacion: formData.tipoOrganizacion,
      nombres: formData.nombres,
      apellidos: formData.apellidos,
      documento: formData.documento,
      email: formData.email,
      celular: formData.celular,
      direccion: formData.direccion,
      estado: formData.estado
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

  const handleEstadoChange = (client: Client, newEstado: boolean) => {
    setEstadoToChange({ client, newEstado });
    setShowEstadoModal(true);
  };

  const confirmEstadoChange = () => {
    if (estadoToChange) {
      setClients(clients.map(c =>
        c.id === estadoToChange.client.id ? { ...c, estado: estadoToChange.newEstado } : c
      ));
      toast.success(`Cliente ${estadoToChange.newEstado ? 'activado' : 'desactivado'} exitosamente`);
    }
    handleCloseModal();
  };

  const filteredClients = clients.filter(client =>
    client.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.documento.includes(searchTerm) ||
    client.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            Gestión de clientes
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
            placeholder="Buscar por nombre, documento o ID..."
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
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Nombre Completo</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Documento</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Gestión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {client.id}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {`${client.nombres} ${client.apellidos}`}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {client.documento}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <button
                      onClick={() => handleEstadoChange(client, !client.estado)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        client.estado ? 'bg-green-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          client.estado ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetails(client)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal("edit", client)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" style={{ color: theme.primaryColor }} />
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
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {viewMode === "create" ? "Registrar Cliente" : "Editar Cliente"}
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
                {/* Información General */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Información General
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        ID Cliente
                      </label>
                      <Input
                        value={formData.id}
                        disabled
                        className="border-gray-200 bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Tipo Organización *
                      </label>
                      <select
                        value={formData.tipoOrganizacion}
                        onChange={(e) => setFormData({ ...formData, tipoOrganizacion: e.target.value })}
                        className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                        required
                      >
                        {tiposOrganizacion.map((tipo) => (
                          <option key={tipo} value={tipo}>
                            {tipo}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Nombres *
                      </label>
                      <Input
                        value={formData.nombres}
                        onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                        placeholder="Nombres"
                        className="border-gray-200"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Apellidos *
                      </label>
                      <Input
                        value={formData.apellidos}
                        onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                        placeholder="Apellidos"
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
                        placeholder="001-123456-0001X"
                        className="border-gray-200"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Celular *
                      </label>
                      <Input
                        value={formData.celular}
                        onChange={(e) => setFormData({ ...formData, celular: e.target.value })}
                        placeholder="+505 8888-1111"
                        className="border-gray-200"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Email
                      </label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="cliente@example.com"
                        className="border-gray-200"
                      />
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Dirección
                      </label>
                      <Input
                        value={formData.direccion}
                        onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                        placeholder="Dirección completa"
                        className="border-gray-200"
                      />
                    </div>
                  </div>
                </div>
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
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-3xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Cliente
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-3">
                  Información General
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">ID Cliente</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.id}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Tipo Organización</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.tipoOrganizacion}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Nombres</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.nombres}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Apellidos</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.apellidos}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Documento</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.documento}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Celular</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.celular}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Email</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.email || "-"}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Estado</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedClient.estado ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedClient.estado ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Dirección</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedClient.direccion || "-"}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={handleCloseModal}>
                Cerrar
              </Button>
              <Button
                onClick={() => {
                  setShowDetailsModal(false);
                  handleOpenModal("edit", selectedClient);
                }}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                Editar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Estado Change Confirmation Modal */}
      {showEstadoModal && estadoToChange && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar cambio de estado
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas {estadoToChange.newEstado ? 'activar' : 'desactivar'} el cliente <strong>{estadoToChange.client.nombres} {estadoToChange.client.apellidos}</strong>?
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleCloseModal}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={confirmEstadoChange}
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
    </div>
  );
}
