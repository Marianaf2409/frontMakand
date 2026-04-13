import { useState } from "react";
import { UserPlus, Mail, User, Phone, IdCard, Users as UsersIcon, Shield, Key, RefreshCw, Eye, Search, Plus, Edit, X, Settings } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";
import { initialEmployees, Employee } from "../data/employeesData";

interface RegisteredUser {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "asesor";
  registeredDate: string;
}

interface AsesorPermissions {
  canCreateStock: boolean;
  canCreateOrders: boolean;
  canCreateClients: boolean;
  canEditStock: boolean;
  canEditOrders: boolean;
  canEditClients: boolean;
}

export function RegisterUsers() {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<"employees" | "users" | "permissions">("employees");
  const [searchTerm, setSearchTerm] = useState("");
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [showViewEmployeeModal, setShowViewEmployeeModal] = useState(false);
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
  const [asesorPermissions, setAsesorPermissions] = useState<AsesorPermissions>({
    canCreateStock: true,
    canCreateOrders: true,
    canCreateClients: true,
    canEditStock: false,
    canEditOrders: false,
    canEditClients: false,
  });
  const [employeeFormData, setEmployeeFormData] = useState({
    name: "",
    email: "",
    phone: "",
    documentType: "Cédula de Identidad",
    documentNumber: "",
    birthDate: "",
    address: "",
    hireDate: "",
    position: "Auxiliar de Bodega" as Employee["position"],
    eps: "",
    salary: "" as number | string,
    emergencyContact: "",
    emergencyPhone: "",
    emergencyRelationship: "",
  });
  const [accessFormData, setAccessFormData] = useState({
    email: "",
    password: "",
    role: "asesor" as "admin" | "asesor",
  });

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.phone.includes(searchTerm)
  );

  const generatePassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const handleGeneratePassword = () => {
    const newPassword = generatePassword();
    setAccessFormData({ ...accessFormData, password: newPassword });
    toast.success("Contraseña generada automáticamente");
  };

  const handleOpenAccessModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setAccessFormData({
      email: employee.email,
      password: generatePassword(),
      role: "asesor",
    });
    setShowAccessModal(true);
  };

  const handleOpenViewEmployeeModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowViewEmployeeModal(true);
  };

  const handleOpenAddEmployeeModal = (employee?: Employee) => {
    if (employee) {
      setEditingEmployeeId(employee.id);
      setEmployeeFormData({
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        documentType: employee.documentType || "Cédula de Identidad",
        documentNumber: employee.documentNumber || "",
        birthDate: employee.birthDate || "",
        address: employee.address || "",
        hireDate: employee.hireDate || "",
        position: employee.position || "Auxiliar de Bodega",
        eps: employee.eps || "",
        salary: employee.salary || 0,
        emergencyContact: employee.emergencyContact || "",
        emergencyPhone: employee.emergencyPhone || "",
        emergencyRelationship: employee.emergencyRelationship || "",
      });
    } else {
      setEditingEmployeeId(null);
      setEmployeeFormData({
        name: "",
        email: "",
        phone: "",
        documentType: "Cédula de Identidad",
        documentNumber: "",
        birthDate: "",
        address: "",
        hireDate: "",
        position: "Auxiliar de Bodega",
        eps: "",
        salary: "" as number | string,
        emergencyContact: "",
        emergencyPhone: "",
        emergencyRelationship: "",
      });
    }
    setShowAddEmployeeModal(true);
  };

  const handleSubmitEmployee = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingEmployeeId) {
      setEmployees(
        employees.map((emp) =>
          emp.id === editingEmployeeId
            ? { ...emp, ...employeeFormData }
            : emp
        )
      );
      toast.success("Empleado actualizado exitosamente");
    } else {
      const newEmployee: Employee = {
        id: `EMP-${String(employees.length + 1).padStart(3, "0")}`,
        ...employeeFormData,
      };
      setEmployees([...employees, newEmployee]);
      toast.success("Empleado agregado exitosamente");
    }

    setShowAddEmployeeModal(false);
    setEmployeeFormData({
      name: "",
      email: "",
      phone: "",
      documentType: "Cédula de Identidad",
      documentNumber: "",
      birthDate: "",
      address: "",
      hireDate: "",
      position: "Auxiliar de Bodega",
      eps: "",
      salary: "" as number | string,
      emergencyContact: "",
      emergencyPhone: "",
      emergencyRelationship: "",
    });
  };

  const handleSubmitAccess = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedEmployee) {
      toast.error("Debes seleccionar un empleado primero");
      return;
    }

    const existingUser = registeredUsers.find(u => u.employeeId === selectedEmployee.id);
    if (existingUser) {
      toast.error(`El empleado ${selectedEmployee.name} ya tiene acceso al sistema`);
      return;
    }

    const newUser: RegisteredUser = {
      id: `USR-${String(registeredUsers.length + 1).padStart(3, "0")}`,
      employeeId: selectedEmployee.id,
      name: selectedEmployee.name,
      email: accessFormData.email,
      password: accessFormData.password,
      role: accessFormData.role,
      registeredDate: new Date().toLocaleDateString('es-ES'),
    };

    setRegisteredUsers([...registeredUsers, newUser]);

    toast.success(`Usuario registrado exitosamente`, {
      description: `${selectedEmployee.name} ahora tiene acceso como ${accessFormData.role === "admin" ? "Administrador" : "Asesor"}`,
    });

    setShowAccessModal(false);
    setSelectedEmployee(null);
    setAccessFormData({
      email: "",
      password: "",
      role: "asesor",
    });
  };

  const handleRecoverPassword = (user: RegisteredUser) => {
    const newPassword = generatePassword();
    const updatedUsers = registeredUsers.map(u => 
      u.id === user.id ? { ...u, password: newPassword } : u
    );
    setRegisteredUsers(updatedUsers);
    
    toast.success(`Contraseña recuperada para ${user.name}`, {
      description: `Nueva contraseña: ${newPassword}`,
      duration: 10000,
    });
  };

  const handleRemoveAccess = (employee: Employee) => {
    const userToRemove = registeredUsers.find(u => u.employeeId === employee.id);
    if (userToRemove) {
      setRegisteredUsers(registeredUsers.filter(u => u.employeeId !== employee.id));
      toast.success(`Acceso removido`, {
        description: `Se ha quitado el acceso al sistema de ${employee.name}`,
      });
    }
  };

  const getAsesorPermissions = (): string[] => {
    const permissions: string[] = [];
    if (asesorPermissions.canCreateStock) permissions.push("Crear Stock");
    if (asesorPermissions.canCreateOrders) permissions.push("Crear Pedidos");
    if (asesorPermissions.canCreateClients) permissions.push("Crear Clientes");
    if (asesorPermissions.canEditStock) permissions.push("Editar Stock");
    if (asesorPermissions.canEditOrders) permissions.push("Editar Pedidos");
    if (asesorPermissions.canEditClients) permissions.push("Editar Clientes");
    return permissions.length > 0 ? permissions : ["Solo crear (sin edición)"];
  };

  const getAdminPermissions = (): string[] => {
    return [
      "Acceso total al sistema",
      "Gestión completa de Stock",
      "Gestión completa de Pedidos",
      "Gestión completa de Clientes",
      "Gestión de Pagos",
      "Ver Reportes",
      "Registrar Usuarios",
    ];
  };

  return (
    <>
      <Toaster position="top-right" richColors />
      <div className="w-full">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="font-['Arimo',sans-serif] font-normal leading-[36px] text-[20px] md:text-[24px] text-gray-800 mb-2">
            Gestión de Usuarios y Empleados
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[14px] md:text-[16px] text-gray-500">
            Administra empleados y asigna accesos al sistema
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab("employees")}
              className={`pb-3 px-4 font-['Arimo',sans-serif] text-[14px] border-b-2 transition-colors ${
                activeTab === "employees"
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <UsersIcon className="w-4 h-4 inline mr-2" />
              Gestión de Empleados
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`pb-3 px-4 font-['Arimo',sans-serif] text-[14px] border-b-2 transition-colors ${
                activeTab === "users"
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <Shield className="w-4 h-4 inline mr-2" />
              Usuarios Registrados ({registeredUsers.length})
            </button>
            <button
              onClick={() => setActiveTab("permissions")}
              className={`pb-3 px-4 font-['Arimo',sans-serif] text-[14px] border-b-2 transition-colors ${
                activeTab === "permissions"
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <Settings className="w-4 h-4 inline mr-2" />
              Permisos de Asesor
            </button>
          </div>
        </div>

        {/* TAB 1: GESTIÓN DE EMPLEADOS */}
        {activeTab === "employees" && (
          <>
            {/* Barra de búsqueda y agregar */}
            <div className="bg-white rounded-[14px] border border-gray-200 p-4 md:p-6 mb-4 md:mb-6">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <div className="flex-1 max-w-full md:max-w-md relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Buscar empleados por nombre, email o teléfono..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 font-['Arimo',sans-serif]"
                  />
                </div>
                <Button
                  className="font-['Arimo',sans-serif] text-white"
                  style={{ backgroundColor: theme.primaryColor }}
                  onClick={() => handleOpenAddEmployeeModal()}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Empleado
                </Button>
              </div>
            </div>

            {/* Tabla de empleados */}
            <div className="bg-white rounded-[14px] border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">ID</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Nombre</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Cargo</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Email</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Teléfono</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Acceso</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Acciones</p>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((emp) => {
                      const hasAccess = registeredUsers.find(u => u.employeeId === emp.id);
                      return (
                        <tr key={emp.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">{emp.id}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">{emp.name}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{emp.position}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{emp.email}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{emp.phone}</p>
                          </td>
                          <td className="px-6 py-4">
                            {hasAccess ? (
                              <span className="px-2 py-1 rounded-md text-xs bg-blue-100 text-blue-700">
                                ✓ Con Acceso
                              </span>
                            ) : (
                              <span className="px-2 py-1 rounded-md text-xs bg-gray-100 text-gray-500">
                                Sin Acceso
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleOpenViewEmployeeModal(emp)}
                                className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Ver detalles"
                              >
                                <Eye className="w-4 h-4 text-blue-600" />
                              </button>
                              <button
                                onClick={() => handleOpenAddEmployeeModal(emp)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                title="Editar empleado"
                              >
                                <Edit className="w-4 h-4 text-gray-600" />
                              </button>
                              {!hasAccess && (
                                <Button
                                  onClick={() => handleOpenAccessModal(emp)}
                                  size="sm"
                                  className="font-['Arimo',sans-serif] text-white ml-2"
                                  style={{ backgroundColor: theme.primaryColor }}
                                >
                                  <UserPlus className="w-3 h-3 mr-1" />
                                  Dar Acceso
                                </Button>
                              )}
                              {hasAccess && (
                                <Button
                                  onClick={() => handleRemoveAccess(emp)}
                                  size="sm"
                                  variant="outline"
                                  className="font-['Arimo',sans-serif] text-red-600 ml-2"
                                >
                                  <X className="w-3 h-3 mr-1" />
                                  Quitar
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: USUARIOS REGISTRADOS */}
        {activeTab === "users" && (
          <div className="bg-white rounded-[14px] border border-gray-200 overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-600">
                🔐 Usuarios con acceso al sistema
              </p>
            </div>
            {registeredUsers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">ID Usuario</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Nombre</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Email</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Rol</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Fecha Registro</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Acciones</p>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {registeredUsers.map((user) => (
                      <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">{user.id}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">{user.name}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{user.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-md text-xs ${
                            user.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                          }`}>
                            {user.role === "admin" ? "Administrador" : "Asesor"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{user.registeredDate}</p>
                        </td>
                        <td className="px-6 py-4">
                          <Button
                            onClick={() => handleRecoverPassword(user)}
                            size="sm"
                            variant="outline"
                            className="font-['Arimo',sans-serif]"
                          >
                            <Key className="w-3 h-3 mr-1" />
                            Recuperar Contraseña
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="font-['Arimo',sans-serif] text-[18px] text-gray-700 mb-2">
                  No hay usuarios registrados
                </h3>
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                  Selecciona un empleado y dale acceso al sistema
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PERMISOS DE ASESOR */}
        {activeTab === "permissions" && (
          <div className="bg-white rounded-[14px] border border-gray-200 p-6">
            <div className="mb-6">
              <h2 className="font-['Arimo',sans-serif] text-[18px] text-gray-800 mb-2">
                Configuración de Permisos para Rol Asesor
              </h2>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                Activa o desactiva los permisos que tendrán los usuarios con rol de Asesor
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* CREAR */}
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <h3 className="font-['Arimo',sans-serif] text-[16px] text-green-900 mb-4">
                  ✅ Permisos de Creación
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={asesorPermissions.canCreateStock}
                      onChange={(e) => setAsesorPermissions({ ...asesorPermissions, canCreateStock: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">Crear Stock</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={asesorPermissions.canCreateOrders}
                      onChange={(e) => setAsesorPermissions({ ...asesorPermissions, canCreateOrders: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">Crear Pedidos</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={asesorPermissions.canCreateClients}
                      onChange={(e) => setAsesorPermissions({ ...asesorPermissions, canCreateClients: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">Crear Clientes</span>
                  </label>
                </div>
              </div>

              {/* EDITAR */}
              <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                <h3 className="font-['Arimo',sans-serif] text-[16px] text-orange-900 mb-4">
                  ✏️ Permisos de Edición
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={asesorPermissions.canEditStock}
                      onChange={(e) => setAsesorPermissions({ ...asesorPermissions, canEditStock: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">Editar Stock</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={asesorPermissions.canEditOrders}
                      onChange={(e) => setAsesorPermissions({ ...asesorPermissions, canEditOrders: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">Editar Pedidos</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={asesorPermissions.canEditClients}
                      onChange={(e) => setAsesorPermissions({ ...asesorPermissions, canEditClients: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span className="font-['Arimo',sans-serif] text-[14px] text-gray-700">Editar Clientes</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="font-['Arimo',sans-serif] text-[14px] text-blue-900">
                ℹ️ <strong>Nota:</strong> Los cambios en los permisos se aplicarán a todos los usuarios con rol de Asesor.
              </p>
            </div>
          </div>
        )}

        {/* MODAL: Agregar/Editar Empleado - FORMULARIO COMPACTO Y BONITO */}
        {showAddEmployeeModal && (
          <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[900px] w-full shadow-2xl border border-gray-200">
              <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white rounded-t-[20px]">
                <h2 className="font-['Arimo',sans-serif] text-[20px] text-gray-800">
                  {editingEmployeeId ? "✏️ Editar Empleado" : "➕ Nuevo Empleado"}
                </h2>
                <button onClick={() => setShowAddEmployeeModal(false)} className="p-2 hover:bg-white rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <form onSubmit={handleSubmitEmployee} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Fila 1 */}
                  <div className="md:col-span-3">
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">
                      Nombre Completo *
                    </label>
                    <Input required value={employeeFormData.name} onChange={(e) => setEmployeeFormData({ ...employeeFormData, name: e.target.value })} placeholder="Juan Pérez Morales" className="font-['Arimo',sans-serif] h-10" />
                  </div>

                  {/* Fila 2 */}
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Email *</label>
                    <Input type="email" required value={employeeFormData.email} onChange={(e) => setEmployeeFormData({ ...employeeFormData, email: e.target.value })} placeholder="juan@empresa.com" className="font-['Arimo',sans-serif] h-10" />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Teléfono *</label>
                    <Input required value={employeeFormData.phone} onChange={(e) => setEmployeeFormData({ ...employeeFormData, phone: e.target.value })} placeholder="+505 8888-8888" className="font-['Arimo',sans-serif] h-10" />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Fecha Nacimiento *</label>
                    <Input required value={employeeFormData.birthDate} onChange={(e) => setEmployeeFormData({ ...employeeFormData, birthDate: e.target.value })} placeholder="DD/MM/AAAA" className="font-['Arimo',sans-serif] h-10" />
                  </div>

                  {/* Fila 3 */}
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Tipo Documento *</label>
                    <select required value={employeeFormData.documentType} onChange={(e) => setEmployeeFormData({ ...employeeFormData, documentType: e.target.value })} className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]">
                      <option value="Cédula de Identidad">Cédula de Identidad</option>
                      <option value="Cédula de Residencia">Cédula de Residencia</option>
                      <option value="Pasaporte">Pasaporte</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">N° Documento *</label>
                    <Input required value={employeeFormData.documentNumber} onChange={(e) => setEmployeeFormData({ ...employeeFormData, documentNumber: e.target.value })} placeholder="001-123456-0001X" className="font-['Arimo',sans-serif] h-10" />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">EPS *</label>
                    <Input required value={employeeFormData.eps} onChange={(e) => setEmployeeFormData({ ...employeeFormData, eps: e.target.value })} placeholder="EPS Salud Integral" className="font-['Arimo',sans-serif] h-10" />
                  </div>

                  {/* Fila 4 */}
                  <div className="md:col-span-2">
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Dirección Completa *</label>
                    <Input required value={employeeFormData.address} onChange={(e) => setEmployeeFormData({ ...employeeFormData, address: e.target.value })} placeholder="Barrio Los Robles, Casa #45, Managua" className="font-['Arimo',sans-serif] h-10" />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Fecha Contratación *</label>
                    <Input required value={employeeFormData.hireDate} onChange={(e) => setEmployeeFormData({ ...employeeFormData, hireDate: e.target.value })} placeholder="DD/MM/AAAA" className="font-['Arimo',sans-serif] h-10" />
                  </div>

                  {/* Fila 5 */}
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Salario (C$) *</label>
                    <Input type="number" required value={employeeFormData.salary} onChange={(e) => setEmployeeFormData({ ...employeeFormData, salary: parseFloat(e.target.value) })} placeholder="15000" min="0" className="font-['Arimo',sans-serif] h-10" />
                  </div>

                  {/* Contacto Emergencia */}
                  <div className="md:col-span-3 mt-2 p-4 bg-red-50 rounded-lg border border-red-200">
                    <h3 className="font-['Arimo',sans-serif] text-[14px] text-red-800 mb-3">🚨 Contacto de Emergencia</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Nombre</label>
                        <Input value={employeeFormData.emergencyContact} onChange={(e) => setEmployeeFormData({ ...employeeFormData, emergencyContact: e.target.value })} placeholder="María Pérez" className="font-['Arimo',sans-serif] h-10" />
                      </div>
                      <div>
                        <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Relación</label>
                        <Input value={employeeFormData.emergencyRelationship} onChange={(e) => setEmployeeFormData({ ...employeeFormData, emergencyRelationship: e.target.value })} placeholder="Madre" className="font-['Arimo',sans-serif] h-10" />
                      </div>
                      <div>
                        <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Teléfono</label>
                        <Input value={employeeFormData.emergencyPhone} onChange={(e) => setEmployeeFormData({ ...employeeFormData, emergencyPhone: e.target.value })} placeholder="+505 7777-7777" className="font-['Arimo',sans-serif] h-10" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button type="submit" className="flex-1 h-11 font-['Arimo',sans-serif] text-white" style={{ backgroundColor: theme.primaryColor }}>
                    {editingEmployeeId ? "Actualizar" : "Agregar"} Empleado
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowAddEmployeeModal(false)} className="flex-1 h-11 font-['Arimo',sans-serif]">
                    Cancelar
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: Ver Empleado */}
        {showViewEmployeeModal && selectedEmployee && (
          <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[650px] w-full shadow-2xl border border-gray-200">
              <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white rounded-t-[20px]">
                <div>
                  <h2 className="font-['Arimo',sans-serif] text-[20px] text-gray-800">👤 Perfil del Empleado</h2>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500 mt-1">{selectedEmployee.id}</p>
                </div>
                <button onClick={() => setShowViewEmployeeModal(false)} className="p-2 hover:bg-white rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <h3 className="font-['Arimo',sans-serif] text-[15px] text-blue-900 mb-3">Información Personal</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Nombre</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.name}</p></div>
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Email</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.email}</p></div>
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Teléfono</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.phone}</p></div>
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">F. Nacimiento</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.birthDate}</p></div>
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Documento</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.documentType}</p></div>
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">N° Documento</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.documentNumber}</p></div>
                    <div className="col-span-2"><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Dirección</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.address}</p></div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <h3 className="font-['Arimo',sans-serif] text-[15px] text-green-900 mb-3">Información Laboral</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Cargo</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.position}</p></div>
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">EPS</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.eps}</p></div>
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">F. Contratación</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.hireDate}</p></div>
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Salario</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">C$ {selectedEmployee.salary?.toLocaleString()}</p></div>
                  </div>
                </div>

                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <h3 className="font-['Arimo',sans-serif] text-[15px] text-red-800 mb-3">🚨 Contacto de Emergencia</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Nombre</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.emergencyContact || "No especificado"}</p></div>
                    <div><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Relación</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.emergencyRelationship || "No especificado"}</p></div>
                    <div className="col-span-2"><p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Teléfono</p><p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.emergencyPhone || "No especificado"}</p></div>
                  </div>
                </div>

                <Button onClick={() => setShowViewEmployeeModal(false)} className="w-full h-11 font-['Arimo',sans-serif]" variant="outline">Cerrar</Button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: Dar Acceso */}
        {showAccessModal && selectedEmployee && (
          <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
              <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-green-50 to-white rounded-t-[20px]">
                <h2 className="font-['Arimo',sans-serif] text-[20px] text-gray-800">🔐 Dar Acceso al Sistema</h2>
                <button onClick={() => setShowAccessModal(false)} className="p-2 hover:bg-white rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <form onSubmit={handleSubmitAccess} className="p-6 space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-['Arimo',sans-serif] text-[15px] text-blue-900 mb-2">📌 Empleado</h3>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-blue-900">{selectedEmployee.name}</p>
                  <p className="font-['Arimo',sans-serif] text-[13px] text-blue-700">{selectedEmployee.email}</p>
                </div>

                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Email de Acceso *</label>
                  <Input type="email" required value={accessFormData.email} onChange={(e) => setAccessFormData({ ...accessFormData, email: e.target.value })} placeholder="ejemplo@empresa.com" className="font-['Arimo',sans-serif] h-10" />
                </div>

                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Contraseña *</label>
                  <div className="flex gap-2">
                    <Input required type="text" value={accessFormData.password} onChange={(e) => setAccessFormData({ ...accessFormData, password: e.target.value })} placeholder="Generar automáticamente" className="font-['Arimo',sans-serif] h-10 flex-1" />
                    <Button type="button" onClick={handleGeneratePassword} variant="outline" className="font-['Arimo',sans-serif] h-10">
                      <RefreshCw className="w-4 h-4 mr-1" />Generar
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Rol del Usuario *</label>
                  <select required value={accessFormData.role} onChange={(e) => setAccessFormData({ ...accessFormData, role: e.target.value as "admin" | "asesor" })} className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]">
                    <option value="asesor">Asesor</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4" />Permisos: {accessFormData.role === "admin" ? "Administrador" : "Asesor"}
                  </h3>
                  <ul className="space-y-1">
                    {(accessFormData.role === "admin" ? getAdminPermissions() : getAsesorPermissions()).map((perm, index) => (
                      <li key={index} className="font-['Arimo',sans-serif] text-[13px] text-gray-600 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>{perm}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-3">
                  <Button type="submit" className="flex-1 h-11 font-['Arimo',sans-serif] text-white" style={{ backgroundColor: theme.primaryColor }}>
                    <UserPlus className="w-4 h-4 mr-2" />Registrar Usuario
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowAccessModal(false)} className="flex-1 h-11 font-['Arimo',sans-serif]">Cancelar</Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}