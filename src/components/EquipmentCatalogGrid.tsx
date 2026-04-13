import { useState } from "react";
import { Search, Filter } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useTheme } from "./ThemeContext";
import type { Equipment } from "./EmployeeCatalog";

const mockEquipment: Equipment[] = [
  {
    id: "EQ-001",
    name: "CONCRETADORA",
    category: "Concretadoras",
    image: "figma:asset/3cbb78028542ec164fb780305f0968a8deddca18.png",
    basePrice: 45000,
    status: "available",
    serialNumber: "CONC-2023-001",
    acquisitionDate: "15 Enero 2023",
    specs: {
      weight: "150 kg",
      motorPower: "5.5 HP",
      bucketCapacity: "120 L",
      maxReach: "N/A",
      excavationDepth: "N/A",
      dischargeHeight: "N/A",
      fuel: "Gasolina",
      year: "2023",
    },
    maintenanceHistory: {
      lastMaintenance: "10 Octubre 2025",
      nextMaintenance: "10 Diciembre 2025",
    },
    usageHistory: [
      {
        client: "Constructora del Sur",
        project: "Urbanización Los Pinos",
        startDate: "15 Sep 2025",
        endDate: "30 Sep 2025",
        days: 15,
        hoursUsed: 120,
        revenue: 6750,
      },
    ],
  },
  {
    id: "EQ-002",
    name: "DEMOLEDOR DE PAVIMENTO",
    category: "Demoledores",
    image: "figma:asset/f28a01f7785100a81bb2f03907f6850ec4754892.png",
    basePrice: 85000,
    status: "available",
    serialNumber: "DEM-2022-045",
    acquisitionDate: "20 Marzo 2022",
    specs: {
      weight: "85 kg",
      motorPower: "1800 W/HP",
      bucketCapacity: "N/A",
      maxReach: "N/A",
      excavationDepth: "N/A",
      dischargeHeight: "N/A",
      fuel: "Eléctrico",
      year: "2022",
    },
    maintenanceHistory: {
      lastMaintenance: "15 Septiembre 2025",
      nextMaintenance: "15 Noviembre 2025",
    },
    usageHistory: [],
  },
  {
    id: "EQ-003",
    name: "CORTADORA",
    category: "Cortadoras",
    image: "figma:asset/b181119d1b4b2e261554f64fa29b8645506e5172.png",
    basePrice: 92000,
    status: "rented",
    serialNumber: "CORT-2024-012",
    acquisitionDate: "10 Febrero 2024",
    specs: {
      weight: "90 kg",
      motorPower: "15.5 kg / Potencia Motor: 9 HP / Profund. Corte: 123 mm / Potencia: 23 HP",
      bucketCapacity: "N/A",
      maxReach: "N/A",
      excavationDepth: "N/A",
      dischargeHeight: "N/A",
      fuel: "Gasolina",
      year: "2024",
    },
    maintenanceHistory: {
      lastMaintenance: "28 Octubre 2025",
      nextMaintenance: "28 Diciembre 2025",
    },
    usageHistory: [],
  },
  {
    id: "EQ-004",
    name: "ROTOMARTILLO MAGNESIUM",
    category: "Herramientas",
    image: "figma:asset/386c8132041d5f9eafc709f7ddcaeb51966bb6c7.png",
    basePrice: 44000,
    status: "available",
    serialNumber: "ROT-2023-156",
    acquisitionDate: "18 Abril 2023",
    specs: {
      weight: "3.5 kg",
      motorPower: "850 W / Diám. Máx: 32 mm / Veloc.: 0-1100 rpm / Impactos: 0-4350 ipm",
      bucketCapacity: "N/A",
      maxReach: "N/A",
      excavationDepth: "N/A",
      dischargeHeight: "N/A",
      fuel: "Eléctrico",
      year: "2023",
    },
    maintenanceHistory: {
      lastMaintenance: "10 Octubre 2025",
      nextMaintenance: "10 Diciembre 2025",
    },
    usageHistory: [],
  },
  {
    id: "EQ-005",
    name: "MOTOBOMBA TRUPER SUMERGIBLE 2",
    category: "Motobombas",
    image: "figma:asset/00498501ce59c3c17cad3d46b005c20ddb05521e.png",
    basePrice: 53000,
    status: "available",
    serialNumber: "MOTO-2023-089",
    acquisitionDate: "05 Junio 2023",
    specs: {
      weight: "5.5 kg",
      motorPower: "1/2 HP / Máx. 10 m / Flujo máximo: 120 l/min / Diámetro: 50 mm",
      bucketCapacity: "N/A",
      maxReach: "N/A",
      excavationDepth: "N/A",
      dischargeHeight: "N/A",
      fuel: "Eléctrico",
      year: "2023",
    },
    maintenanceHistory: {
      lastMaintenance: "20 Octubre 2025",
      nextMaintenance: "20 Diciembre 2025",
    },
    usageHistory: [],
  },
  {
    id: "EQ-006",
    name: "PLANTA GENERADORA DE ENERGÍA 3 KVT",
    category: "Generadores",
    image: "figma:asset/af81e80395a4a8792b483ec9fa6e729b5ed845c5.png",
    basePrice: 120000,
    status: "available",
    serialNumber: "PLAN-2024-034",
    acquisitionDate: "12 Enero 2024",
    specs: {
      weight: "45 kg",
      motorPower: "6 HP / Potencia Nominal: 3 KVA / Potencia: 3 KVA",
      bucketCapacity: "N/A",
      maxReach: "N/A",
      excavationDepth: "N/A",
      dischargeHeight: "N/A",
      fuel: "Gasolina",
      year: "2024",
    },
    maintenanceHistory: {
      lastMaintenance: "05 Noviembre 2025",
      nextMaintenance: "05 Enero 2026",
    },
    usageHistory: [],
  },
];

interface EquipmentCatalogGridProps {
  onViewDetail: (equipment: Equipment) => void;
  onReserve: (equipment: Equipment) => void;
}

export function EquipmentCatalogGrid({ onViewDetail, onReserve }: EquipmentCatalogGridProps) {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showAddToCart, setShowAddToCart] = useState(false);

  const filteredEquipment = mockEquipment.filter((eq) => {
    const matchesSearch = eq.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || eq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getStatusBadge = (status: Equipment["status"]) => {
    const variants = {
      available: { label: "Disponible", className: "bg-[#00c950] text-white" },
      rented: { label: "Alquilado", className: "bg-[#ff6900] text-white" },
      maintenance: { label: "Mantenimiento", className: "bg-[#ffc107] text-white" },
    };
    return variants[status];
  };

  return (
    <div className="max-w-[1600px] mx-auto px-8 py-8">
      {/* Hero Section */}
      <div
        className="rounded-[14px] p-8 mb-8"
        style={{
          background: `linear-gradient(to bottom, ${theme.primaryColor}, ${theme.primaryHover})`,
        }}
      >
        <h1 className="font-['Arimo',sans-serif] font-normal leading-[40px] text-[36px] text-white mb-4">
          Catálogo de Equipos
        </h1>
        <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[16px] text-[#ffedd4]">
          Encuentra la maquinaria perfecta para tu proyecto
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-[14px] border border-gray-200 p-6 mb-8">
        <div className="flex items-center gap-4 mb-4">
          <Filter className="w-5 h-5" style={{ color: theme.primaryColor }} />
          <h2 className="font-['Arimo',sans-serif] font-normal text-[16px] text-neutral-950">
            Filtros
          </h2>
        </div>
        <div className="grid grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar equipo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#f3f3f5] h-[36px] rounded-[8px] w-full pl-10 pr-3 py-1 font-['Arimo',sans-serif] text-[14px] outline-none focus:ring-2 focus:ring-[#ff6900]"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#f3f3f5] h-[36px] rounded-[8px] px-3 font-['Arimo',sans-serif] text-[14px] outline-none focus:ring-2 focus:ring-[#ff6900]"
          >
            <option value="all">Todas las categorías</option>
            <option value="Concretadoras">Concretadoras</option>
            <option value="Demoledores">Demoledores</option>
            <option value="Cortadoras">Cortadoras</option>
            <option value="Herramientas">Herramientas</option>
            <option value="Motobombas">Motobombas</option>
            <option value="Generadores">Generadores</option>
          </select>
          <select className="bg-[#f3f3f5] h-[36px] rounded-[8px] px-3 font-['Arimo',sans-serif] text-[14px] outline-none focus:ring-2 focus:ring-[#ff6900]">
            <option>Todas</option>
            <option>Disponibles</option>
            <option>Alquiladas</option>
          </select>
          <select className="bg-[#f3f3f5] h-[36px] rounded-[8px] px-3 font-['Arimo',sans-serif] text-[14px] outline-none focus:ring-2 focus:ring-[#ff6900]">
            <option>Rango de precio</option>
            <option>$0 - $50,000</option>
            <option>$50,000 - $100,000</option>
            <option>$100,000+</option>
          </select>
        </div>
      </div>

      {/* Equipment Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#4a5565]">
          Mostrando {filteredEquipment.length} equipos
        </p>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={showAddToCart}
            onChange={(e) => setShowAddToCart(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#4a5565]">
            Agregar agregado al pedido
          </span>
        </label>
      </div>

      {/* Equipment Grid */}
      <div className="grid grid-cols-3 gap-6">
        {filteredEquipment.map((equipment) => {
          const statusBadge = getStatusBadge(equipment.status);
          return (
            <div
              key={equipment.id}
              className="bg-white rounded-[14px] border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="relative h-[240px]">
                <ImageWithFallback
                  src={equipment.image}
                  alt={equipment.name}
                  className="w-full h-full object-cover"
                />
                <div
                  className={`absolute top-4 right-4 ${statusBadge.className} h-[22px] rounded-[8px] px-[9px] py-[3px] flex items-center justify-center`}
                >
                  <p className="font-['Arimo',sans-serif] font-normal leading-[16px] text-[12px]">
                    {statusBadge.label}
                  </p>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[18px] text-neutral-950 mb-2">
                  {equipment.name}
                </h3>
                <p className="font-['Arimo',sans-serif] font-normal leading-[20px] text-[14px] text-[#4a5565] mb-4">
                  {equipment.category}
                </p>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#4a5565]">
                    Precio Base:
                  </span>
                  <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#ff6900]">
                    ${equipment.basePrice.toLocaleString()} / día
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onViewDetail(equipment)}
                    className="flex-1 bg-white border border-[#ff6900] text-[#ff6900] rounded-[8px] h-[36px] font-['Arimo',sans-serif] text-[14px] hover:bg-[#fff5f2] transition-colors"
                  >
                    Ver Detalle
                  </button>
                  {equipment.status === "available" && (
                    <button
                      onClick={() => onReserve(equipment)}
                      className="flex-1 bg-[#ff6900] text-white rounded-[8px] h-[36px] font-['Arimo',sans-serif] text-[14px] hover:bg-[#ff7a1a] transition-colors"
                    >
                      Reservar
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}