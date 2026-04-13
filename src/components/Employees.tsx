import { useState } from "react";
import { Search, Plus, Mail, Phone, Edit, Trash2, Filter, X, Shield, CheckCircle, XCircle, Eye } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

// Definición de permisos por módulo
interface ModulePermissions {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

interface EmployeePermissions {
  stock: ModulePermissions;
  pedidos: ModulePermissions;
  clientes: ModulePermissions;
}

interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  hireDate: string;
  status: "active" | "inactive";
  role: "Empleado"; // SOLO ROL EMPLEADO
  permissions: EmployeePermissions;
}

// Permisos predefinidos para Empleado (Stock solo VER, Pedidos y Clientes crear/editar)
const EMPLOYEE_PERMISSIONS: EmployeePermissions = {
  stock: { view: true, create: false, edit: false, delete: false }, // SOLO VER
  pedidos: { view: true, create: true, edit: true, delete: false },
  clientes: { view: true, create: true, edit: true, delete: false },
};

// Plantilla de roles (solo Empleado disponible)
const ROLE_PERMISSIONS: Record<string, EmployeePermissions> = {
  Empleado: EMPLOYEE_PERMISSIONS,
};

const initialEmployees: Employee[] = [
  {
    id: "EMP-001",
    name: "Roberto Jiménez",
    email: "roberto.jimenez@equiporent.com",
    phone: "+34 600 111 222",
    hireDate: "15/01/2020",
    status: "active",
    role: "Empleado",
    permissions: EMPLOYEE_PERMISSIONS,
  },
  {
    id: "EMP-002",
    name: "Laura Martínez",
    email: "laura.martinez@equiporent.com",
    phone: "+34 600 222 333",
    hireDate: "10/03/2021",
    status: "active",
    role: "Empleado",
    permissions: EMPLOYEE_PERMISSIONS,
  },
  {
    id: "EMP-003",
    name: "Diego Fernández",
    email: "diego.fernandez@equiporent.com",
    phone: "+34 600 333 444",
    hireDate: "05/06/2022",
    status: "active",
    role: "Empleado",
    permissions: EMPLOYEE_PERMISSIONS,
  },
  {
    id: "EMP-004",
    name: "Carmen Ruiz",
    email: "carmen.ruiz@equiporent.com",
    phone: "+34 600 444 555",
    hireDate: "20/09/2021",
    status: "inactive",
    role: "Empleado",
    permissions: EMPLOYEE_PERMISSIONS,
  },
];

export function Employees() {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState("");
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [showModal, setShowModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    email: "",
    phone: "",
    hireDate: "",
    role: "Empleado" as Employee["role"],
  });

  const filteredEmployees = employees.filter(
    (employee) =>
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: Employee["status"]) => {
    const variants = {
      active: { label: "Activo", className: "bg-green-100 text-green-700" },
      inactive: { label: "Inactivo", className: "bg-gray-100 text-gray-700" },
    };
    const variant = variants[status];
    return (
      <Badge className={`${variant.className} rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
        {variant.label}
      </Badge>
    );
  };

  const getRoleBadge = (role: Employee["role"]) => {
    const colors: Record<string, string> = {
      Empleado: "bg-purple-100 text-purple-700 border-purple-200",
    };
    return (
      <Badge className={`${colors[role]} border rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
        {role}
      </Badge>
    );
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingEmployee) {
      // Editar empleado existente
      const updatedEmployee: Employee = {
        ...editingEmployee,
        name: newEmployee.name,
        email: newEmployee.email,
        phone: newEmployee.phone,
        hireDate: newEmployee.hireDate,
        role: newEmployee.role,
        permissions: EMPLOYEE_PERMISSIONS,
      };
      setEmployees(
        employees.map((emp) =>
          emp.id === editingEmployee.id ? updatedEmployee : emp
        )
      );
      toast.success("Empleado actualizado exitosamente");
    } else {
      // Agregar nuevo empleado
      const empId = `EMP-${String(employees.length + 1).padStart(3, "0")}`;
      const employee: Employee = {
        id: empId,
        name: newEmployee.name,
        email: newEmployee.email,
        phone: newEmployee.phone,
        hireDate: new Date(newEmployee.hireDate).toLocaleDateString("es-ES"),
        status: "active",
        role: newEmployee.role,
        permissions: EMPLOYEE_PERMISSIONS,
      };
      setEmployees([...employees, employee]);
      toast.success("Empleado agregado exitosamente");
    }
    
    setShowModal(false);
    setEditingEmployee(null);
    setNewEmployee({
      name: "",
      email: "",
      phone: "",
      hireDate: "",
      role: "Empleado",
    });
  };

  const handleDeleteEmployee = (id: string) => {
    if (confirm("¿Estás seguro de eliminar este empleado?")) {
      setEmployees(employees.filter((emp) => emp.id !== id));
      toast.success("Empleado eliminado exitosamente");
    }
  };

  const handleOpenPermissions = (employee: Employee) => {
    setEditingEmployee({ ...employee });
    setShowPermissionsModal(true);
  };

  const handleUpdatePermissions = () => {
    if (editingEmployee) {
      setEmployees(
        employees.map((emp) =>
          emp.id === editingEmployee.id ? editingEmployee : emp
        )
      );
      setShowPermissionsModal(false);
      setEditingEmployee(null);
      toast.success("Permisos actualizados exitosamente");
    }
  };

  const togglePermission = (module: keyof EmployeePermissions, action: keyof ModulePermissions) => {
    if (editingEmployee) {
      setEditingEmployee({
        ...editingEmployee,
        permissions: {
          ...editingEmployee.permissions,
          [module]: {
            ...editingEmployee.permissions[module],
            [action]: !editingEmployee.permissions[module][action],
          },
        },
      });
    }
  };

  const applyRoleTemplate = (role: Employee["role"]) => {
    if (editingEmployee) {
      setEditingEmployee({
        ...editingEmployee,
        role,
        permissions: EMPLOYEE_PERMISSIONS,
      });
    }
  };

  const modules = [
    { key: "stock" as keyof EmployeePermissions, label: "Stock" },
    { key: "pedidos" as keyof EmployeePermissions, label: "Pedidos" },
    { key: "clientes" as keyof EmployeePermissions, label: "Clientes" },
  ];

  const actions: { key: keyof ModulePermissions; label: string; icon: any }[] = [
    { key: "view", label: "Ver", icon: "👁️" },
    { key: "create", label: "Crear", icon: "➕" },
    { key: "edit", label: "Editar", icon: "✏️" },
    { key: "delete", label: "Eliminar", icon: "🗑️" },
  ];

  return (
    <div className="w-full">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="font-['Arimo',sans-serif] font-normal leading-[36px] text-[20px] md:text-[24px] text-gray-800 mb-2">
          Gestión de Empleados
        </h1>
        <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[14px] md:text-[16px] text-gray-500">
          Administra tu equipo de trabajo, roles y permisos
        </p>
      </div>

      {/* Actions Bar */}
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
          <div className="flex gap-3">
            <Button variant="outline" className="font-['Arimo',sans-serif]">
              <Filter className="w-4 h-4 mr-2" />
              Filtrar
            </Button>
            <Button
              className="font-['Arimo',sans-serif] text-white"
              style={{ backgroundColor: theme.primaryColor }}
              onClick={() => setShowModal(true)}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = theme.primaryHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = theme.primaryColor;
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar Empleado
            </Button>
          </div>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-[14px] border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    ID
                  </p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Nombre
                  </p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Rol / Permisos
                  </p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Contacto
                  </p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Estado
                  </p>
                </th>
                <th className="px-6 py-4 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Acciones
                  </p>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee) => (
                <tr key={employee.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                      {employee.id}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                      {employee.name}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-2">
                      {getRoleBadge(employee.role)}
                      <button
                        onClick={() => handleOpenPermissions(employee)}
                        className="flex items-center gap-1 text-[12px] font-['Arimo',sans-serif] text-blue-600 hover:text-blue-700"
                      >
                        <Shield className="w-3 h-3" />
                        Gestionar Permisos
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Mail className="w-3 h-3 text-gray-400" />
                        <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-600">
                          {employee.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3 h-3 text-gray-400" />
                        <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-600">
                          {employee.phone}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(employee.status)}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setSelectedEmployee(employee);
                          setShowDetailModal(true);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button 
                        onClick={() => {
                          setEditingEmployee(employee);
                          setNewEmployee({
                            name: employee.name,
                            email: employee.email,
                            phone: employee.phone,
                            hireDate: employee.hireDate,
                            role: employee.role,
                          });
                          setShowModal(true);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteEmployee(employee.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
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
      </div>

      {/* Add Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white bg-opacity-90 z-50 flex items-center justify-center p-4 md:p-8">
          <div className="bg-white rounded-[14px] max-w-[600px] w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-800">
                {editingEmployee ? "Editar Empleado" : "Agregar Nuevo Empleado"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="p-6 space-y-4">
              <div>
                <label className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 block mb-2">
                  Nombre Completo *
                </label>
                <Input
                  required
                  value={newEmployee.name}
                  onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                  placeholder="Ej: Juan Pérez"
                  className="font-['Arimo',sans-serif]"
                />
              </div>

              <div>
                <label className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 block mb-2">
                  Email *
                </label>
                <Input
                  type="email"
                  required
                  value={newEmployee.email}
                  onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                  placeholder="ejemplo@equiporent.com"
                  className="font-['Arimo',sans-serif]"
                />
              </div>

              <div>
                <label className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 block mb-2">
                  Teléfono *
                </label>
                <Input
                  required
                  value={newEmployee.phone}
                  onChange={(e) => setNewEmployee({ ...newEmployee, phone: e.target.value })}
                  placeholder="+34 600 000 000"
                  className="font-['Arimo',sans-serif]"
                />
              </div>

              {editingEmployee && (
                <div>
                  <label className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 block mb-2">
                    Estado *
                  </label>
                  <select
                    required
                    value={editingEmployee.status || "active"}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, status: e.target.value as "active" | "inactive" })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]"
                  >
                    <option value="active">Activo</option>
                    <option value="inactive">Inactivo</option>
                  </select>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button
                  type="submit"
                  className="flex-1 h-[48px] font-['Arimo',sans-serif] text-white"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  {editingEmployee ? "Guardar Cambios" : "Agregar Empleado"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                  className="flex-1 h-[48px] font-['Arimo',sans-serif]"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Permissions Management Modal */}
      {showPermissionsModal && editingEmployee && (
        <div className="fixed inset-0 bg-white bg-opacity-90 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[14px] max-w-[900px] w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <div>
                <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-800">
                  Gestionar Permisos - {editingEmployee.name}
                </h2>
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500 mt-1">
                  Define qué puede hacer este empleado en cada módulo del sistema
                </p>
              </div>
              <button
                onClick={() => {
                  setShowPermissionsModal(false);
                  setEditingEmployee(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="p-6">
              {/* Role Templates */}
              <div className="mb-6">
                <label className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 block mb-3">
                  Plantillas de Rol (Aplicar permisos predefinidos)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.keys(ROLE_PERMISSIONS).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => applyRoleTemplate(role as Employee["role"])}
                      className={`p-3 border-2 rounded-lg font-['Arimo',sans-serif] text-[13px] transition-all ${
                        editingEmployee.role === role
                          ? "border-[#FF6B35] bg-orange-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* Permissions Grid */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">
                        <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700">
                          Módulo
                        </p>
                      </th>
                      {actions.map((action) => (
                        <th key={action.key} className="px-4 py-3 text-center">
                          <p className="font-['Arimo',sans-serif] text-[13px] text-gray-700">
                            {action.icon} {action.label}
                          </p>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modules.map((module) => (
                      <tr key={module.key} className="border-t border-gray-100">
                        <td className="px-4 py-4">
                          <p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">
                            {module.label}
                          </p>
                        </td>
                        {actions.map((action) => (
                          <td key={action.key} className="px-4 py-4 text-center">
                            <button
                              type="button"
                              onClick={() => togglePermission(module.key, action.key)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                                editingEmployee.permissions[module.key][action.key]
                                  ? "bg-green-100 hover:bg-green-200"
                                  : "bg-red-100 hover:bg-red-200"
                              }`}
                            >
                              {editingEmployee.permissions[module.key][action.key] ? (
                                <CheckCircle className="w-5 h-5 text-green-700" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-700" />
                              )}
                            </button>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Actions */}
              <div className="flex gap-4 mt-6">
                <Button
                  type="button"
                  onClick={handleUpdatePermissions}
                  className="flex-1 h-[48px] font-['Arimo',sans-serif] text-white"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Guardar Permisos
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowPermissionsModal(false);
                    setEditingEmployee(null);
                  }}
                  className="flex-1 h-[48px] font-['Arimo',sans-serif]"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Employee Detail Modal */}
      {showDetailModal && selectedEmployee && (
        <div className="fixed inset-0 bg-white bg-opacity-90 z-50 flex items-center justify-center p-4 md:p-8">
          <div className="bg-white rounded-[14px] max-w-[600px] w-full shadow-2xl border border-gray-200">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-800">
                Detalle del Empleado
              </h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-500">ID:</span>
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.id}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-500">Nombre:</span>
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-500">Email:</span>
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-500">Teléfono:</span>
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.phone}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-500">Fecha de Ingreso:</span>
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{selectedEmployee.hireDate}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-500">Rol:</span>
                {getRoleBadge(selectedEmployee.role)}
              </div>
              <div className="flex justify-between items-center">
                <span className="font-['Arimo',sans-serif] text-[14px] text-gray-500">Estado:</span>
                {getStatusBadge(selectedEmployee.status)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}