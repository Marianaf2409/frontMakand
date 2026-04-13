import { useState } from "react";
import { Search, Edit, X, User, Mail, Shield } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface SystemUser {
  id: string;
  email: string;
  employeeName: string;
  employeeId: string;
  status: "activo" | "inactivo";
  role: "sin-acceso" | "asesor" | "administrador";
  createdAt: string;
  lastLogin?: string;
}

const mockUsers: SystemUser[] = [
  {
    id: "USR-001",
    email: "juan.perez@makand.com",
    employeeName: "Juan Carlos Pérez Gómez",
    employeeId: "EMP-001",
    status: "activo",
    role: "asesor",
    createdAt: "2024-01-15",
    lastLogin: "2024-12-18"
  },
  {
    id: "USR-002",
    email: "maria.rodriguez@makand.com",
    employeeName: "María Elena Rodríguez Silva",
    employeeId: "EMP-002",
    status: "activo",
    role: "asesor",
    createdAt: "2024-02-01",
    lastLogin: "2024-12-17"
  },
  {
    id: "USR-003",
    email: "admin@makand.com",
    employeeName: "Administrador del Sistema",
    employeeId: "EMP-000",
    status: "activo",
    role: "administrador",
    createdAt: "2024-01-01",
    lastLogin: "2024-12-18"
  },
  {
    id: "USR-004",
    email: "ana.fernandez@makand.com",
    employeeName: "Ana Patricia Fernández Cruz",
    employeeId: "EMP-004",
    status: "inactivo",
    role: "sin-acceso",
    createdAt: "2023-11-20",
    lastLogin: "2024-10-15"
  }
];

export function GestionUsuariosAcceso() {
  const theme = useTheme();
  const [users, setUsers] = useState<SystemUser[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);

  const [formData, setFormData] = useState({
    email: "",
    status: "activo" as "activo" | "inactivo"
  });

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenEditModal = (user: SystemUser) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      status: user.status
    });
    setShowEditModal(true);
  };

  const handleCloseModal = () => {
    setShowEditModal(false);
    setEditingUser(null);
  };

  const handleSave = () => {
    if (!formData.email.trim()) {
      toast.error("El email es requerido");
      return;
    }

    if (!editingUser) return;

    setUsers(users.map(user =>
      user.id === editingUser.id
        ? { ...user, email: formData.email, status: formData.status }
        : user
    ));

    toast.success("Usuario actualizado exitosamente");
    handleCloseModal();
  };

  const getStatusBadge = (status: string) => {
    return status === "activo" ?
      <Badge className="bg-green-100 text-green-700 border-0">Activo</Badge> :
      <Badge className="bg-red-100 text-red-700 border-0">Inactivo</Badge>;
  };

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      "sin-acceso": { color: "bg-gray-100 text-gray-700", label: "Sin acceso" },
      "asesor": { color: "bg-blue-100 text-blue-700", label: "Asesor" },
      "administrador": { color: "bg-purple-100 text-purple-700", label: "Administrador" }
    };
    const config = roleConfig[role] || roleConfig["sin-acceso"];
    return <Badge className={`${config.color} border-0`}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-blue-900">
              Gestión de Cuentas de Acceso
            </p>
            <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-blue-700 mt-1">
              Esta sección administra las cuentas de acceso al sistema. Solo se puede editar el email y estado del usuario. 
              No es posible crear ni eliminar usuarios desde aquí.
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar usuario por email, nombre o ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  ID del Usuario
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Email del Usuario
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Nombre del Empleado
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Rol
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Estado
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Último Acceso
                </th>
                <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                    {user.id}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fff5f2' }}
                      >
                        <Mail className="w-4 h-4" style={{ color: theme.primaryColor }} />
                      </div>
                      <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                        {user.email}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                        {user.employeeName}
                      </p>
                      <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-500">
                        {user.employeeId}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {getRoleBadge(user.role)}
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(user.status)}
                  </td>
                  <td className="px-6 py-4 font-['Arimo',sans-serif] font-normal text-[14px] text-gray-900">
                    {user.lastLogin || "Nunca"}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleOpenEditModal(user)}
                      className="p-1 hover:bg-gray-100 rounded"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4 text-blue-600" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron usuarios
            </p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Editar Usuario
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* User ID - Read Only */}
              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  ID del Usuario
                </label>
                <div className="w-full h-10 px-3 rounded-md border border-gray-200 bg-gray-50 flex items-center font-['Arimo',sans-serif] text-[14px] text-gray-500">
                  {editingUser.id}
                </div>
              </div>

              {/* Employee Name - Read Only */}
              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Empleado Asociado
                </label>
                <div className="w-full h-10 px-3 rounded-md border border-gray-200 bg-gray-50 flex items-center font-['Arimo',sans-serif] text-[14px] text-gray-500">
                  {editingUser.employeeName}
                </div>
              </div>

              {/* Role - Read Only */}
              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Rol
                </label>
                <div className="w-full h-10 px-3 rounded-md border border-gray-200 bg-gray-50 flex items-center">
                  {getRoleBadge(editingUser.role)}
                </div>
                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                  El rol no se puede modificar desde aquí
                </p>
              </div>

              {/* Email - Editable */}
              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Email del Usuario *
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Ej: usuario@makand.com"
                  className="border-gray-200"
                />
              </div>

              {/* Status - Editable */}
              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Estado del Usuario *
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as "activo" | "inactivo" })}
                  className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px] focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="activo">Activo</option>
                  <option value="inactivo">Inactivo</option>
                </select>
                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                  Los usuarios inactivos no pueden acceder al sistema
                </p>
              </div>

              {/* Password Warning */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="font-['Arimo',sans-serif] text-[12px] text-yellow-800">
                  <strong>Nota:</strong> La contraseña no se puede modificar desde esta interfaz por seguridad.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                Actualizar Usuario
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
