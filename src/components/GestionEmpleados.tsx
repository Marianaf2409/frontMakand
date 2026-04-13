import { useState } from "react";
import { Search, Plus, Edit, Eye, X, User, Trash2 } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Employee {
  id: string;
  documentType: string;
  documentNumber: string;
  status: "activo" | "inactivo";
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  eps: string;
  position: string;
}

const mockEmployees: Employee[] = [
  {
    id: "EMP-001",
    documentType: "Cédula de Ciudadanía",
    documentNumber: "1234567890",
    status: "activo",
    firstName: "Juan Carlos",
    lastName: "Pérez Gómez",
    email: "juan.perez@makand.com",
    phone: "3001234567",
    eps: "Sura",
    position: "Bodeguero",
  },
  {
    id: "EMP-002",
    documentType: "Cédula de Ciudadanía",
    documentNumber: "9876543210",
    status: "activo",
    firstName: "María Elena",
    lastName: "Rodríguez Silva",
    email: "maria.rodriguez@makand.com",
    phone: "3109876543",
    eps: "Salud Total",
    position: "Despachador",
  },
  {
    id: "EMP-003",
    documentType: "Cédula de Ciudadanía",
    documentNumber: "5555555555",
    status: "activo",
    firstName: "Pedro Antonio",
    lastName: "Martínez López",
    email: "pedro.martinez@makand.com",
    phone: "3205555555",
    eps: "Nueva EPS",
    position: "Conductor",
  },
  {
    id: "EMP-004",
    documentType: "Cédula de Extranjería",
    documentNumber: "CE-123456",
    status: "inactivo",
    firstName: "Ana Patricia",
    lastName: "Fernández Cruz",
    email: "ana.fernandez@makand.com",
    phone: "3151234567",
    eps: "Sura",
    position: "Bodeguero",
  }
];

export function GestionEmpleados() {
  const theme = useTheme();
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const [formData, setFormData] = useState({
    id: "",
    documentType: "Cédula de Ciudadanía",
    documentNumber: "",
    status: "activo" as "activo" | "inactivo",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    eps: "Sura",
    position: "Bodeguero",
  });

  const filteredEmployees = employees.filter(emp =>
    emp.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.documentNumber.includes(searchTerm) ||
    emp.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", employee?: Employee) => {
    setViewMode(mode);
    if (employee && mode === "edit") {
      setSelectedEmployee(employee);
      setFormData({
        id: employee.id,
        documentType: employee.documentType,
        documentNumber: employee.documentNumber,
        status: employee.status,
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        phone: employee.phone,
        eps: employee.eps,
        position: employee.position,
      });
    } else {
      setFormData({
        id: `EMP-${String(employees.length + 1).padStart(3, '0')}`,
        documentType: "Cédula de Ciudadanía",
        documentNumber: "",
        status: "activo",
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        eps: "Sura",
        position: "Bodeguero",
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedEmployee(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.documentNumber || !formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    const employeeData: Employee = {
      id: formData.id,
      documentType: formData.documentType,
      documentNumber: formData.documentNumber,
      status: formData.status,
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      eps: formData.eps,
      position: formData.position,
    };

    if (viewMode === "create") {
      setEmployees([...employees, employeeData]);
      toast.success("Empleado registrado exitosamente");
    } else if (viewMode === "edit" && selectedEmployee) {
      setEmployees(employees.map(emp => 
        emp.id === selectedEmployee.id ? employeeData : emp
      ));
      toast.success("Empleado actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleViewDetails = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowDetailsModal(true);
  };

  const handleDeleteClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedEmployee) {
      setEmployees(employees.filter(emp => emp.id !== selectedEmployee.id));
      toast.success("Empleado eliminado exitosamente");
    }
    setShowDeleteModal(false);
    setSelectedEmployee(null);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Gestión de Empleados
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Administra los empleados de la empresa
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Empleado
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID, número de documento, nombres o apellidos..."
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
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID del Empleado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Número de Documento</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Empleado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Cargo</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredEmployees.map((employee) => (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {employee.id}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {employee.documentNumber}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {employee.firstName} {employee.lastName}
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
                        {employee.position}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <Badge className={employee.status === "activo" ? "bg-green-100 text-green-700 border-0" : "bg-red-100 text-red-700 border-0"}>
                      {employee.status === "activo" ? "Activo" : "Inactivo"}
                    </Badge>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetails(employee)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal("edit", employee)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(employee)}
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

        {filteredEmployees.length === 0 && (
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron empleados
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
                {viewMode === "create" ? "Nuevo Empleado" : "Editar Empleado"}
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
                    Tipo de Documento *
                  </label>
                  <select
                    value={formData.documentType}
                    onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    required
                  >
                    <option value="Cédula de Ciudadanía">Cédula de Ciudadanía</option>
                    <option value="Cédula de Extranjería">Cédula de Extranjería</option>
                    <option value="Pasaporte">Pasaporte</option>
                  </select>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Número de Documento *
                  </label>
                  <Input
                    value={formData.documentNumber}
                    onChange={(e) => setFormData({ ...formData, documentNumber: e.target.value })}
                    placeholder="Ej: 1234567890"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Nombres *
                  </label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="Ej: Juan Carlos"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Apellidos *
                  </label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Ej: Pérez Gómez"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Email *
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Ej: empleado@makand.com"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Número de Celular *
                  </label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Ej: 3001234567"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    EPS *
                  </label>
                  <select
                    value={formData.eps}
                    onChange={(e) => setFormData({ ...formData, eps: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    required
                  >
                    <option value="Sura">Sura</option>
                    <option value="Salud Total">Salud Total</option>
                    <option value="Nueva EPS">Nueva EPS</option>
                    <option value="Compensar">Compensar</option>
                    <option value="Sanitas">Sanitas</option>
                  </select>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Estado *
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    required
                  >
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Cargo *
                  </label>
                  <select
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                    required
                  >
                    <option value="Bodeguero">Bodeguero</option>
                    <option value="Despachador">Despachador</option>
                    <option value="Conductor">Conductor</option>
                    <option value="Operador">Operador</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Administrador">Administrador</option>
                  </select>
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
                  {viewMode === "create" ? "Registrar" : "Actualizar"} Empleado
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Empleado - {selectedEmployee.id}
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
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID del Empleado</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.id}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Estado</p>
                  <Badge className={selectedEmployee.status === "activo" ? "bg-green-100 text-green-700 border-0" : "bg-red-100 text-red-700 border-0"}>
                    {selectedEmployee.status === "activo" ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Tipo de Documento</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.documentType}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Número de Documento</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.documentNumber}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Nombres</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.firstName}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Apellidos</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.lastName}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Email</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.email}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Número de Celular</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.phone}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">EPS</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.eps}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Cargo</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedEmployee.position}</p>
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar eliminación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas eliminar el empleado <strong>{selectedEmployee.firstName} {selectedEmployee.lastName}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedEmployee(null);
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