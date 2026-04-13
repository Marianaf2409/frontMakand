import { useState, useRef, useEffect } from "react";
import { Search, Plus, Eye, X, FolderOpen, Calendar, DollarSign } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Pedido {
  id: string;
  fecha: string;
  valor: number;
  estado: string;
}

interface Project {
  id: string;
  nombreProyecto: string;
  cliente: string;
  estado: boolean;
  ciudad: string;
  direccion: string;
  celularContacto: string;
  pedidos: Pedido[];
}

// Mock de clientes disponibles para autocompletado
const mockClientes = [
  { id: "CLI-001", nombre: "Carlos Alberto López García" },
  { id: "CLI-002", nombre: "María Teresa García Sánchez" },
  { id: "CLI-003", nombre: "Roberto José Martínez Pérez" },
  { id: "CLI-004", nombre: "Ana Lucía Sánchez Rojas" },
  { id: "CLI-005", nombre: "Luis Fernando Pérez Torres" },
  { id: "CLI-006", nombre: "Carmen Rosa Díaz Mendoza" }
];

const mockProjects: Project[] = [
  {
    id: "PROY-001",
    nombreProyecto: "Construcción Edificio Empresarial Plaza Central",
    cliente: "Carlos Alberto López García",
    estado: true,
    ciudad: "Managua",
    direccion: "Av. Principal 123, Barrio Los Robles",
    celularContacto: "+505 8888-1111",
    pedidos: [
      { id: "PED-001", fecha: "2024-01-15", valor: 2500000, estado: "Activo" },
      { id: "PED-002", fecha: "2024-02-01", valor: 1800000, estado: "Finalizado" }
    ]
  },
  {
    id: "PROY-002",
    nombreProyecto: "Remodelación Centro Comercial Las Américas",
    cliente: "María Teresa García Sánchez",
    estado: true,
    ciudad: "León",
    direccion: "Centro Comercial Las Américas, Local 45",
    celularContacto: "+505 8888-2222",
    pedidos: [
      { id: "PED-003", fecha: "2024-01-20", valor: 3200000, estado: "Activo" }
    ]
  },
  {
    id: "PROY-003",
    nombreProyecto: "Ampliación Planta Industrial Norte",
    cliente: "Carlos Alberto López García",
    estado: false,
    ciudad: "Granada",
    direccion: "Zona Industrial Norte, Lote 12",
    celularContacto: "+505 8888-1111",
    pedidos: []
  },
  {
    id: "PROY-004",
    nombreProyecto: "Construcción Residencial Los Sauces",
    cliente: "Ana Lucía Sánchez Rojas",
    estado: true,
    ciudad: "Masaya",
    direccion: "Residencial Los Sauces, Etapa 1",
    celularContacto: "+505 8888-4444",
    pedidos: [
      { id: "PED-004", fecha: "2024-02-10", valor: 4500000, estado: "Activo" }
    ]
  }
];

export function Proyectos() {
  const theme = useTheme();
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [estadoToChange, setEstadoToChange] = useState<{ project: Project; newEstado: boolean } | null>(null);

  // Autocompletado
  const [clienteInput, setClienteInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredClientes, setFilteredClientes] = useState<typeof mockClientes>([]);
  const autocompleteRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    id: "",
    nombreProyecto: "",
    cliente: "",
    estado: true,
    ciudad: "",
    direccion: "",
    celularContacto: "",
  });

  // Cerrar sugerencias al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (autocompleteRef.current && !autocompleteRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleClienteInputChange = (value: string) => {
    setClienteInput(value);
    setFormData({ ...formData, cliente: value });

    if (value.length > 0) {
      const filtered = mockClientes.filter(cliente =>
        cliente.nombre.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredClientes(filtered);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSelectCliente = (nombreCliente: string) => {
    setClienteInput(nombreCliente);
    setFormData({ ...formData, cliente: nombreCliente });
    setShowSuggestions(false);
  };

  const filteredProjects = projects.filter(project =>
    project.nombreProyecto.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", project?: Project) => {
    setViewMode(mode);
    if (project && mode === "edit") {
      setSelectedProject(project);
      setFormData({
        id: project.id,
        nombreProyecto: project.nombreProyecto,
        cliente: project.cliente,
        estado: project.estado,
        ciudad: project.ciudad,
        direccion: project.direccion,
        celularContacto: project.celularContacto,
      });
      setClienteInput(project.cliente);
    } else {
      setFormData({
        id: `PROY-${String(projects.length + 1).padStart(3, '0')}`,
        nombreProyecto: "",
        cliente: "",
        estado: true,
        ciudad: "",
        direccion: "",
        celularContacto: "",
      });
      setClienteInput("");
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowDetailsModal(false);
    setShowEstadoModal(false);
    setSelectedProject(null);
    setEstadoToChange(null);
    setShowSuggestions(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nombreProyecto || !formData.cliente || !formData.celularContacto) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    const projectData: Project = {
      id: formData.id,
      nombreProyecto: formData.nombreProyecto,
      cliente: formData.cliente,
      estado: formData.estado,
      ciudad: formData.ciudad,
      direccion: formData.direccion,
      celularContacto: formData.celularContacto,
      pedidos: selectedProject?.pedidos || []
    };

    if (viewMode === "create") {
      setProjects([...projects, projectData]);
      toast.success("Proyecto registrado exitosamente");
    } else if (viewMode === "edit" && selectedProject) {
      setProjects(projects.map(p => 
        p.id === selectedProject.id ? projectData : p
      ));
      toast.success("Proyecto actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleViewDetails = (project: Project) => {
    setSelectedProject(project);
    setShowDetailsModal(true);
  };

  const handleEstadoChange = (project: Project, newEstado: boolean) => {
    setEstadoToChange({ project, newEstado });
    setShowEstadoModal(true);
  };

  const confirmEstadoChange = () => {
    if (estadoToChange) {
      setProjects(projects.map(p =>
        p.id === estadoToChange.project.id ? { ...p, estado: estadoToChange.newEstado } : p
      ));
      toast.success(`Proyecto ${estadoToChange.newEstado ? 'activado' : 'desactivado'} exitosamente`);
    }
    handleCloseModal();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Proyectos
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Gestión de proyectos y obras
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Proyecto
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por nombre de proyecto, cliente o ID..."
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
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Nombre Proyecto</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Cliente</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Gestión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredProjects.map((project) => (
                <tr key={project.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {project.id}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {project.nombreProyecto}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {project.cliente}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <button
                      onClick={() => handleEstadoChange(project, !project.estado)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        project.estado ? 'bg-green-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          project.estado ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <button
                      onClick={() => handleViewDetails(project)}
                      className="p-1 hover:bg-gray-100 rounded"
                      title="Ver detalles"
                    >
                      <Eye className="w-4 h-4 text-blue-600" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-12">
            <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron proyectos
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
                {viewMode === "create" ? "Registrar Proyecto" : "Editar Proyecto"}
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
                {/* Información del Proyecto */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Información del Proyecto
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        ID Proyecto
                      </label>
                      <Input
                        value={formData.id}
                        disabled
                        className="border-gray-200 bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Nombre del Proyecto *
                      </label>
                      <Input
                        value={formData.nombreProyecto}
                        onChange={(e) => setFormData({ ...formData, nombreProyecto: e.target.value })}
                        placeholder="Ej: Construcción Edificio Plaza"
                        className="border-gray-200"
                        required
                      />
                    </div>

                    <div className="relative" ref={autocompleteRef}>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Cliente * (Autocompletado)
                      </label>
                      <Input
                        value={clienteInput}
                        onChange={(e) => handleClienteInputChange(e.target.value)}
                        onFocus={() => {
                          if (clienteInput.length > 0) {
                            setShowSuggestions(true);
                          }
                        }}
                        placeholder="Escriba para buscar cliente..."
                        className="border-gray-200"
                        required
                      />
                      
                      {/* Sugerencias de Autocompletado */}
                      {showSuggestions && filteredClientes.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                          {filteredClientes.map((cliente) => (
                            <button
                              key={cliente.id}
                              type="button"
                              onClick={() => handleSelectCliente(cliente.nombre)}
                              className="w-full text-left px-4 py-2 hover:bg-gray-50 font-['Arimo',sans-serif] text-[14px] text-gray-900 border-b border-gray-100 last:border-0"
                            >
                              <span className="font-medium">{cliente.nombre}</span>
                              <span className="text-gray-500 text-[12px] ml-2">({cliente.id})</span>
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {showSuggestions && clienteInput.length > 0 && filteredClientes.length === 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg p-3">
                          <p className="font-['Arimo',sans-serif] text-[13px] text-gray-500 text-center">
                            No se encontraron clientes
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Celular Contacto *
                      </label>
                      <Input
                        value={formData.celularContacto}
                        onChange={(e) => setFormData({ ...formData, celularContacto: e.target.value })}
                        placeholder="+505 8888-1111"
                        className="border-gray-200"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Ubicación */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Ubicación
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Ciudad
                      </label>
                      <Input
                        value={formData.ciudad}
                        onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                        placeholder="Ej: Managua"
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

      {/* Details Modal with Sub-table */}
      {showDetailsModal && selectedProject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Proyecto
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Información General */}
              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-3">
                  Información General
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">ID Proyecto</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedProject.id}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Estado</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedProject.estado ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedProject.estado ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Nombre del Proyecto</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedProject.nombreProyecto}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Cliente</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedProject.cliente}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Celular Contacto</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedProject.celularContacto}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Ciudad</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedProject.ciudad || "-"}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Dirección</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedProject.direccion || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Sub-tabla de Pedidos Asociados */}
              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-3">
                  Pedidos Asociados
                </h3>
                {selectedProject.pedidos.length > 0 ? (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">ID Pedido</th>
                          <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">Fecha</th>
                          <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">Valor</th>
                          <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] text-gray-700">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        {selectedProject.pedidos.map((pedido) => (
                          <tr key={pedido.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">
                              {pedido.id}
                            </td>
                            <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">
                              {new Date(pedido.fecha).toLocaleDateString('es-ES')}
                            </td>
                            <td className="px-4 py-3 font-['Arimo',sans-serif] text-[13px] text-gray-900">
                              {formatCurrency(pedido.valor)}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                pedido.estado === 'Activo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                              }`}>
                                {pedido.estado}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                      No hay pedidos asociados a este proyecto
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={handleCloseModal}>
                Cerrar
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
                ¿Estás seguro de que deseas {estadoToChange.newEstado ? 'activar' : 'desactivar'} el proyecto <strong>{estadoToChange.project.nombreProyecto}</strong>?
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
