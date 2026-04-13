import { useState } from "react";
import svgPaths from "../imports/svg-cjhgv09ou2";
import { CartButton } from "./CartButton";
import { CartDrawer } from "./CartDrawer";
import { toast, Toaster } from "sonner@2.0.3";

interface Equipment {
  id: string;
  name: string;
  description: string;
  specs: string;
  price: number;
  image: string;
  status: "available" | "rented";
}

interface CartItem extends Equipment {
  customPrice: number;
}

const equipments: Equipment[] = [
  {
    id: "1",
    name: "CONCRETADORA",
    description: "Concretadora de 0.5 sacos 110",
    specs: "Peso: 115 kg | Voltaje: 110 V | Potencia: 0.75 HP a 1 HP",
    price: 45000,
    image: "figma:asset/3cbb78028542ec164fb780305f0968a8deddca18.png",
    status: "available",
  },
  {
    id: "2",
    name: "DEMOLEDOR DE PAVIMENTO",
    description: "Martillo Demoledor Bosch GSH 27 VC",
    specs: "Peso: 29.5 kg | Voltaje: 115 V/127 V | Potencia: 2000 W",
    price: 85000,
    image: "figma:asset/f28a01f7785100a81bb2f03907f6850ec4754892.png",
    status: "available",
  },
  {
    id: "3",
    name: "CORTADORA",
    description: "Cortadora de piso a gasolina",
    specs: "Peso: 110 kg kg | Profundidad Máx.Corte: 14 cm | Potencia: 13 HP",
    price: 92000,
    image: "figma:asset/b181119d1b4b2e261554f64fa29b8645506e5172.png",
    status: "rented",
  },
  {
    id: "4",
    name: "ROTOMARTILLO MAGNESIUM",
    description: "Makita Rotomartillo SDS Plus 28mm",
    specs: "Peso: 3.5 kg | Diám. Máx: 32 mm | Veloc.: 0-1100 rpm | Impactos: 0-4350 ipm",
    price: 44000,
    image: "figma:asset/386c8132041d5f9eafc709f7ddcaeb51966bb6c7.png",
    status: "available",
  },
  {
    id: "5",
    name: "MOTOBOMBA TRUPER SUMERGIBLE 2",
    description: "Motobomba Sumergible de agua limpia",
    specs: "Peso: 5.5 kg | Potencia: 1/2 HP | Máx. 10 m | Flujo máximo: 120 l/min",
    price: 53000,
    image: "figma:asset/00498501ce59c3c17cad3d46b005c20ddb05521e.png",
    status: "available",
  },
  {
    id: "6",
    name: "PLANTA GENERADORA DE ENERGÍA 3 KVT",
    description: "Generador Eléctrico Portátil 3KVA",
    specs: "Peso: 45 kg | Potencia: 6 HP | Potencia Nominal: 3 KVA",
    price: 120000,
    image: "figma:asset/af81e80395a4a8792b483ec9fa6e729b5ed845c5.png",
    status: "available",
  },
];

interface EmployeeCatalogFigmaProps {
  onLogout: () => void;
}

export function EmployeeCatalogFigma({ onLogout }: EmployeeCatalogFigmaProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleReserve = (equipment: Equipment) => {
    if (equipment.status === "rented") {
      toast.error("Este equipo ya está alquilado");
      return;
    }

    const existingItem = cart.find((item) => item.id === equipment.id);
    if (existingItem) {
      toast.info("Este equipo ya está en el carrito");
      setIsCartOpen(true);
      return;
    }

    setCart([...cart, { ...equipment, customPrice: equipment.price }]);
    toast.success(`${equipment.name} agregado al carrito`);
  };

  const handleUpdatePrice = (id: string, newPrice: number) => {
    setCart(cart.map((item) => (item.id === id ? { ...item, customPrice: newPrice } : item)));
    toast.success("Precio actualizado");
  };

  const handleRemoveItem = (id: string) => {
    const item = cart.find((i) => i.id === id);
    setCart(cart.filter((item) => item.id !== id));
    if (item) {
      toast.success(`${item.name} eliminado del carrito`);
    }
  };

  const handleContinueOrder = () => {
    toast.success("Procesando pedido...", {
      description: `${cart.length} equipos seleccionados`,
    });
    console.log("Order:", cart);
  };

  return (
    <>
      <Toaster position="top-right" richColors />
      <div className="min-h-screen bg-white">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-[1600px] mx-auto px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="bg-[#ff6b1a] h-[40px] rounded-[10px] px-4 flex items-center">
                <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[16px] text-white">
                  MakandSMR
                </p>
              </div>
              <nav className="flex gap-6">
                <button className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#ff6b1a]">
                  Inicio
                </button>
                <button className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#4a5565]">
                  Catálogo
                </button>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <p className="font-['Arimo',sans-serif] text-[14px] text-[#4a5565]">
                Empleado: Juan Pérez
              </p>
              <button
                onClick={onLogout}
                className="font-['Arimo',sans-serif] text-[14px] text-red-600 hover:text-red-700"
              >
                Salir
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="bg-gradient-to-b from-[#ff6b1a] to-[#ff8533]">
          <div className="max-w-[1600px] mx-auto px-8 py-12">
            <h1 className="font-['Arimo',sans-serif] font-normal leading-[40px] text-[36px] text-white mb-2">
              Catálogo de Equipos
            </h1>
            <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[16px] text-[#ffedd4]">
              Encuentra la maquinaria perfecta para tu proyecto
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="max-w-[1600px] mx-auto px-8 py-6">
          <div className="bg-white rounded-[14px] border border-[rgba(0,0,0,0.1)] p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 20 20">
                <path
                  d={svgPaths.p2133ea00}
                  stroke="#FF6900"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.66667"
                />
              </svg>
              <h2 className="font-['Arimo',sans-serif] font-normal text-[16px] text-neutral-950">
                Filtros
              </h2>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  fill="none"
                  viewBox="0 0 16 16"
                >
                  <path
                    d="M14 14L11.1067 11.1067"
                    stroke="#99A1AF"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d={svgPaths.p107a080}
                    stroke="#99A1AF"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Buscar equipo..."
                  className="bg-[#f3f3f5] h-[36px] rounded-[8px] w-full pl-10 pr-3 font-['Arimo',sans-serif] text-[14px] border-0 outline-none"
                />
              </div>
              <select className="bg-[#f3f3f5] h-[36px] rounded-[8px] px-3 font-['Arimo',sans-serif] text-[14px] border-0 outline-none">
                <option>Todas las categorías</option>
              </select>
              <select className="bg-[#f3f3f5] h-[36px] rounded-[8px] px-3 font-['Arimo',sans-serif] text-[14px] border-0 outline-none">
                <option>Todos</option>
              </select>
              <select className="bg-[#f3f3f5] h-[36px] rounded-[8px] px-3 font-['Arimo',sans-serif] text-[14px] text-[#717182] border-0 outline-none">
                <option>Rango de precio</option>
              </select>
            </div>
          </div>

          {/* Results Count */}
          <p className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#4a5565] mb-6">
            Mostrando 6 equipos
          </p>

          {/* Equipment Grid */}
          <div className="grid grid-cols-3 gap-6">
            {equipments.map((equipment) => (
              <div
                key={equipment.id}
                className="bg-white rounded-[14px] border border-[rgba(0,0,0,0.1)] overflow-hidden"
              >
                {/* Image */}
                <div className="relative h-[400px] overflow-hidden">
                  <img
                    src={equipment.image}
                    alt={equipment.name}
                    className="w-full h-full object-cover"
                  />
                  {/* Like Button */}
                  <div className="absolute top-[13px] left-[24px] bg-[#ff6b1a] w-[28px] h-[28px] rounded-full shadow-lg flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
                      <path
                        d={svgPaths.p20c47b00}
                        stroke="white"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.33301"
                      />
                    </svg>
                  </div>
                  {/* Status Badge */}
                  <div
                    className={`absolute top-[13px] right-[12px] h-[24px] rounded-full px-3 py-1 ${
                      equipment.status === "available"
                        ? "bg-[#00c950]"
                        : "bg-[#ffc107]"
                    }`}
                  >
                    <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-white">
                      {equipment.status === "available" ? "Disponible" : "Alquilado"}
                    </p>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-neutral-950 mb-2">
                    {equipment.name}
                  </h3>
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#4a5565] mb-1">
                    {equipment.description}
                  </p>
                  <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-[#6a7282] mb-4">
                    {equipment.specs}
                  </p>

                  <div className="flex items-center justify-between mb-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#ff6b1a]">
                      Precio: ${equipment.price.toLocaleString()} / día
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button className="bg-white border border-[#ff6900] text-[#ff6900] rounded-full h-[32px] px-4 font-['Arimo',sans-serif] text-[14px] hover:bg-[#fff5f2] transition-colors">
                      Ver Detalle
                    </button>
                    <button
                      onClick={() => handleReserve(equipment)}
                      disabled={equipment.status === "rented"}
                      className={`flex-1 rounded-full h-[32px] px-4 font-['Arimo',sans-serif] text-[14px] text-white transition-colors ${
                        equipment.status === "rented"
                          ? "bg-gray-300 cursor-not-allowed"
                          : "bg-[#ff6900] hover:bg-[#ff7a1a]"
                      }`}
                    >
                      {equipment.status === "rented" ? "No disponible" : "Reservar"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Cart Button */}
        <CartButton count={cart.length} onClick={() => setIsCartOpen(true)} />

        {/* Cart Drawer */}
        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cart}
          onUpdatePrice={handleUpdatePrice}
          onRemoveItem={handleRemoveItem}
          onContinue={handleContinueOrder}
        />
      </div>
    </>
  );
}
