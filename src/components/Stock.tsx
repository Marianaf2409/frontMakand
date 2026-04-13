import { useState } from "react";
import { Search, Plus, Edit, Trash2, Filter, Download, X, AlertTriangle, Wrench, ShoppingCart, Eye } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "./ThemeContext";
import { toast, Toaster } from "sonner@2.0.3";
import { initialStock as importedStock, Equipment } from "../data/stockData";

interface Purchase {
  id: string;
  equipmentName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  totalCost: number;
  supplier: string;
  supplierContact: string;
  supplierPhone: string;
  supplierEmail: string;
  purchaseDate: string;
  deliveryDate: string;
  invoiceNumber: string;
  paymentMethod: string;
  paymentTerms: string;
  warranty: string;
  condition: "new" | "used";
  equipmentCondition: string;
  serialNumbers: string;
  notes: string;
  status: "received" | "pending" | "cancelled";
}

const mockPurchases: Purchase[] = [
  { 
    id: "PUR-001", 
    equipmentName: "Excavadora CAT 320D", 
    category: "Maquinaria Pesada", 
    quantity: 2, 
    unitPrice: 85000, 
    totalCost: 170000, 
    supplier: "CAT Nicaragua", 
    supplierContact: "Juan Pérez",
    supplierPhone: "+505 8888-1111",
    supplierEmail: "juan@catnicaragua.com",
    purchaseDate: "01/11/2025", 
    deliveryDate: "15/11/2025",
    invoiceNumber: "FAC-2025-001",
    paymentMethod: "Transferencia Bancaria",
    paymentTerms: "50% anticipo, 50% contra entrega",
    warranty: "12 meses o 1000 horas de operación",
    condition: "new",
    equipmentCondition: "Excelente - Nuevo en caja",
    serialNumbers: "CAT320D-2025-001, CAT320D-2025-002",
    notes: "Incluye kit de herramientas y manual de operación",
    status: "received" 
  },
  { 
    id: "PUR-002", 
    equipmentName: "Taladro Inalámbrico DeWalt", 
    category: "Herramientas", 
    quantity: 10, 
    unitPrice: 120, 
    totalCost: 1200, 
    supplier: "Ferretería Central", 
    supplierContact: "María López",
    supplierPhone: "+505 8888-2222",
    supplierEmail: "maria@ferreteriacentral.com",
    purchaseDate: "05/11/2025", 
    deliveryDate: "10/11/2025",
    invoiceNumber: "FC-2025-456",
    paymentMethod: "Cheque",
    paymentTerms: "Pago a 30 días",
    warranty: "6 meses",
    condition: "new",
    equipmentCondition: "Nuevo - Sellado de fábrica",
    serialNumbers: "DW-2025-101 a DW-2025-110",
    notes: "Incluye 2 baterías por unidad y cargador rápido",
    status: "pending" 
  },
  { 
    id: "PUR-003", 
    equipmentName: "Casco de Seguridad", 
    category: "Equipos de Seguridad", 
    quantity: 50, 
    unitPrice: 15, 
    totalCost: 750, 
    supplier: "Seguridad Total", 
    supplierContact: "Roberto Gómez",
    supplierPhone: "+505 8888-3333",
    supplierEmail: "roberto@seguridadtotal.com",
    purchaseDate: "10/11/2025", 
    deliveryDate: "12/11/2025",
    invoiceNumber: "ST-2025-789",
    paymentMethod: "Efectivo",
    paymentTerms: "Pago inmediato",
    warranty: "3 meses por defectos de fábrica",
    condition: "new",
    equipmentCondition: "Nuevo - Certificación ANSI Z89.1",
    serialNumbers: "CASCO-2025-001 a CASCO-2025-050",
    notes: "Certificados con normas internacionales de seguridad",
    status: "received" 
  },
];

type MainTab = "stock" | "purchases";
type StatusFilter = "all" | "available" | "rented" | "maintenance";

export function Stock() {
  const theme = useTheme();
  const [mainTab, setMainTab] = useState<MainTab>("stock");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [stock, setStock] = useState<Equipment[]>(importedStock);
  const [purchases, setPurchases] = useState<Purchase[]>(mockPurchases);
  const [showModal, setShowModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showViewPurchaseModal, setShowViewPurchaseModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingPurchaseId, setEditingPurchaseId] = useState<string | null>(null);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    quantity: "",
    available: "",
    rented: "",
    price: "",
    status: "available" as "available" | "unavailable",
    maintenanceStatus: "active" as "active" | "in-maintenance",
    lastMaintenanceDate: "",
    nextMaintenanceDate: "",
  });

  const [purchaseFormData, setPurchaseFormData] = useState({
    equipmentName: "",
    category: "",
    quantity: "",
    unitPrice: "",
    supplier: "",
    supplierContact: "",
    supplierPhone: "",
    supplierEmail: "",
    purchaseDate: "",
    invoiceNumber: "",
    paymentMethod: "",
    warranty: "",
    condition: "new" as Purchase["condition"],
    equipmentCondition: "",
    notes: ""
  });

  const filteredStock = stock.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesStatus = true;
    if (statusFilter === "available") {
      matchesStatus = item.available > 0 && item.maintenanceStatus === "active";
    } else if (statusFilter === "rented") {
      matchesStatus = item.rented > 0;
    } else if (statusFilter === "maintenance") {
      matchesStatus = item.maintenanceStatus === "in-maintenance";
    }
    
    return matchesSearch && matchesStatus;
  });

  const filteredPurchases = purchases.filter((purchase) =>
    purchase.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    purchase.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
    purchase.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const needsMaintenanceSoon = (nextMaintenanceDate: string) => {
    const today = new Date();
    const nextDate = new Date(nextMaintenanceDate);
    const diffTime = nextDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays > 0;
  };

  const isMaintenanceOverdue = (nextMaintenanceDate: string) => {
    const today = new Date();
    const nextDate = new Date(nextMaintenanceDate);
    return nextDate < today;
  };

  const getStatusBadge = (status: Equipment["status"]) => {
    const variants = {
      available: { label: "Disponible", className: "bg-green-100 text-green-700" },
      unavailable: { label: "No Disponible", className: "bg-red-100 text-red-700" },
    };
    const variant = variants[status];
    return (
      <Badge className={`${variant.className} rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
        {variant.label}
      </Badge>
    );
  };

  const getPurchaseStatusBadge = (status: Purchase["status"]) => {
    const variants = {
      received: { label: "Recibido", className: "bg-green-100 text-green-700" },
      pending: { label: "Pendiente", className: "bg-yellow-100 text-yellow-700" },
      cancelled: { label: "Cancelado", className: "bg-red-100 text-red-700" },
    };
    const variant = variants[status];
    return (
      <Badge className={`${variant.className} rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
        {variant.label}
      </Badge>
    );
  };

  const handleOpenModal = (equipment?: Equipment) => {
    if (equipment) {
      setEditingId(equipment.id);
      setFormData({
        name: equipment.name,
        category: equipment.category,
        quantity: equipment.quantity.toString(),
        available: equipment.available.toString(),
        rented: equipment.rented.toString(),
        price: equipment.price.toString(),
        status: equipment.status,
        maintenanceStatus: equipment.maintenanceStatus,
        lastMaintenanceDate: equipment.lastMaintenanceDate,
        nextMaintenanceDate: equipment.nextMaintenanceDate,
      });
    } else {
      setEditingId(null);
      setFormData({ name: "", category: "", quantity: "", available: "", rented: "", price: "", status: "available", maintenanceStatus: "active", lastMaintenanceDate: "", nextMaintenanceDate: "" });
    }
    setShowModal(true);
  };

  const handleOpenPurchaseModal = (purchase?: Purchase) => {
    if (purchase) {
      setEditingPurchaseId(purchase.id);
      setPurchaseFormData({
        equipmentName: purchase.equipmentName,
        category: purchase.category,
        quantity: purchase.quantity.toString(),
        unitPrice: purchase.unitPrice.toString(),
        supplier: purchase.supplier,
        supplierContact: purchase.supplierContact,
        supplierPhone: purchase.supplierPhone,
        supplierEmail: purchase.supplierEmail,
        purchaseDate: purchase.purchaseDate,
        deliveryDate: purchase.deliveryDate,
        invoiceNumber: purchase.invoiceNumber,
        paymentMethod: purchase.paymentMethod,
        paymentTerms: purchase.paymentTerms,
        warranty: purchase.warranty,
        condition: purchase.condition,
        equipmentCondition: purchase.equipmentCondition,
        serialNumbers: purchase.serialNumbers,
        notes: purchase.notes,
        status: purchase.status
      });
    } else {
      setEditingPurchaseId(null);
      setPurchaseFormData({
        equipmentName: "",
        category: "",
        quantity: "",
        unitPrice: "",
        supplier: "",
        supplierContact: "",
        supplierPhone: "",
        supplierEmail: "",
        purchaseDate: "",
        invoiceNumber: "",
        paymentMethod: "",
        warranty: "",
        condition: "new",
        equipmentCondition: "",
        notes: ""
      });
    }
    setShowPurchaseModal(true);
  };

  const handleViewPurchase = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setShowViewPurchaseModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      setStock(
        stock.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: formData.name,
                category: formData.category,
                quantity: parseInt(formData.quantity),
                available: parseInt(formData.available),
                rented: parseInt(formData.rented),
                price: parseFloat(formData.price),
                status:
                  parseInt(formData.quantity) - item.rented === 0
                    ? "unavailable"
                    : "available",
                maintenanceStatus: formData.maintenanceStatus,
                lastMaintenanceDate: formData.lastMaintenanceDate,
                nextMaintenanceDate: formData.nextMaintenanceDate,
              }
            : item
        )
      );
      toast.success("Equipo actualizado exitosamente");
    } else {
      const newId = `EQ-${String(stock.length + 1).padStart(3, "0")}`;
      const qty = parseInt(formData.quantity);
      setStock([
        ...stock,
        {
          id: newId,
          name: formData.name,
          category: formData.category,
          quantity: qty,
          available: qty,
          rented: 0,
          price: parseFloat(formData.price),
          status: qty <= 2 ? "unavailable" : "available",
          maintenanceStatus: formData.maintenanceStatus,
          lastMaintenanceDate: formData.lastMaintenanceDate,
          nextMaintenanceDate: formData.nextMaintenanceDate,
        },
      ]);
      toast.success("Equipo agregado exitosamente");
    }

    setShowModal(false);
    setFormData({ name: "", category: "", quantity: "", available: "", rented: "", price: "", status: "available", maintenanceStatus: "active", lastMaintenanceDate: "", nextMaintenanceDate: "" });
  };

  const handleSubmitPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingPurchaseId) {
      setPurchases(purchases.map(p => 
        p.id === editingPurchaseId 
          ? { 
              ...p, 
              ...purchaseFormData, 
              quantity: parseInt(purchaseFormData.quantity),
              unitPrice: parseFloat(purchaseFormData.unitPrice),
              totalCost: parseInt(purchaseFormData.quantity) * parseFloat(purchaseFormData.unitPrice)
            } 
          : p
      ));
      toast.success("Compra actualizada exitosamente");
    } else {
      const newPurchase: Purchase = {
        id: `PUR-${String(purchases.length + 1).padStart(3, "0")}`,
        equipmentName: purchaseFormData.equipmentName,
        category: purchaseFormData.category,
        quantity: parseInt(purchaseFormData.quantity),
        unitPrice: parseFloat(purchaseFormData.unitPrice),
        totalCost: parseInt(purchaseFormData.quantity) * parseFloat(purchaseFormData.unitPrice),
        supplier: purchaseFormData.supplier,
        supplierContact: purchaseFormData.supplierContact,
        supplierPhone: purchaseFormData.supplierPhone,
        supplierEmail: purchaseFormData.supplierEmail,
        purchaseDate: purchaseFormData.purchaseDate,
        deliveryDate: new Date().toLocaleDateString("es-ES"),
        invoiceNumber: purchaseFormData.invoiceNumber,
        paymentMethod: purchaseFormData.paymentMethod,
        paymentTerms: "Pago completo",
        warranty: purchaseFormData.warranty,
        condition: purchaseFormData.condition,
        equipmentCondition: purchaseFormData.equipmentCondition,
        serialNumbers: `SERIAL-${Date.now()}`,
        notes: purchaseFormData.notes,
        status: "received"
      };
      setPurchases([...purchases, newPurchase]);
      toast.success("Compra registrada exitosamente");
    }
    
    setShowPurchaseModal(false);
    setPurchaseFormData({
      equipmentName: "",
      category: "",
      quantity: "",
      unitPrice: "",
      supplier: "",
      supplierContact: "",
      supplierPhone: "",
      supplierEmail: "",
      purchaseDate: "",
      invoiceNumber: "",
      paymentMethod: "",
      warranty: "",
      condition: "new",
      equipmentCondition: "",
      notes: ""
    });
  };

  const handleDelete = (id: string) => {
    const item = stock.find((e) => e.id === id);
    if (item && item.rented > 0) {
      toast.error("No se puede eliminar: hay equipos alquilados");
      return;
    }
    
    setStock(stock.filter((item) => item.id !== id));
    toast.success("Equipo eliminado exitosamente");
  };

  const handleDeletePurchase = (id: string) => {
    if (confirm("¿Estás seguro de eliminar esta compra?")) {
      setPurchases(purchases.filter(p => p.id !== id));
      toast.success("Compra eliminada exitosamente");
    }
  };

  const totalPurchases = purchases.reduce((sum, p) => sum + p.totalCost, 0);
  const pendingPurchases = purchases.filter(p => p.status === "pending").length;

  return (
    <>
      <Toaster position="top-right" richColors />
      <div className="w-full">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="font-['Arimo',sans-serif] font-normal leading-[36px] text-[20px] md:text-[24px] text-gray-800 mb-2">
            Gestión de Stock
          </h1>
          <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[14px] md:text-[16px] text-gray-500">
            Administra tu inventario, equipos y compras
          </p>
        </div>

        {/* Main Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <div className="flex gap-4">
            <button
              onClick={() => setMainTab("stock")}
              className={`pb-3 px-4 font-['Arimo',sans-serif] text-[15px] border-b-2 transition-colors ${
                mainTab === "stock" ? "text-gray-900" : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
              style={mainTab === "stock" ? { borderBottomColor: theme.primaryColor, color: theme.primaryColor } : {}}
            >
              📦 Stock
            </button>
            <button
              onClick={() => setMainTab("purchases")}
              className={`pb-3 px-4 font-['Arimo',sans-serif] text-[15px] border-b-2 transition-colors ${
                mainTab === "purchases" ? "text-gray-900" : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
              style={mainTab === "purchases" ? { borderBottomColor: theme.primaryColor, color: theme.primaryColor } : {}}
            >
              🛒 Compras ({purchases.length})
            </button>
          </div>
        </div>

        {/* TAB: STOCK */}
        {mainTab === "stock" && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-[14px] border border-gray-200 p-4 mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-600 mr-2">Filtrar por estado:</p>
                <button
                  onClick={() => setStatusFilter("all")}
                  className={`px-4 py-2 rounded-lg font-['Arimo',sans-serif] text-[13px] transition-colors ${
                    statusFilter === "all" ? "text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                  style={statusFilter === "all" ? { backgroundColor: theme.primaryColor } : {}}
                >
                  Todos ({stock.length})
                </button>
                <button
                  onClick={() => setStatusFilter("available")}
                  className={`px-4 py-2 rounded-lg font-['Arimo',sans-serif] text-[13px] transition-colors ${
                    statusFilter === "available" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  Disponibles ({stock.filter(s => s.available > 0 && s.maintenanceStatus === "active").length})
                </button>
                <button
                  onClick={() => setStatusFilter("rented")}
                  className={`px-4 py-2 rounded-lg font-['Arimo',sans-serif] text-[13px] transition-colors ${
                    statusFilter === "rented" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  Alquilados ({stock.filter(s => s.rented > 0).length})
                </button>
                <button
                  onClick={() => setStatusFilter("maintenance")}
                  className={`px-4 py-2 rounded-lg font-['Arimo',sans-serif] text-[13px] transition-colors ${
                    statusFilter === "maintenance" ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  En Mantenimiento ({stock.filter(s => s.maintenanceStatus === "in-maintenance").length})
                </button>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="bg-white rounded-[14px] border border-gray-200 p-4 md:p-6 mb-4 md:mb-6">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <div className="flex-1 max-w-full md:max-w-md relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Buscar equipos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 font-['Arimo',sans-serif]"
                  />
                </div>
                <div className="flex flex-wrap gap-2 md:gap-3">
                  <Button variant="outline" className="font-['Arimo',sans-serif] flex-1 md:flex-none text-[14px]">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar
                  </Button>
                  <Button
                    className="font-['Arimo',sans-serif] text-white flex-1 md:flex-none text-[14px]"
                    style={{ backgroundColor: theme.primaryColor }}
                    onClick={() => handleOpenModal()}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Agregar Equipo</span>
                    <span className="sm:hidden">Agregar</span>
                  </Button>
                </div>
              </div>
            </div>

            {/* Stock Table */}
            <div className="bg-white rounded-[14px] border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">ID</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Equipo</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Categoría</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Total</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Disponible</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Alquilado</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Precio/día</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Estado</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Mantenimiento</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Acciones</p>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStock.map((item) => (
                      <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                            {item.id}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                            {item.name}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="outline" className="font-['Arimo',sans-serif]">
                            {item.category}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                            {item.quantity}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-green-600">
                            {item.available}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-blue-600">
                            {item.rented}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                            ${item.price.toLocaleString()}
                          </p>
                        </td>
                        <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            {item.maintenanceStatus === "in-maintenance" ? (
                              <Badge className="bg-orange-100 text-orange-700 rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px] flex items-center gap-1 w-fit">
                                <Wrench className="w-3 h-3" />
                                En Mantenimiento
                              </Badge>
                            ) : isMaintenanceOverdue(item.nextMaintenanceDate) ? (
                              <Badge className="bg-red-100 text-red-700 rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px] flex items-center gap-1 w-fit">
                                <AlertTriangle className="w-3 h-3" />
                                ¡Vencido!
                              </Badge>
                            ) : needsMaintenanceSoon(item.nextMaintenanceDate) ? (
                              <Badge className="bg-yellow-100 text-yellow-700 rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px] flex items-center gap-1 w-fit">
                                <AlertTriangle className="w-3 h-3" />
                                Próximo
                              </Badge>
                            ) : (
                              <Badge className="bg-green-100 text-green-700 rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px] flex items-center gap-1 w-fit">
                                ✓ OK
                              </Badge>
                            )}
                            <p className="font-['Arimo',sans-serif] text-[11px] text-gray-500">
                              Próx: {new Date(item.nextMaintenanceDate).toLocaleDateString("es-ES")}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleOpenModal(item)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                              <Edit className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() => handleDelete(item.id)}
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
          </>
        )}

        {/* TAB: COMPRAS */}
        {mainTab === "purchases" && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
              <div className="bg-white rounded-[14px] border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <ShoppingCart className="w-5 h-5 text-blue-600" />
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Total en Compras</p>
                </div>
                <p className="font-['Arimo',sans-serif] font-normal text-[30px] text-gray-800">
                  C$ {totalPurchases.toLocaleString()}
                </p>
              </div>
              <div className="bg-white rounded-[14px] border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Compras Pendientes</p>
                </div>
                <p className="font-['Arimo',sans-serif] font-normal text-[30px] text-gray-800">
                  {pendingPurchases}
                </p>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="bg-white rounded-[14px] border border-gray-200 p-4 md:p-6 mb-4 md:mb-6">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <div className="flex-1 max-w-full md:max-w-md relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Buscar compras..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 font-['Arimo',sans-serif]"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    className="font-['Arimo',sans-serif] text-white"
                    style={{ backgroundColor: theme.primaryColor }}
                    onClick={() => handleOpenPurchaseModal()}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Registrar Compra
                  </Button>
                  <Button variant="outline" className="font-['Arimo',sans-serif]">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </div>
            </div>

            {/* Purchases Table */}
            <div className="bg-white rounded-[14px] border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">ID</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Equipo</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Proveedor</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Cantidad</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Precio Unit.</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Total</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">F. Compra</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Estado</p>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">Acciones</p>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPurchases.map((purchase) => (
                      <tr key={purchase.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">{purchase.id}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">{purchase.equipmentName}</p>
                          <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-500">{purchase.category}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{purchase.supplier}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">{purchase.quantity}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">C$ {purchase.unitPrice.toLocaleString()}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-900 font-medium">C$ {purchase.totalCost.toLocaleString()}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">{purchase.purchaseDate}</p>
                        </td>
                        <td className="px-6 py-4">{getPurchaseStatusBadge(purchase.status)}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewPurchase(purchase)}
                              className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Ver detalles"
                            >
                              <Eye className="w-4 h-4 text-blue-600" />
                            </button>
                            <button
                              onClick={() => handleOpenPurchaseModal(purchase)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                              title="Editar compra"
                            >
                              <Edit className="w-4 h-4 text-gray-600" />
                            </button>
                            <button
                              onClick={() => handleDeletePurchase(purchase.id)}
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                              title="Eliminar compra"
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
          </>
        )}

        {/* MODAL: Agregar/Editar Equipo */}
        {showModal && (
          <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[600px] w-full shadow-2xl border border-gray-200">
              <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white rounded-t-[20px]">
                <h2 className="font-['Arimo',sans-serif] text-[20px] text-gray-800">
                  {editingId ? "✏️ Editar Equipo" : "➕ Nuevo Equipo"}
                </h2>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">
                      Nombre del Equipo *
                    </label>
                    <Input
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ej: Excavadora CAT 320D"
                      className="font-['Arimo',sans-serif] h-10"
                    />
                  </div>

                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">
                      Categoría *
                    </label>
                    <select
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]"
                    >
                      <option value="">Seleccionar...</option>
                      <option value="Maquinaria Pesada">Maquinaria Pesada</option>
                      <option value="Herramientas">Herramientas</option>
                      <option value="Equipos de Seguridad">Equipos de Seguridad</option>
                      <option value="Vehículos">Vehículos</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">
                      Precio por Día (C$) *
                    </label>
                    <Input
                      type="number"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="85000"
                      min="1"
                      className="font-['Arimo',sans-serif] h-10"
                    />
                  </div>

                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">
                      Cantidad Total *
                    </label>
                    <Input
                      type="number"
                      required
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      placeholder="10"
                      min="1"
                      className="font-['Arimo',sans-serif] h-10"
                    />
                  </div>

                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">
                      Disponible *
                    </label>
                    <Input
                      type="number"
                      required
                      value={formData.available}
                      onChange={(e) => setFormData({ ...formData, available: e.target.value })}
                      placeholder="7"
                      min="0"
                      className="font-['Arimo',sans-serif] h-10"
                    />
                  </div>

                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">
                      Estado de Mantenimiento *
                    </label>
                    <select
                      required
                      value={formData.maintenanceStatus || "active"}
                      onChange={(e) => setFormData({ ...formData, maintenanceStatus: e.target.value as "active" | "in-maintenance" })}
                      className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]"
                    >
                      <option value="active">Activo</option>
                      <option value="in-maintenance">En Mantenimiento</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">
                      Último Mantenimiento *
                    </label>
                    <Input
                      type="date"
                      required
                      value={formData.lastMaintenanceDate}
                      onChange={(e) => setFormData({ ...formData, lastMaintenanceDate: e.target.value })}
                      className="font-['Arimo',sans-serif] h-10"
                    />
                  </div>

                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">
                      Próximo Mantenimiento *
                    </label>
                    <Input
                      type="date"
                      required
                      value={formData.nextMaintenanceDate}
                      onChange={(e) => setFormData({ ...formData, nextMaintenanceDate: e.target.value })}
                      className="font-['Arimo',sans-serif] h-10"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    type="submit"
                    className="flex-1 h-11 font-['Arimo',sans-serif] text-white"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    {editingId ? "Actualizar" : "Agregar"} Equipo
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowModal(false)}
                    className="flex-1 h-11 font-['Arimo',sans-serif]"
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: Agregar/Editar Compra */}
        {showPurchaseModal && (
          <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[900px] w-full shadow-2xl border border-gray-200">
              <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-green-50 to-white rounded-t-[20px]">
                <h2 className="font-['Arimo',sans-serif] text-[20px] text-gray-800">
                  {editingPurchaseId ? "✏️ Editar Compra" : "🛒 Nueva Compra"}
                </h2>
                <button onClick={() => setShowPurchaseModal(false)} className="p-2 hover:bg-white rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <form onSubmit={handleSubmitPurchase} className="p-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-3">
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Nombre del Equipo *</label>
                    <Input 
                      required 
                      value={purchaseFormData.equipmentName} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, equipmentName: e.target.value })} 
                      placeholder="Excavadora CAT 320D" 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Categoría *</label>
                    <select 
                      required 
                      value={purchaseFormData.category} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, category: e.target.value })} 
                      className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]"
                    >
                      <option value="">Seleccionar...</option>
                      <option value="Maquinaria Pesada">Maquinaria Pesada</option>
                      <option value="Herramientas">Herramientas</option>
                      <option value="Equipos de Seguridad">Equipos de Seguridad</option>
                      <option value="Vehículos">Vehículos</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Cantidad *</label>
                    <Input 
                      type="number" 
                      required 
                      value={purchaseFormData.quantity} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, quantity: e.target.value })} 
                      placeholder="2" 
                      min="1"
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Precio de Compra (C$) *</label>
                    <Input 
                      type="number" 
                      required 
                      value={purchaseFormData.unitPrice} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, unitPrice: e.target.value })} 
                      placeholder="85000" 
                      min="0"
                      step="0.01"
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Proveedor *</label>
                    <Input 
                      required 
                      value={purchaseFormData.supplier} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, supplier: e.target.value })} 
                      placeholder="CAT Nicaragua" 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Contacto *</label>
                    <Input 
                      required 
                      value={purchaseFormData.supplierContact} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, supplierContact: e.target.value })} 
                      placeholder="Juan Pérez" 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Teléfono *</label>
                    <Input 
                      required 
                      value={purchaseFormData.supplierPhone} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, supplierPhone: e.target.value })} 
                      placeholder="+505 8888-1111" 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Email *</label>
                    <Input 
                      required 
                      type="email"
                      value={purchaseFormData.supplierEmail} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, supplierEmail: e.target.value })} 
                      placeholder="juan@catnicaragua.com" 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Fecha de Compra *</label>
                    <Input 
                      required 
                      value={purchaseFormData.purchaseDate} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, purchaseDate: e.target.value })} 
                      placeholder="DD/MM/AAAA" 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">N° de Factura *</label>
                    <Input 
                      required 
                      value={purchaseFormData.invoiceNumber} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, invoiceNumber: e.target.value })} 
                      placeholder="FAC-2025-001" 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Método de Pago *</label>
                    <select 
                      required 
                      value={purchaseFormData.paymentMethod} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, paymentMethod: e.target.value })} 
                      className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]"
                    >
                      <option value="">Seleccionar...</option>
                      <option value="Transferencia Bancaria">Transferencia Bancaria</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Efectivo">Efectivo</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Garantía *</label>
                    <Input 
                      required 
                      value={purchaseFormData.warranty} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, warranty: e.target.value })} 
                      placeholder="12 meses" 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Condición *</label>
                    <select 
                      required 
                      value={purchaseFormData.condition} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, condition: e.target.value as Purchase["condition"] })} 
                      className="w-full h-10 px-3 border border-gray-300 rounded-lg font-['Arimo',sans-serif] text-[14px]"
                    >
                      <option value="new">Nuevo</option>
                      <option value="used">Usado</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Estado del Equipo *</label>
                    <Input 
                      required 
                      value={purchaseFormData.equipmentCondition} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, equipmentCondition: e.target.value })} 
                      placeholder="Excelente" 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="font-['Arimo',sans-serif] text-[13px] text-gray-600 block mb-1.5">Notas Adicionales</label>
                    <Input 
                      value={purchaseFormData.notes} 
                      onChange={(e) => setPurchaseFormData({ ...purchaseFormData, notes: e.target.value })} 
                      placeholder="Incluye kit de herramientas y manual..." 
                      className="font-['Arimo',sans-serif] h-10" 
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button type="submit" className="flex-1 h-11 font-['Arimo',sans-serif] text-white" style={{ backgroundColor: theme.primaryColor }}>
                    {editingPurchaseId ? "Actualizar" : "Registrar"} Compra
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowPurchaseModal(false)} className="flex-1 h-11 font-['Arimo',sans-serif]">
                    Cancelar
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: Ver Compra */}
        {showViewPurchaseModal && selectedPurchase && (
          <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white/95 backdrop-blur-md rounded-[20px] max-w-[650px] w-full shadow-2xl border border-gray-200">
              <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white rounded-t-[20px]">
                <div>
                  <h2 className="font-['Arimo',sans-serif] text-[20px] text-gray-800">🛒 Detalles de la Compra</h2>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500 mt-1">{selectedPurchase.id}</p>
                </div>
                <button onClick={() => setShowViewPurchaseModal(false)} className="p-2 hover:bg-white rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                <div className="bg-purple-50 rounded-lg p-5 border border-purple-200">
                  <h3 className="font-['Arimo',sans-serif] text-[16px] text-purple-900 mb-4">📋 Información del Proveedor</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Empresa</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.supplier}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Contacto</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.supplierContact}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Teléfono</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.supplierPhone}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Correo</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.supplierEmail}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-5 border border-blue-200">
                  <h3 className="font-['Arimo',sans-serif] text-[16px] text-blue-900 mb-4">🏷️ Información del Equipo</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Equipo</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.equipmentName}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Categoría</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.category}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Condición</p>
                      <Badge className={`${selectedPurchase.condition === "new" ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"} rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
                        {selectedPurchase.condition === "new" ? "Nuevo" : "Usado"}
                      </Badge>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Estado del Equipo</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.equipmentCondition}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Números de Serie</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.serialNumbers}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-5 border border-green-200">
                  <h3 className="font-['Arimo',sans-serif] text-[16px] text-green-900 mb-4">💰 Detalles Financieros</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Cantidad</p>
                      <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800">{selectedPurchase.quantity} unidades</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Precio Unitario</p>
                      <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800">C$ {selectedPurchase.unitPrice.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Total de Compra</p>
                      <p className="font-['Arimo',sans-serif] text-[24px] text-green-700 font-medium">C$ {selectedPurchase.totalCost.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Estado</p>
                      {getPurchaseStatusBadge(selectedPurchase.status)}
                    </div>
                    <div className="col-span-2">
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">N° de Factura</p>
                      <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800">{selectedPurchase.invoiceNumber}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Método de Pago</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.paymentMethod}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Términos de Pago</p>
                      <p className="font-['Arimo',sans-serif] text-[15px] text-gray-800">{selectedPurchase.paymentTerms}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-orange-50 rounded-lg p-5 border border-orange-200">
                  <h3 className="font-['Arimo',sans-serif] text-[16px] text-orange-900 mb-4">📅 Fechas y Garantía</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Fecha de Compra</p>
                      <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800">{selectedPurchase.purchaseDate}</p>
                    </div>
                    <div>
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Fecha de Entrega</p>
                      <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800">{selectedPurchase.deliveryDate}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mb-1">Garantía</p>
                      <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800">{selectedPurchase.warranty}</p>
                    </div>
                  </div>
                </div>

                {selectedPurchase.notes && (
                  <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                    <h3 className="font-['Arimo',sans-serif] text-[16px] text-gray-900 mb-3">📝 Notas Adicionales</h3>
                    <p className="font-['Arimo',sans-serif] text-[15px] text-gray-700">{selectedPurchase.notes}</p>
                  </div>
                )}

                <Button onClick={() => setShowViewPurchaseModal(false)} className="w-full h-11 font-['Arimo',sans-serif]" variant="outline">
                  Cerrar
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}