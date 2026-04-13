import { useState } from "react";
import { EmployeeHeader } from "./EmployeeHeader";
import { EquipmentCatalogGrid } from "./EquipmentCatalogGrid";
import { EquipmentDetailModal } from "./EquipmentDetailModal";
import { CartModal } from "./CartModal";

export interface Equipment {
  id: string;
  name: string;
  category: string;
  image: string;
  basePrice: number;
  status: "available" | "rented" | "maintenance";
  serialNumber: string;
  acquisitionDate: string;
  specs: {
    weight: string;
    motorPower: string;
    bucketCapacity: string;
    maxReach: string;
    excavationDepth: string;
    dischargeHeight: string;
    fuel: string;
    year: string;
  };
  maintenanceHistory: {
    lastMaintenance: string;
    nextMaintenance: string;
  };
  usageHistory: Array<{
    client: string;
    project: string;
    startDate: string;
    endDate: string;
    days: number;
    hoursUsed: number;
    revenue: number;
  }>;
}

export interface CartItem {
  equipment: Equipment;
  customPrice: number;
}

interface EmployeeCatalogProps {
  onLogout: () => void;
}

export function EmployeeCatalog({ onLogout }: EmployeeCatalogProps) {
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleReserve = (equipment: Equipment) => {
    // Check if already in cart
    const existingItem = cartItems.find((item) => item.equipment.id === equipment.id);
    if (!existingItem) {
      setCartItems([...cartItems, { equipment, customPrice: equipment.basePrice }]);
    }
    setSelectedEquipment(null);
    setIsCartOpen(true);
  };

  const handleUpdatePrice = (equipmentId: string, newPrice: number) => {
    setCartItems(
      cartItems.map((item) =>
        item.equipment.id === equipmentId ? { ...item, customPrice: newPrice } : item
      )
    );
  };

  const handleRemoveItem = (equipmentId: string) => {
    setCartItems(cartItems.filter((item) => item.equipment.id !== equipmentId));
  };

  const handleContinueOrder = () => {
    console.log("Continuing with order:", cartItems);
    // Here you would proceed to the next step
    alert("Procesando pedido con " + cartItems.length + " equipos");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <EmployeeHeader
        cartItemsCount={cartItems.length}
        onCartClick={() => setIsCartOpen(true)}
        onLogout={onLogout}
      />
      <EquipmentCatalogGrid onViewDetail={setSelectedEquipment} onReserve={handleReserve} />
      {selectedEquipment && (
        <EquipmentDetailModal
          equipment={selectedEquipment}
          onClose={() => setSelectedEquipment(null)}
          onReserve={handleReserve}
        />
      )}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdatePrice={handleUpdatePrice}
        onRemoveItem={handleRemoveItem}
        onContinue={handleContinueOrder}
      />
    </div>
  );
}
