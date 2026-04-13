import { useState } from "react";
import { Search, Plus, Edit, X, ShoppingCart, Eye, Trash2, FileText, Ban, Download, Package } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";

interface Purchase {
  id: string;
  purchaseDate: string;
  equipmentName: string;
  supplier: string;
  invoicePhoto: string;
  status: "activo" | "anulado";
}

interface Insumo {
  id: string;
  nombre: string;
  cantidad: number;
  precio: number;
}

const mockPurchases: Purchase[] = [
  {
    id: "COM-001",
    purchaseDate: "2024-12-15",
    equipmentName: "Excavadora CAT 320D",
    supplier: "Maquinaria y Equipos Ltda",
    invoicePhoto: "https://images.unsplash.com/photo-1554224311-beee415c201f?w=800",
    status: "activo"
  },
  {
    id: "COM-002",
    purchaseDate: "2024-12-10",
    equipmentName: "Taladro Inalámbrico DeWalt",
    supplier: "Herramientas del Norte S.A.S",
    invoicePhoto: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800",
    status: "activo"
  },
  {
    id: "COM-003",
    purchaseDate: "2024-12-05",
    equipmentName: "Compresor de Aire Industrial",
    supplier: "Suministros Industriales del Valle",
    invoicePhoto: "https://images.unsplash.com/photo-1554224311-beee415c201f?w=800",
    status: "anulado"
  },
];

const mockInsumos: Insumo[] = [
  {
    id: "INS-001",
    nombre: "Aceite para Motor 20W-50",
    cantidad: 50,
    precio: 35000
  },
  {
    id: "INS-002",
    nombre: "Filtros de Aire",
    cantidad: 100,
    precio: 25000
  },
  {
    id: "INS-003",
    nombre: "Combustible Diesel",
    cantidad: 500,
    precio: 12000
  },
];

function ComprasTab() {
  const theme = useTheme();
  const [purchases, setPurchases] = useState<Purchase[]>(mockPurchases);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showAnularModal, setShowAnularModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  const [formData, setFormData] = useState({
    id: "",
    purchaseDate: new Date().toISOString().split('T')[0],
    equipmentName: "",
    supplier: "",
    invoicePhoto: "",
  });

  const filteredPurchases = purchases.filter(purchase =>
    purchase.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    purchase.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    purchase.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", purchase?: Purchase) => {
    setViewMode(mode);
    if (purchase && mode === "edit") {
      setSelectedPurchase(purchase);
      setFormData({
        id: purchase.id,
        purchaseDate: purchase.purchaseDate,
        equipmentName: purchase.equipmentName,
        supplier: purchase.supplier,
        invoicePhoto: purchase.invoicePhoto,
      });
      setImagePreview(purchase.invoicePhoto);
    } else {
      setFormData({
        id: `COM-${String(purchases.length + 1).padStart(3, '0')}`,
        purchaseDate: new Date().toISOString().split('T')[0],
        equipmentName: "",
        supplier: "",
        invoicePhoto: "",
      });
      setImagePreview("");
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPurchase(null);
    setImagePreview("");
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setFormData({ ...formData, invoicePhoto: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.equipmentName || !formData.supplier || !formData.purchaseDate) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    const purchaseData: Purchase = {
      id: formData.id,
      purchaseDate: formData.purchaseDate,
      equipmentName: formData.equipmentName,
      supplier: formData.supplier,
      invoicePhoto: formData.invoicePhoto,
      status: selectedPurchase?.status || "activo",
    };

    if (viewMode === "create") {
      setPurchases([...purchases, purchaseData]);
      toast.success("Compra registrada exitosamente");
    } else if (viewMode === "edit" && selectedPurchase) {
      setPurchases(purchases.map(p => 
        p.id === selectedPurchase.id ? purchaseData : p
      ));
      toast.success("Compra actualizada exitosamente");
    }
    
    handleCloseModal();
  };

  const handleViewDetails = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setShowDetailsModal(true);
  };

  const handleAnularClick = (purchase: Purchase) => {
    if (purchase.status === "anulado") {
      toast.info("Esta compra ya está anulada");
      return;
    }
    setSelectedPurchase(purchase);
    setShowAnularModal(true);
  };

  const confirmAnular = () => {
    if (selectedPurchase) {
      setPurchases(purchases.map(p =>
        p.id === selectedPurchase.id ? { ...p, status: "anulado" } : p
      ));
      toast.success("Compra anulada exitosamente");
    }
    setShowAnularModal(false);
    setSelectedPurchase(null);
  };

  const handleExportPDF = (purchase: Purchase) => {
    toast.success(`Exportando compra ${purchase.id} a PDF...`);
    // Aquí iría la lógica real de exportación a PDF
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-['Arimo',sans-serif] font-normal text-[24px] text-gray-900">
            Gestión de Compras
          </h2>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Administra las compras de maquinaria y equipos
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Compra
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID, equipo o proveedor..."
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
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Fecha</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Equipo</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Proveedor</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Estado</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPurchases.map((purchase) => (
                <tr 
                  key={purchase.id} 
                  className={`hover:bg-gray-50 ${purchase.status === "anulado" ? "opacity-50" : ""}`}
                >
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {purchase.id}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {new Date(purchase.purchaseDate).toLocaleDateString('es-CO')}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fff5f2' }}
                      >
                        <ShoppingCart className="w-4 h-4" style={{ color: theme.primaryColor }} />
                      </div>
                      <span className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {purchase.equipmentName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {purchase.supplier}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <Badge className={purchase.status === "activo" ? "bg-green-100 text-green-700 border-0" : "bg-red-100 text-red-700 border-0"}>
                      {purchase.status === "activo" ? "Activo" : "Anulado"}
                    </Badge>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewDetails(purchase)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      {purchase.status === "activo" && (
                        <>
                          <button
                            onClick={() => handleAnularClick(purchase)}
                            className="p-1 hover:bg-gray-100 rounded"
                            title="Anular compra"
                          >
                            <Ban className="w-4 h-4 text-orange-600" />
                          </button>
                          <button
                            onClick={() => handleOpenModal("edit", purchase)}
                            className="p-1 hover:bg-gray-100 rounded"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4 text-blue-600" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleExportPDF(purchase)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Exportar a PDF"
                      >
                        <Download className="w-4 h-4 text-blue-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredPurchases.length === 0 && (
          <div className="text-center py-12">
            <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron compras
            </p>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedPurchase && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                Detalles de Compra - {selectedPurchase.id}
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
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">ID</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedPurchase.id}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Estado</p>
                  <Badge className={selectedPurchase.status === "activo" ? "bg-green-100 text-green-700 border-0" : "bg-red-100 text-red-700 border-0"}>
                    {selectedPurchase.status === "activo" ? "Activo" : "Anulado"}
                  </Badge>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Fecha</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">
                    {new Date(selectedPurchase.purchaseDate).toLocaleDateString('es-CO')}
                  </p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Equipo</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedPurchase.equipmentName}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Proveedor</p>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-900">{selectedPurchase.supplier}</p>
                </div>
                <div>
                  <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500">Factura</p>
                  <a href={selectedPurchase.invoicePhoto} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    Ver Factura
                  </a>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowDetailsModal(false)}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Anular Confirmation Modal */}
      {showAnularModal && selectedPurchase && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar anulación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas anular la compra <strong>{selectedPurchase.id}</strong>? No se podrá editar ni eliminar después de anularla.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowAnularModal(false);
                    setSelectedPurchase(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={confirmAnular}
                  className="bg-orange-600 text-white hover:bg-orange-700"
                >
                  Anular
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {viewMode === "create" ? "Registrar Compra" : "Editar Compra"}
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
                <div className="md:col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Nombre del Equipo *
                  </label>
                  <Input
                    value={formData.equipmentName}
                    onChange={(e) => setFormData({ ...formData, equipmentName: e.target.value })}
                    placeholder="Ej: Excavadora CAT 320D"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Fecha de Compra *
                  </label>
                  <Input
                    type="date"
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Proveedor *
                  </label>
                  <Input
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    placeholder="Ej: Maquinaria y Equipos Ltda"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Factura *
                  </label>
                  <div className="relative">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="border-gray-200"
                      required
                    />
                    {imagePreview && (
                      <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center bg-black/50">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="max-w-full max-h-full"
                        />
                      </div>
                    )}
                  </div>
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
    </div>
  );
}

function InsumosTab() {
  const theme = useTheme();
  const [insumos, setInsumos] = useState<Insumo[]>(mockInsumos);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [viewMode, setViewMode] = useState<"create" | "edit">("create");
  const [selectedInsumo, setSelectedInsumo] = useState<Insumo | null>(null);

  const [formData, setFormData] = useState({
    id: "",
    nombre: "",
    cantidad: "",
    precio: "",
  });

  const filteredInsumos = insumos.filter(ins =>
    ins.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ins.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (mode: "create" | "edit", insumo?: Insumo) => {
    setViewMode(mode);
    if (insumo && mode === "edit") {
      setSelectedInsumo(insumo);
      setFormData({
        id: insumo.id,
        nombre: insumo.nombre,
        cantidad: insumo.cantidad.toString(),
        precio: insumo.precio.toString(),
      });
    } else {
      setFormData({
        id: `INS-${String(insumos.length + 1).padStart(3, '0')}`,
        nombre: "",
        cantidad: "",
        precio: "",
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedInsumo(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nombre || !formData.cantidad || !formData.precio) {
      toast.error("Por favor complete todos los campos requeridos");
      return;
    }

    const insumoData: Insumo = {
      id: formData.id,
      nombre: formData.nombre,
      cantidad: parseFloat(formData.cantidad),
      precio: parseFloat(formData.precio),
    };

    if (viewMode === "create") {
      setInsumos([...insumos, insumoData]);
      toast.success("Insumo registrado exitosamente");
    } else if (viewMode === "edit" && selectedInsumo) {
      setInsumos(insumos.map(ins => 
        ins.id === selectedInsumo.id ? insumoData : ins
      ));
      toast.success("Insumo actualizado exitosamente");
    }
    
    handleCloseModal();
  };

  const handleDeleteClick = (insumo: Insumo) => {
    setSelectedInsumo(insumo);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedInsumo) {
      setInsumos(insumos.filter(ins => ins.id !== selectedInsumo.id));
      toast.success("Insumo eliminado exitosamente");
    }
    setShowDeleteModal(false);
    setSelectedInsumo(null);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-['Arimo',sans-serif] font-normal text-[24px] text-gray-900">
            Gestión de Insumos
          </h2>
          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mt-1">
            Administra los insumos y materiales
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal("create")}
          style={{ backgroundColor: theme.primaryColor }}
          className="text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Insumo
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar por ID o nombre de insumo..."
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
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">ID Insumo</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Nombre Insumo</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Cantidad Insumo</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Precio Insumo</th>
                <th className="px-4 md:px-6 py-3 text-left font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredInsumos.map((insumo) => (
                <tr key={insumo.id} className="hover:bg-gray-50">
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {insumo.id}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fff5f2' }}
                      >
                        <Package className="w-4 h-4" style={{ color: theme.primaryColor }} />
                      </div>
                      <span className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                        {insumo.nombre}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    {insumo.cantidad}
                  </td>
                  <td className="px-4 md:px-6 py-4 font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px] text-gray-900">
                    ${insumo.precio.toLocaleString('es-CO')}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenModal("edit", insumo)}
                        className="p-1 hover:bg-gray-100 rounded"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(insumo)}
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

        {filteredInsumos.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
              No se encontraron insumos
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-2xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px] text-gray-900">
                {viewMode === "create" ? "Registrar Insumo" : "Editar Insumo"}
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
                <div className="md:col-span-2">
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Nombre del Insumo *
                  </label>
                  <Input
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej: Aceite para Motor 20W-50"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Cantidad *
                  </label>
                  <Input
                    type="number"
                    value={formData.cantidad}
                    onChange={(e) => setFormData({ ...formData, cantidad: e.target.value })}
                    placeholder="Ej: 50"
                    className="border-gray-200"
                    required
                  />
                </div>

                <div>
                  <label className="block font-['Arimo',sans-serif] font-normal text-[14px] text-gray-700 mb-2">
                    Precio *
                  </label>
                  <Input
                    type="number"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                    placeholder="Ej: 35000"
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedInsumo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="font-['Arimo',sans-serif] text-[18px] font-bold text-gray-900 mb-4">
                Confirmar eliminación
              </h3>
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-700 mb-6">
                ¿Estás seguro de que deseas eliminar el insumo <strong>{selectedInsumo.nombre}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedInsumo(null);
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

export function Compras() {
  const [activeTab, setActiveTab] = useState("compras");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-['Arimo',sans-serif] font-bold text-gray-900">
          Gestión de Compras e Insumos
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Administra las compras y el inventario de insumos
        </p>
      </div>

      {/* Tabs horizontales */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full justify-start border-b border-gray-200 bg-transparent rounded-none h-auto p-0">
          <TabsTrigger
            value="compras"
            className="data-[state=active]:border-b-2 data-[state=active]:border-[#FF6B35] rounded-none px-6 py-3"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Compras
          </TabsTrigger>
          <TabsTrigger
            value="insumos"
            className="data-[state=active]:border-b-2 data-[state=active]:border-[#FF6B35] rounded-none px-6 py-3"
          >
            <Package className="w-4 h-4 mr-2" />
            Insumos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="compras" className="mt-6">
          <ComprasTab />
        </TabsContent>

        <TabsContent value="insumos" className="mt-6">
          <InsumosTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}