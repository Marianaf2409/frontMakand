import { useState } from "react";
import { Search, Plus, Edit, Trash2, X, User, Eye, EyeOff } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Usuario {
  id: string;
  email: string;
  password: string;
  estado: boolean;
  rol: "admin" | "asesor";
  empleadoId: string;
  empleadoNombre: string;
}

// Mock data de empleados disponibles
const mockEmpleados = [
  { id: "EMP-001", nombre: "Carlos Ramírez" },
  { id: "EMP-002", nombre: "Ana García" },
  { id: "EMP-003", nombre: "Luis Martínez" },
  { id: "EMP-004", nombre: "María López" },
  { id: "EMP-005", nombre: "Pedro Sánchez" }
];

const mockUsuarios: Usuario[] = [
  {
    id: "USR-001",
    email: "carlos.ramirez@empresa.com",
    password: "password123",
    estado: true,
    rol: "admin",
    empleadoId: "EMP-001",
    empleadoNombre: "Carlos Ramírez"
  },
  {
    id: "USR-002",
    email: "ana.garcia@empresa.com",
    password: "password456",
    estado: true,
    rol: "asesor",
    empleadoId: "EMP-002",
    empleadoNombre: "Ana García"
  },
  {
    id: "USR-003",
    email: "luis.martinez@empresa.com",
    password: "password789",
    estado: false,
    rol: "asesor",
    empleadoId: "EMP-003",
    empleadoNombre: "Luis Martínez"
  },
  {
    id: "USR-004",
    email: "maria.lopez@empresa.com",
    password: "password321",
    estado: true,
    rol: "admin",
    empleadoId: "EMP-004",
    empleadoNombre: "María López"
  }
];

export function Usuarios() {
  const theme = useTheme();
  const [usuarios, setUsuarios] = useState<Usuario[]>(mockUsuarios);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedUsuario, setSelectedUsuario] = useState<Usuario | null>(null);
  const [estadoToChange, setEstadoToChange] = useState<{ user: Usuario; newEstado: boolean } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    email: "",
    password: "",
    rol: "asesor" as "admin" | "asesor",
    empleadoId: "",
    empleadoNombre: "",
    estado: true
  });

  const filteredUsuarios = usuarios.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.empleadoNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.rol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", usuario?: Usuario) => {
    setViewMode(mode);
    setShowPassword(false);
    if (usuario && mode === "edit") {
      setSelectedUsuario(usuario);
      setFormData({
        id: usuario.id,
        email: usuario.email,
        password: usuario.password,
        rol: usuario.rol,
        empleadoId: usuario.empleadoId,
        empleadoNombre: usuario.empleadoNombre,
        estado: usuario.estado
      });
    } else {
      setFormData({
        id: `USR-${String(usuarios.length + 1).padStart(3, '0')}`,
        email: "",
        password: "",
        rol: "asesor",
        empleadoId: "",
        empleadoNombre: "",
        estado: true
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowDetailsModal(false);
    setShowDeleteModal(false);
    setShowEstadoModal(false);
    setSelectedUsuario(null);
    setEstadoToChange(null);
    setShowPassword(false);
  };

  const handleEmpleadoChange = (empleadoId: string) => {
    const empleado = mockEmpleados.find(e => e.id === empleadoId);
    if (empleado) {
      setFormData({
        ...formData,
        empleadoId: empleado.id,
        empleadoNombre: empleado.nombre
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password || !formData.empleadoId) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Por favor ingrese un email válido");
      return;
    }

    const usuarioData: Usuario = {
      id: formData.id,
      email: formData.email,
      password: formData.password,
      estado: formData.estado,
      rol: formData.rol,
      empleadoId: formData.empleadoId,
      empleadoNombre: formData.empleadoNombre
    };

    if (viewMode === "create") {
      // Verificar si el email ya existe
      if (usuarios.some(u => u.email === formData.email)) {
        toast.error("Este email ya está registrado");
        return;
      }
      setUsuarios([...usuarios, usuarioData]);
      toast.success("Usuario registrado exitosamente");
    } else if (viewMode === "edit" && selectedUsuario) {
      // Verificar si el email ya existe (excepto el usuario actual)
      if (usuarios.some(u => u.email === formData.email && u.id !== selectedUsuario.id)) {
        toast.error("Este email ya está registrado");
        return;
      }
      setUsuarios(usuarios.map(u => 
        u.id === selectedUsuario.id ? usuarioData : u
      ));
      toast.success("Usuario actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleDeleteClick = (usuario: Usuario) => {
    setSelectedUsuario(usuario);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedUsuario) {
      setUsuarios(usuarios.filter(u => u.id !== selectedUsuario.id));
      toast.success("Usuario eliminado exitosamente");
    }
    handleCloseModal();
  };

  const handleEstadoChange = (usuario: Usuario, newEstado: boolean) => {
    setEstadoToChange({ user: usuario, newEstado });
    setShowEstadoModal(true);
  };

  const confirmEstadoChange = () => {
    if (estadoToChange) {
      setUsuarios(usuarios.map(u =>
        u.id === estadoToChange.user.id ? { ...u, estado: estadoToChange.newEstado } : u
      ));
      toast.success(`Usuario ${estadoToChange.newEstado ? 'activado' : 'desactivado'} exitosamente`);
    }
    handleCloseModal();
  };

  const handleViewDetails = (usuario: Usuario) => {
    setSelectedUsuario(usuario);
    setShowDetailsModal(true);
  };

  const getRolBadgeColor = (rol: string) => {
    return rol === "admin" 
      ? "bg-orange-100 text-orange-800" 
      : "bg-blue-100 text-blue-800";
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Usuarios
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Gestión de usuarios del sistema
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Usuario
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por email, empleado o rol..."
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
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Empleado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Email</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Rol</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsuarios.map((usuario) => (
                <tr key={usuario.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {usuario.empleadoNombre}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {usuario.email}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRolBadgeColor(usuario.rol)}`}>
                      {usuario.rol === "admin" ? "Administrador" : "Asesor"}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <button
                      onClick={() => handleEstadoChange(usuario, !usuario.estado)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        usuario.estado ? 'bg-green-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          usuario.estado ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetails(usuario)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal("edit", usuario)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(usuario)}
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

        {filteredUsuarios.length === 0 && (
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron usuarios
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
                {viewMode === "create" ? "Registrar Usuario" : "Editar Usuario"}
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
                {/* Información del Usuario */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Información del Usuario
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        ID Usuario
                      </label>
                      <Input
                        value={formData.id}
                        disabled
                        className="border-gray-200 bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Empleado Asociado *
                      </label>
                      <select
                        value={formData.empleadoId}
                        onChange={(e) => handleEmpleadoChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                        required
                      >
                        <option value="">Seleccionar empleado</option>
                        {mockEmpleados.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Credenciales de Acceso */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Credenciales de Acceso
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Email *
                      </label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="usuario@empresa.com"
                        className="border-gray-200"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Contraseña *
                      </label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          placeholder="••••••••"
                          className="border-gray-200 pr-10"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                        Mínimo 8 caracteres
                      </p>
                    </div>
                  </div>
                </div>

                {/* Permisos y Estado */}
                <div>
                  <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-4">
                    Permisos y Estado
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Rol *
                      </label>
                      <select
                        value={formData.rol}
                        onChange={(e) => setFormData({ ...formData, rol: e.target.value as "admin" | "asesor" })}
                        className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                        required
                      >
                        <option value="asesor">Asesor</option>
                        <option value="admin">Administrador</option>
                      </select>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                        Los administradores tienen acceso completo al sistema
                      </p>
                    </div>

                    <div>
                      <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                        Estado del Usuario
                      </label>
                      <div className="flex items-center gap-3 mt-2">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, estado: !formData.estado })}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            formData.estado ? 'bg-green-600' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              formData.estado ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">
                          {formData.estado ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedUsuario && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar eliminación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas eliminar el usuario <strong>{selectedUsuario.email}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleCloseModal}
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

      {/* Estado Change Confirmation Modal */}
      {showEstadoModal && estadoToChange && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar cambio de estado
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas {estadoToChange.newEstado ? 'activar' : 'desactivar'} el usuario <strong>{estadoToChange.user.email}</strong>?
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

      {/* Details Modal */}
      {showDetailsModal && selectedUsuario && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-3xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Usuario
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
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">ID Usuario</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedUsuario.id}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Empleado</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedUsuario.empleadoNombre}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Email</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedUsuario.email}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Rol</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRolBadgeColor(selectedUsuario.rol)}`}>
                      {selectedUsuario.rol === "admin" ? "Administrador" : "Asesor"}
                    </span>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Estado</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedUsuario.estado ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedUsuario.estado ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Seguridad */}
              <div>
                <h3 className="font-['Arimo',sans-serif] text-[16px] font-bold text-gray-900 mb-3">
                  Seguridad
                </h3>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                    <strong>Contraseña:</strong> ••••••••
                  </p>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-600 mt-2">
                    Por razones de seguridad, la contraseña no se muestra en texto plano
                  </p>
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
                  handleOpenModal("edit", selectedUsuario);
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
    </div>
  );
}
