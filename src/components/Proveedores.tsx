import { useState } from "react";
import { Search, Plus, Edit, X, Users, Eye, Trash2 } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Supplier {
  id: string;
  documentNumber: string;
  status: "activo" | "inactivo";
  name: string;
  documentType: string;
  address: string;
  phone: string;
  email: string;
  department: string;
  city: string;
}

const colombiaDepartments = {
  "Amazonas": ["Leticia", "Puerto Nariño"],
  "Antioquia": ["Medellín", "Bello", "Itagüí", "Envigado", "Apartadó", "Turbo", "Rionegro"],
  "Arauca": ["Arauca", "Arauquita", "Saravena", "Fortul"],
  "Atlántico": ["Barranquilla", "Soledad", "Malambo", "Sabanagrande", "Puerto Colombia"],
  "Bolívar": ["Cartagena", "Magangué", "Turbaco", "Arjona", "El Carmen de Bolívar"],
  "Boyacá": ["Tunja", "Duitama", "Sogamoso", "Chiquinquirá", "Paipa"],
  "Caldas": ["Manizales", "Villamaría", "Chinchiná", "La Dorada", "Riosucio"],
  "Caquetá": ["Florencia", "San Vicente del Caguán", "Puerto Rico", "El Doncello"],
  "Casanare": ["Yopal", "Aguazul", "Villanueva", "Monterrey", "Tauramena"],
  "Cauca": ["Popayán", "Santander de Quilichao", "Puerto Tejada", "Patía"],
  "Cesar": ["Valledupar", "Aguachica", "Bosconia", "Codazzi", "La Paz"],
  "Chocó": ["Quibdó", "Istmina", "Condoto", "Acandí", "Bahía Solano"],
  "Córdoba": ["Montería", "Cereté", "Lorica", "Sahagún", "Montelíbano"],
  "Cundinamarca": ["Bogotá", "Soacha", "Facatativá", "Chía", "Zipaquirá", "Fusagasugá", "Girardot"],
  "Guainía": ["Inírida", "Barranco Minas"],
  "Guaviare": ["San José del Guaviare", "Calamar", "El Retorno"],
  "Huila": ["Neiva", "Pitalito", "Garzón", "La Plata", "Campoalegre"],
  "La Guajira": ["Riohacha", "Maicao", "Uribia", "Manaure", "Fonseca"],
  "Magdalena": ["Santa Marta", "Ciénaga", "Fundación", "Plato", "El Banco"],
  "Meta": ["Villavicencio", "Acacías", "Granada", "San Martín", "Puerto López"],
  "Nariño": ["Pasto", "Tumaco", "Ipiales", "Túquerres", "Samaniego"],
  "Norte de Santander": ["Cúcuta", "Ocaña", "Pamplona", "Villa del Rosario", "Los Patios"],
  "Putumayo": ["Mocoa", "Puerto Asís", "Sibundoy", "Orito", "Valle del Guamuez"],
  "Quindío": ["Armenia", "Calarcá", "Montenegro", "La Tebaida", "Quimbaya"],
  "Risaralda": ["Pereira", "Dosquebradas", "Santa Rosa de Cabal", "La Virginia"],
  "San Andrés y Providencia": ["San Andrés", "Providencia"],
  "Santander": ["Bucaramanga", "Floridablanca", "Girón", "Piedecuesta", "Barrancabermeja"],
  "Sucre": ["Sincelejo", "Corozal", "San Marcos", "Sampués", "Tolú"],
  "Tolima": ["Ibagué", "Espinal", "Melgar", "Honda", "Chaparral"],
  "Valle del Cauca": ["Cali", "Palmira", "Buenaventura", "Tuluá", "Cartago", "Buga", "Jamundí"],
  "Vaupés": ["Mitú", "Carurú"],
  "Vichada": ["Puerto Carreño", "La Primavera", "Cumaribo"]
};

const mockSuppliers: Supplier[] = [
  {
    id: "SUP-001",
    documentNumber: "900123456-7",
    status: "activo",
    name: "Maquinaria y Equipos Ltda",
    documentType: "NIT",
    address: "Calle 100 #15-20",
    phone: "3001234567",
    email: "ventas@maquinaria.com.co",
    department: "Cundinamarca",
    city: "Bogotá"
  },
  {
    id: "SUP-002",
    documentNumber: "900654321-2",
    status: "activo",
    name: "Herramientas del Norte S.A.S",
    documentType: "NIT",
    address: "Carrera 45 #80-30",
    phone: "3109876543",
    email: "info@herramientasnorte.com",
    department: "Antioquia",
    city: "Medellín"
  },
  {
    id: "SUP-003",
    documentNumber: "900555666-1",
    status: "activo",
    name: "Suministros Industriales del Valle",
    documentType: "NIT",
    address: "Avenida 5N #25-10",
    phone: "3205555555",
    email: "contacto@suministrosvalle.com",
    department: "Valle del Cauca",
    city: "Cali"
  },
  {
    id: "SUP-004",
    documentNumber: "1234567890",
    status: "inactivo",
    name: "Importadora García",
    documentType: "Cédula de Ciudadanía",
    address: "Calle 30 #50-15",
    phone: "3151234567",
    email: "garcia@importaciones.com",
    department: "Santander",
    city: "Bucaramanga"
  }
];

export function Proveedores() {
  const theme = useTheme();
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<{supplier: Supplier, newStatus: "activo" | "inactivo"} | null>(null);

  const [formData, setFormData] = useState({
    documentType: "NIT",
    documentNumber: "",
    status: "activo" as "activo" | "inactivo",
    name: "",
    address: "",
    phone: "",
    email: "",
    department: "Cundinamarca",
    city: "Bogotá"
  });

  const [availableCities, setAvailableCities] = useState<string[]>(colombiaDepartments["Cundinamarca"]);

  const filteredSuppliers = suppliers.filter(sup => 
    sup.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sup.documentNumber.includes(searchTerm) ||
    sup.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (supplier?: Supplier) => {
    if (supplier) {
      setEditingSupplier(supplier);
      setFormData({
        documentType: supplier.documentType,
        documentNumber: supplier.documentNumber,
        status: supplier.status,
        name: supplier.name,
        address: supplier.address,
        phone: supplier.phone,
        email: supplier.email,
        department: supplier.department,
        city: supplier.city
      });
      setAvailableCities(colombiaDepartments[supplier.department] || []);
    } else {
      setEditingSupplier(null);
      setFormData({
        documentType: "NIT",
        documentNumber: "",
        status: "activo",
        name: "",
        address: "",
        phone: "",
        email: "",
        department: "Cundinamarca",
        city: "Bogotá"
      });
      setAvailableCities(colombiaDepartments["Cundinamarca"]);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingSupplier(null);
  };

  const handleDepartmentChange = (department: string) => {
    const cities = colombiaDepartments[department] || [];
    setAvailableCities(cities);
    setFormData({
      ...formData,
      department,
      city: cities[0] || ""
    });
  };

  const handleSave = () => {
    if (!formData.name || !formData.documentNumber || !formData.phone || !formData.email || !formData.address) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    if (editingSupplier) {
      setSuppliers(suppliers.map(sup =>
        sup.id === editingSupplier.id
          ? { ...sup, ...formData }
          : sup
      ));
      toast.success("Proveedor actualizado exitosamente");
    } else {
      const newSupplier: Supplier = {
        id: `SUP-${String(suppliers.length + 1).padStart(3, '0')}`,
        ...formData
      };
      setSuppliers([...suppliers, newSupplier]);
      toast.success("Proveedor registrado exitosamente");
    }

    handleCloseModal();
  };

  const handleViewDetails = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setShowDetailsModal(true);
  };

  const handleStatusToggle = (supplier: Supplier) => {
    const newStatus = supplier.status === "activo" ? "inactivo" : "activo";
    setPendingStatusChange({ supplier, newStatus });
    setShowStatusModal(true);
  };

  const confirmStatusChange = () => {
    if (pendingStatusChange) {
      setSuppliers(suppliers.map(sup =>
        sup.id === pendingStatusChange.supplier.id
          ? { ...sup, status: pendingStatusChange.newStatus }
          : sup
      ));
      toast.success(`Estado cambiado a ${pendingStatusChange.newStatus}`);
    }
    setShowStatusModal(false);
    setPendingStatusChange(null);
  };

  const handleDeleteClick = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedSupplier) {
      setSuppliers(suppliers.filter(sup => sup.id !== selectedSupplier.id));
      toast.success("Proveedor eliminado exitosamente");
    }
    setShowDeleteModal(false);
    setSelectedSupplier(null);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Arimo',sans-serif] font-normal text-[28px] text-gray-900">
            Proveedores
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Gestión de proveedores y contactos
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal()}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Proveedor
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar proveedor por ID, nombre o documento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Número de Documento</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Nombre del Proveedor</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {supplier.id}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {supplier.documentNumber}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fff5f2' }}
                      >
                        <Users className="w-4 h-4" style={{ color: theme.primaryColor }} />
                      </div>
                      <span className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {supplier.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={supplier.status === "activo"}
                        onCheckedChange={() => handleStatusToggle(supplier)}
                      />
                      <span className="font-['Arimo',sans-serif] text-[13px] md:text-[14px] text-gray-700">
                        {supplier.status === "activo" ? "Activo" : "Inactivo"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetails(supplier)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal(supplier)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(supplier)}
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

        {filteredSuppliers.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron proveedores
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
                {editingSupplier ? "Editar Proveedor" : "Nuevo Proveedor"}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Tipo de Documento *
                  </label>
                  <select
                    value={formData.documentType}
                    onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                  >
                    <option value="NIT">NIT</option>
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
                    placeholder="Ej: 900123456-7"
                    className="border-gray-200"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Nombre del Proveedor *
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej: Maquinaria y Equipos Ltda"
                    className="border-gray-200"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Dirección del Proveedor *
                  </label>
                  <Input
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Ej: Calle 100 #15-20"
                    className="border-gray-200"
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
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Dirección de Email *
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Ej: contacto@proveedor.com"
                    className="border-gray-200"
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Departamento *
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                  >
                    {Object.keys(colombiaDepartments).map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Ciudad *
                  </label>
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white font-['Arimo',sans-serif] text-[14px]"
                  >
                    {availableCities.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white/95">
              <Button variant="outline" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white hover:opacity-90"
              >
                {editingSupplier ? "Actualizar" : "Registrar"} Proveedor
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedSupplier && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles del Proveedor - {selectedSupplier.id}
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
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedSupplier.name}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Estado</p>
                  <Badge className={selectedSupplier.status === "activo" ? "bg-green-100 text-green-700 border-0" : "bg-red-100 text-red-700 border-0"}>
                    {selectedSupplier.status === "activo" ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Tipo de Documento</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedSupplier.documentType}</p>
                </div>
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Número de Documento</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedSupplier.documentNumber}</p>
                </div>
                <div className="col-span-2">
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Dirección</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedSupplier.address}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Departamento</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedSupplier.department}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Ciudad</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedSupplier.city}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Teléfono</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedSupplier.phone}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Email</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedSupplier.email}</p>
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
                ¿Deseas cambiar el estado del proveedor <strong>{pendingStatusChange.supplier.name}</strong> a <strong>{pendingStatusChange.newStatus}</strong>?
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
      {showDeleteModal && selectedSupplier && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar eliminación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas eliminar el proveedor <strong>{selectedSupplier.name}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedSupplier(null);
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
