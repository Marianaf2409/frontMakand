import { useState } from "react";
import {
  Search,
  UserPlus,
  Edit,
  X,
  Save,
  Key,
  Shield,
  Users,
  CheckCircle,
  AlertCircle,
  Lock,
  Unlock,
  Eye,
  Trash2
} from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Employee {
  id: string;
  documentType: string;
  documentNumber: string;
  status: "Activo" | "Inactivo" | "Vacaciones";
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  eps: string;
  position: string;
  hasAccess: boolean;
  role?: "Administrador" | "Asesor" | null;
  username?: string;
  password?: string;
  active?: boolean;
  permissions?: string[];
}

// Empleados mock
const mockEmployees: Employee[] = [
  {
    id: "EMP-001",
    documentType: "Cédula",
    documentNumber: "1234567890",
    status: "Activo",
    firstName: "Carlos",
    lastName: "Rodríguez",
    email: "crodriguez@empresa.com",
    phone: "3001234567",
    eps: "Sanitas",
    position: "Gerente General",
    hasAccess: true,
    role: "Administrador",
    username: "crodriguez",
    password: "Admin2025*",
    active: true
  },
  {
    id: "EMP-002",
    documentType: "Cédula",
    documentNumber: "0987654321",
    status: "Activo",
    firstName: "María",
    lastName: "González",
    email: "mgonzalez@empresa.com",
    phone: "3109876543",
    eps: "Sura",
    position: "Jefe de Ventas",
    hasAccess: true,
    role: "Asesor",
    username: "mgonzalez",
    password: "Asesor123*",
    active: true,
    permissions: ["COM-002", "COM-011", "OPE-006"]
  },
  {
    id: "EMP-003",
    documentType: "Cédula",
    documentNumber: "1122334455",
    status: "Activo",
    firstName: "Juan",
    lastName: "Pérez",
    email: "jperez@empresa.com",
    phone: "3201122334",
    eps: "Compensar",
    position: "Asistente de Almacén",
    hasAccess: false,
    role: null
  }
];

// Permisos disponibles
const availablePermissions = [
  { id: "SEC-001", name: "Gestión de roles", module: "Seguridad" },
  { id: "SEC-005", name: "Consultar usuarios", module: "Seguridad" },
  { id: "INV-002", name: "Consultar categorías", module: "Inventario" },
  { id: "INV-006", name: "Consultar proveedores", module: "Inventario" },
  { id: "INV-013", name: "Consultar equipos", module: "Inventario" },
  { id: "COM-002", name: "Consultar clientes", module: "Comercial" },
  { id: "COM-006", name: "Consultar proyectos", module: "Comercial" },
  { id: "COM-011", name: "Crear pedidos", module: "Comercial" },
  { id: "OPE-001", name: "Programar mantenimiento", module: "Operativo" },
  { id: "OPE-002", name: "Registrar mantenimiento", module: "Operativo" },
  { id: "OPE-006", name: "Registrar abonos", module: "Operativo" },
  { id: "OPE-007", name: "Registrar pagos", module: "Operativo" }
];

const documentTypes = ["Cédula", "Cédula Extranjería", "Pasaporte", "NIT"];
const employeeStatuses = ["Activo", "Inactivo", "Vacaciones"];
const epsList = ["Sanitas", "Sura", "Compensar", "Salud Total", "Nueva EPS", "Famisanar", "Coomeva"];

export function GestionUsuarios() {
  const theme = useTheme();
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [searchTermEmployees, setSearchTermEmployees] = useState("");
  const [searchTermUsers, setSearchTermUsers] = useState("");
  const [activeTab, setActiveTab] = useState<"empleados" | "usuarios">("empleados");

  // Modales
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [showEditEmployeeModal, setShowEditEmployeeModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [generatedCredentials, setGeneratedCredentials] = useState({ username: "", password: "" });

  // Formulario de empleado
  const [employeeForm, setEmployeeForm] = useState<Partial<Employee>>({
    documentType: "Cédula",
    documentNumber: "",
    status: "Activo",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    eps: "",
    position: ""
  });

  // Formulario de acceso
  const [accessForm, setAccessForm] = useState({
    role: "Asesor" as "Administrador" | "Asesor",
    permissions: [] as string[]
  });

  const generateUsername = (firstName: string, lastName: string): string => {
    return (firstName.charAt(0) + lastName).toLowerCase();
  };

  const generatePassword = (): string => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const specialChars = "*#@$";
    let password = "";
    
    for (let i = 0; i < 6; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    password += specialChars.charAt(Math.floor(Math.random() * specialChars.length));
    password += Math.floor(Math.random() * 10);
    
    return password;
  };

  const filteredEmployees = employees.filter(emp => 
    emp.firstName.toLowerCase().includes(searchTermEmployees.toLowerCase()) ||
    emp.lastName.toLowerCase().includes(searchTermEmployees.toLowerCase()) ||
    emp.documentNumber.includes(searchTermEmployees) ||
    emp.position.toLowerCase().includes(searchTermEmployees.toLowerCase()) ||
    emp.id.toLowerCase().includes(searchTermEmployees.toLowerCase())
  );

  const usersWithAccess = employees.filter(emp => emp.hasAccess).filter(user =>
    user.firstName.toLowerCase().includes(searchTermUsers.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchTermUsers.toLowerCase()) ||
    user.documentNumber.includes(searchTermUsers) ||
    user.username?.toLowerCase().includes(searchTermUsers.toLowerCase())
  );

  const handleOpenAddEmployeeModal = () => {
    setEmployeeForm({
      documentType: "Cédula",
      documentNumber: "",
      status: "Activo",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      eps: "",
      position: ""
    });
    setShowAddEmployeeModal(true);
  };

  const handleAddEmployee = () => {
    if (!employeeForm.firstName || !employeeForm.lastName || !employeeForm.documentNumber || !employeeForm.position) {
      toast.error("Complete los campos obligatorios");
      return;
    }

    const newEmployee: Employee = {
      id: `EMP-${String(employees.length + 1).padStart(3, '0')}`,
      documentType: employeeForm.documentType || "Cédula",
      documentNumber: employeeForm.documentNumber || "",
      status: employeeForm.status as any || "Activo",
      firstName: employeeForm.firstName || "",
      lastName: employeeForm.lastName || "",
      email: employeeForm.email || "",
      phone: employeeForm.phone || "",
      eps: employeeForm.eps || "",
      position: employeeForm.position || "",
      hasAccess: false,
      role: null
    };

    setEmployees([...employees, newEmployee]);
    toast.success(`Empleado ${newEmployee.firstName} ${newEmployee.lastName} registrado`);
    setShowAddEmployeeModal(false);
  };

  const handleOpenEditEmployeeModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEmployeeForm({ ...employee });
    setShowEditEmployeeModal(true);
  };

  const handleEditEmployee = () => {
    if (!selectedEmployee) return;

    const updatedEmployees = employees.map(emp => {
      if (emp.id === selectedEmployee.id) {
        return { ...emp, ...employeeForm };
      }
      return emp;
    });

    setEmployees(updatedEmployees);
    toast.success(`Empleado actualizado`);
    setShowEditEmployeeModal(false);
    setSelectedEmployee(null);
  };

  const handleDeleteEmployee = (employeeId: string) => {
    if (window.confirm("¿Está seguro de eliminar este empleado?")) {
      setEmployees(employees.filter(emp => emp.id !== employeeId));
      toast.success("Empleado eliminado");
    }
  };

  const handleOpenDetailsModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowDetailsModal(true);
  };

  const handleOpenAccessModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setAccessForm({
      role: "Asesor",
      permissions: []
    });
    setShowAccessModal(true);
  };

  const handleGrantAccess = () => {
    if (!selectedEmployee) return;

    if (accessForm.role === "Asesor" && accessForm.permissions.length === 0) {
      toast.error("Debe asignar al menos un permiso al Asesor");
      return;
    }

    const username = generateUsername(selectedEmployee.firstName, selectedEmployee.lastName);
    const password = generatePassword();

    const updatedEmployees = employees.map(emp => {
      if (emp.id === selectedEmployee.id) {
        return {
          ...emp,
          hasAccess: true,
          role: accessForm.role,
          username: username,
          password: password,
          active: true,
          permissions: accessForm.role === "Asesor" ? accessForm.permissions : []
        };
      }
      return emp;
    });

    setEmployees(updatedEmployees);
    setGeneratedCredentials({ username, password });
    setShowAccessModal(false);
    setShowCredentialsModal(true);
    toast.success(`Acceso concedido como ${accessForm.role}`);
  };

  const handleToggleUserActive = (employeeId: string) => {
    const updatedEmployees = employees.map(emp => {
      if (emp.id === employeeId && emp.hasAccess) {
        const newActiveState = !emp.active;
        toast[newActiveState ? "success" : "warning"](
          newActiveState ? "Usuario activado" : "Usuario desactivado"
        );
        return { ...emp, active: newActiveState };
      }
      return emp;
    });
    setEmployees(updatedEmployees);
  };

  const handleOpenPermissionsModal = (employee: Employee) => {
    if (employee.role !== "Asesor") {
      toast.error("Solo se pueden editar permisos de Asesores");
      return;
    }
    setSelectedEmployee(employee);
    setAccessForm({
      ...accessForm,
      permissions: employee.permissions || []
    });
    setShowPermissionsModal(true);
  };

  const handleSavePermissions = () => {
    if (!selectedEmployee) return;

    if (accessForm.permissions.length === 0) {
      toast.error("Debe asignar al menos un permiso");
      return;
    }

    const updatedEmployees = employees.map(emp => {
      if (emp.id === selectedEmployee.id) {
        return { ...emp, permissions: accessForm.permissions };
      }
      return emp;
    });

    setEmployees(updatedEmployees);
    toast.success("Permisos actualizados");
    setShowPermissionsModal(false);
    setSelectedEmployee(null);
  };

  const handleOpenResetPassword = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowResetPasswordModal(true);
  };

  const handleResetPassword = () => {
    if (!selectedEmployee) return;

    const newPassword = generatePassword();

    const updatedEmployees = employees.map(emp => {
      if (emp.id === selectedEmployee.id) {
        return { ...emp, password: newPassword };
      }
      return emp;
    });

    setEmployees(updatedEmployees);
    setGeneratedCredentials({ 
      username: selectedEmployee.username || "", 
      password: newPassword 
    });
    
    toast.success("Contraseña restablecida");
    setShowResetPasswordModal(false);
    setShowCredentialsModal(true);
  };

  const togglePermission = (permissionId: string) => {
    if (accessForm.permissions.includes(permissionId)) {
      setAccessForm({
        ...accessForm,
        permissions: accessForm.permissions.filter(p => p !== permissionId)
      });
    } else {
      setAccessForm({
        ...accessForm,
        permissions: [...accessForm.permissions, permissionId]
      });
    }
  };

  const toggleAllModulePermissions = (module: string) => {
    const modulePerms = availablePermissions.filter(p => p.module === module).map(p => p.id);
    const allSelected = modulePerms.every(id => accessForm.permissions.includes(id));
    
    if (allSelected) {
      setAccessForm({
        ...accessForm,
        permissions: accessForm.permissions.filter(p => !modulePerms.includes(p))
      });
    } else {
      const newPerms = [...new Set([...accessForm.permissions, ...modulePerms])];
      setAccessForm({
        ...accessForm,
        permissions: newPerms
      });
    }
  };

  const permissionsByModule = availablePermissions.reduce((acc, perm) => {
    if (!acc[perm.module]) {
      acc[perm.module] = [];
    }
    acc[perm.module].push(perm);
    return acc;
  }, {} as Record<string, typeof availablePermissions>);

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Gestión de Usuarios
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Administre empleados y accesos al sistema
          </p>
        </div>
        <Button
          onClick={handleOpenAddEmployeeModal}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Registrar Empleado
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="empleados">
            Empleados
            <Badge className="ml-2 bg-gray-200 text-gray-700 border-0">{employees.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="usuarios">
            Usuarios con Acceso
            <Badge className="ml-2 bg-gray-200 text-gray-700 border-0">
              {usersWithAccess.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        {/* TAB: Empleados */}
        <TabsContent value="empleados" className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Buscar empleado..."
                value={searchTermEmployees}
                onChange={(e) => setSearchTermEmployees(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">ID</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Nombre</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Documento</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Cargo</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Estado</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Acceso</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {employee.id}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {employee.firstName} {employee.lastName}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-600">
                      {employee.documentNumber}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {employee.position}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={
                        employee.status === "Activo" ? "bg-green-100 text-green-700 border-0" :
                        employee.status === "Vacaciones" ? "bg-blue-100 text-blue-700 border-0" :
                        "bg-gray-200 text-gray-700 border-0"
                      }>
                        {employee.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      {employee.hasAccess ? (
                        <Badge className={employee.active ? "bg-green-100 text-green-700 border-0" : "bg-gray-300 text-gray-700 border-0"}>
                          {employee.active ? "Con Acceso" : "Inactivo"}
                        </Badge>
                      ) : (
                        <Badge className="bg-gray-200 text-gray-700 border-0">
                          Sin Acceso
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenDetailsModal(employee)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                          title="Ver Detalles"
                        >
                          <Eye className="w-4 h-4" style={{ color: theme.primaryColor }} />
                        </button>
                        <button
                          onClick={() => handleOpenEditEmployeeModal(employee)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        {!employee.hasAccess && (
                          <>
                            <button
                              onClick={() => handleOpenAccessModal(employee)}
                              className="p-1 hover:bg-gray-100 rounded transition-colors"
                              title="Dar Acceso"
                            >
                              <Shield className="w-4 h-4 text-green-600" />
                            </button>
                            <button
                              onClick={() => handleDeleteEmployee(employee.id)}
                              className="p-1 hover:bg-gray-100 rounded transition-colors"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredEmployees.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                  No se encontraron empleados
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* TAB: Usuarios */}
        <TabsContent value="usuarios" className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Buscar usuario..."
                value={searchTermUsers}
                onChange={(e) => setSearchTermUsers(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Nombre</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Cargo</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Rol</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Usuario</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Permisos</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Estado</th>
                  <th className="px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {usersWithAccess.map((user) => (
                  <tr key={user.id} className={`hover:bg-gray-50 ${!user.active ? 'opacity-50' : ''}`}>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-600">
                      {user.position}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={user.role === "Administrador" ? "bg-red-100 text-red-700 border-0" : "bg-blue-100 text-blue-700 border-0"}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-['Arimo',sans-serif] text-[14px] text-gray-900">
                      {user.username}
                    </td>
                    <td className="px-6 py-4">
                      {user.role === "Administrador" ? (
                        <Badge className="bg-green-100 text-green-700 border-0">
                          Completo
                        </Badge>
                      ) : (
                        <Badge className="bg-gray-200 text-gray-700 border-0">
                          {user.permissions?.length || 0}
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={user.active ? "bg-green-100 text-green-700 border-0" : "bg-gray-300 text-gray-700 border-0"}>
                        {user.active ? "Activo" : "Inactivo"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {user.role === "Asesor" && (
                          <>
                            <button
                              onClick={() => handleOpenPermissionsModal(user)}
                              className="p-1 hover:bg-gray-100 rounded transition-colors"
                              title="Editar Permisos"
                            >
                              <Edit className="w-4 h-4 text-blue-600" />
                            </button>
                            <button
                              onClick={() => handleOpenResetPassword(user)}
                              className="p-1 hover:bg-gray-100 rounded transition-colors"
                              title="Restablecer Contraseña"
                            >
                              <Key className="w-4 h-4 text-purple-600" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleToggleUserActive(user.id)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                          title={user.active ? "Desactivar" : "Activar"}
                        >
                          {user.active ? (
                            <Lock className="w-4 h-4 text-red-600" />
                          ) : (
                            <Unlock className="w-4 h-4 text-green-600" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {usersWithAccess.length === 0 && (
              <div className="text-center py-12">
                <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                  No hay usuarios con acceso
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* MODAL: Registrar/Editar Empleado */}
      {(showAddEmployeeModal || showEditEmployeeModal) && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[800px] w-full shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #fff5f2, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fff5f2' }}>
                  <UserPlus className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                    {showAddEmployeeModal ? "Registrar Empleado" : "Editar Empleado"}
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    Complete la información del empleado
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowAddEmployeeModal(false);
                  setShowEditEmployeeModal(false);
                  setSelectedEmployee(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Tipo de Documento *
                  </label>
                  <select
                    value={employeeForm.documentType}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, documentType: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                  >
                    {documentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Número de Documento *
                  </label>
                  <Input
                    value={employeeForm.documentNumber}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, documentNumber: e.target.value })}
                    placeholder="Número de documento"
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Nombre *
                  </label>
                  <Input
                    value={employeeForm.firstName}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, firstName: e.target.value })}
                    placeholder="Nombre"
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Apellido *
                  </label>
                  <Input
                    value={employeeForm.lastName}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, lastName: e.target.value })}
                    placeholder="Apellido"
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Email
                  </label>
                  <Input
                    type="email"
                    value={employeeForm.email}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                    placeholder="correo@empresa.com"
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Celular
                  </label>
                  <Input
                    value={employeeForm.phone}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                    placeholder="3001234567"
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    EPS
                  </label>
                  <select
                    value={employeeForm.eps}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, eps: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                  >
                    <option value="">Seleccione EPS</option>
                    {epsList.map(eps => (
                      <option key={eps} value={eps}>{eps}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Cargo *
                  </label>
                  <Input
                    value={employeeForm.position}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, position: e.target.value })}
                    placeholder="Cargo del empleado"
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Estado
                  </label>
                  <select
                    value={employeeForm.status}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, status: e.target.value as any })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                  >
                    {employeeStatuses.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddEmployeeModal(false);
                  setShowEditEmployeeModal(false);
                  setSelectedEmployee(null);
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={showAddEmployeeModal ? handleAddEmployee : handleEditEmployee}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                <Save className="w-4 h-4 mr-2" />
                {showAddEmployeeModal ? "Registrar" : "Guardar"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Ver Detalles */}
      {showDetailsModal && selectedEmployee && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[700px] w-full shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #e8f5e9, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                    Detalles del Empleado
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    {selectedEmployee.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedEmployee(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  Información Personal
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Nombre</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.firstName} {selectedEmployee.lastName}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Tipo de Documento</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.documentType}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Número de Documento</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.documentNumber}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Email</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.email || "N/A"}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Celular</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.phone || "N/A"}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">EPS</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.eps || "N/A"}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  Información Laboral
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Cargo</p>
                    <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.position}</p>
                  </div>
                  <div>
                    <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Estado</p>
                    <Badge className={
                      selectedEmployee.status === "Activo" ? "bg-green-100 text-green-700 border-0" :
                      selectedEmployee.status === "Vacaciones" ? "bg-blue-100 text-blue-700 border-0" :
                      "bg-gray-200 text-gray-700 border-0"
                    }>
                      {selectedEmployee.status}
                    </Badge>
                  </div>
                </div>
              </div>

              {selectedEmployee.hasAccess && (
                <div>
                  <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 mb-3 pb-2 border-b border-gray-200">
                    Acceso al Sistema
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Rol</p>
                      <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.role}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Usuario</p>
                      <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.username}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Estado</p>
                      <Badge className={selectedEmployee.active ? "bg-green-100 text-green-700 border-0" : "bg-gray-300 text-gray-700 border-0"}>
                        {selectedEmployee.active ? "Activo" : "Inactivo"}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedEmployee(null);
                }}
              >
                Cerrar
              </Button>
              <Button
                onClick={() => {
                  setShowDetailsModal(false);
                  handleOpenEditEmployeeModal(selectedEmployee);
                }}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Dar Acceso */}
      {showAccessModal && selectedEmployee && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[800px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #fff5f2, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fff5f2' }}>
                  <Shield className="w-5 h-5" style={{ color: theme.primaryColor }} />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                    Dar Acceso al Sistema
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    {selectedEmployee.firstName} {selectedEmployee.lastName} - {selectedEmployee.position}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAccessModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="font-['Arimo',sans-serif] text-[13px] text-blue-900">
                  <strong>Credenciales Autogeneradas:</strong> El usuario y contraseña se crearán automáticamente.
                </p>
              </div>

              <div>
                <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                  Rol de Acceso *
                </label>
                <select
                  value={accessForm.role}
                  onChange={(e) => setAccessForm({ ...accessForm, role: e.target.value as any })}
                  className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                >
                  <option value="Administrador">Administrador (Acceso Completo)</option>
                  <option value="Asesor">Asesor (Permisos Personalizados)</option>
                </select>
              </div>

              {accessForm.role === "Asesor" && (
                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-3">
                    Permisos * (Seleccione al menos uno)
                  </label>
                  <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 max-h-80 overflow-y-auto space-y-3">
                    {Object.keys(permissionsByModule).map((module) => {
                      const modulePerms = permissionsByModule[module];
                      const allSelected = modulePerms.every(p => accessForm.permissions.includes(p.id));
                      const someSelected = modulePerms.some(p => accessForm.permissions.includes(p.id));
                      
                      return (
                        <div key={module} className="bg-white rounded-lg p-3 border border-gray-200">
                          <label className="flex items-center gap-2 cursor-pointer mb-2 pb-2 border-b border-gray-100">
                            <input
                              type="checkbox"
                              checked={allSelected}
                              onChange={() => toggleAllModulePermissions(module)}
                              className="w-4 h-4 rounded border-gray-300"
                            />
                            <span className="font-['Arimo',sans-serif] font-medium text-[14px] text-gray-900">
                              {module} {someSelected && !allSelected && <span className="text-gray-500 text-[12px]">(parcial)</span>}
                            </span>
                          </label>
                          <div className="space-y-2 ml-6">
                            {modulePerms.map((perm) => (
                              <label key={perm.id} className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={accessForm.permissions.includes(perm.id)}
                                  onChange={() => togglePermission(perm.id)}
                                  className="w-4 h-4 rounded border-gray-300"
                                />
                                <span className="font-['Arimo',sans-serif] text-[13px] text-gray-700">
                                  {perm.name}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {accessForm.permissions.length > 0 && (
                    <p className="font-['Arimo',sans-serif] text-[12px] mt-2" style={{ color: theme.primaryColor }}>
                      {accessForm.permissions.length} permisos seleccionados
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => setShowAccessModal(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleGrantAccess}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Conceder Acceso
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Credenciales Generadas */}
      {showCredentialsModal && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[500px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #e8f5e9, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                    Credenciales Generadas
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    Guarde esta información
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <p className="font-['Arimo',sans-serif] text-[13px] text-yellow-900">
                    Entregue estas credenciales al usuario.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Usuario</p>
                  <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <p className="font-['Arimo',sans-serif] text-[16px] text-gray-900 font-medium">
                      {generatedCredentials.username}
                    </p>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCredentials.username);
                        toast.success("Copiado");
                      }}
                      className="text-[12px] hover:opacity-70"
                      style={{ color: theme.primaryColor }}
                    >
                      Copiar
                    </button>
                  </div>
                </div>

                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Contraseña</p>
                  <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <p className="font-['Arimo',sans-serif] text-[16px] text-gray-900 font-medium font-mono">
                      {generatedCredentials.password}
                    </p>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCredentials.password);
                        toast.success("Copiado");
                      }}
                      className="text-[12px] hover:opacity-70"
                      style={{ color: theme.primaryColor }}
                    >
                      Copiar
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                onClick={() => {
                  setShowCredentialsModal(false);
                  setSelectedEmployee(null);
                }}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                Entendido
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Editar Permisos */}
      {showPermissionsModal && selectedEmployee && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[800px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #e3f2fd, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Edit className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                    Editar Permisos
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    {selectedEmployee.firstName} {selectedEmployee.lastName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPermissionsModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 max-h-96 overflow-y-auto space-y-3">
                {Object.keys(permissionsByModule).map((module) => {
                  const modulePerms = permissionsByModule[module];
                  const allSelected = modulePerms.every(p => accessForm.permissions.includes(p.id));
                  const someSelected = modulePerms.some(p => accessForm.permissions.includes(p.id));
                  
                  return (
                    <div key={module} className="bg-white rounded-lg p-3 border border-gray-200">
                      <label className="flex items-center gap-2 cursor-pointer mb-2 pb-2 border-b border-gray-100">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={() => toggleAllModulePermissions(module)}
                          className="w-4 h-4 rounded border-gray-300"
                        />
                        <span className="font-['Arimo',sans-serif] font-medium text-[14px] text-gray-900">
                          {module} {someSelected && !allSelected && <span className="text-gray-500 text-[12px]">(parcial)</span>}
                        </span>
                      </label>
                      <div className="space-y-2 ml-6">
                        {modulePerms.map((perm) => (
                          <label key={perm.id} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={accessForm.permissions.includes(perm.id)}
                              onChange={() => togglePermission(perm.id)}
                              className="w-4 h-4 rounded border-gray-300"
                            />
                            <span className="font-['Arimo',sans-serif] text-[13px] text-gray-700">
                              {perm.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              {accessForm.permissions.length > 0 && (
                <p className="font-['Arimo',sans-serif] text-[12px] text-blue-600 mt-3">
                  {accessForm.permissions.length} permisos seleccionados
                </p>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => setShowPermissionsModal(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSavePermissions}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                <Save className="w-4 h-4 mr-2" />
                Guardar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Restablecer Contraseña */}
      {showResetPasswordModal && selectedEmployee && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[500px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between" style={{ background: 'linear-gradient(to right, #f3e5f5, white)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Key className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                    Restablecer Contraseña
                  </h2>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">
                    {selectedEmployee.firstName} {selectedEmployee.lastName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowResetPasswordModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <p className="font-['Arimo',sans-serif] text-[13px] text-purple-900">
                  Se generará automáticamente una nueva contraseña segura.
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="font-['Arimo',sans-serif] text-[13px] text-gray-900">
                  <strong>Usuario:</strong> {selectedEmployee.username}
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-[20px]">
              <Button
                variant="outline"
                onClick={() => setShowResetPasswordModal(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleResetPassword}
                className="bg-purple-600 text-white hover:bg-purple-700"
              >
                <Key className="w-4 h-4 mr-2" />
                Generar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
