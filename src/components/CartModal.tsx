import { X, Trash2, Edit2, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import type { CartItem } from "./EmployeeCatalog";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdatePrice: (equipmentId: string, newPrice: number) => void;
  onRemoveItem: (equipmentId: string) => void;
  onContinue: () => void;
}

export function CartModal({
  isOpen,
  onClose,
  cartItems,
  onUpdatePrice,
  onRemoveItem,
  onContinue,
}: CartModalProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");

  if (!isOpen) return null;

  const handleStartEdit = (item: CartItem) => {
    setEditingId(item.equipment.id);
    setEditPrice(item.customPrice.toString());
  };

  const handleSaveEdit = (equipmentId: string) => {
    const newPrice = parseFloat(editPrice);
    if (!isNaN(newPrice) && newPrice > 0) {
      onUpdatePrice(equipmentId, newPrice);
    }
    setEditingId(null);
    setEditPrice("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditPrice("");
  };

  const totalAmount = cartItems.reduce((sum, item) => sum + item.customPrice, 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-end">
      <div className="bg-white h-full w-[480px] flex flex-col shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="border-b border-gray-200 p-6 flex items-center justify-between bg-gradient-to-b from-[#ff6900] to-[#ff8533]">
          <div className="flex items-center gap-3 text-white">
            <ShoppingCart className="w-6 h-6" />
            <div>
              <h2 className="font-['Arimo',sans-serif] font-normal text-[20px]">
                Carrito de Reserva
              </h2>
              <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#ffedd4]">
                {cartItems.length} {cartItems.length === 1 ? "equipo" : "equipos"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart className="w-16 h-16 text-gray-300 mb-4" />
              <p className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-500">
                Tu carrito está vacío
              </p>
              <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-400 mt-2">
                Agrega equipos desde el catálogo
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.equipment.id}
                  className="bg-white rounded-[10px] border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-4 p-4">
                    {/* Image */}
                    <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                      <ImageWithFallback
                        src={item.equipment.image}
                        alt={item.equipment.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-['Arimo',sans-serif] font-normal text-[14px] text-neutral-950 mb-1 truncate">
                        {item.equipment.name}
                      </h3>
                      <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565] mb-2">
                        {item.equipment.category}
                      </p>

                      {/* Price Editor */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                            Precio Base:
                          </span>
                          <span className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-400 line-through">
                            ${item.equipment.basePrice.toLocaleString()}
                          </span>
                        </div>

                        {editingId === item.equipment.id ? (
                          <div className="flex items-center gap-2">
                            <span className="font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                              Precio:
                            </span>
                            <input
                              type="number"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              className="flex-1 bg-[#f3f3f5] rounded-[6px] px-2 py-1 text-[14px] font-['Arimo',sans-serif] outline-none focus:ring-2 focus:ring-[#ff6900]"
                              placeholder="Precio"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveEdit(item.equipment.id)}
                              className="p-1 bg-green-50 hover:bg-green-100 rounded text-green-600"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-1 bg-red-50 hover:bg-red-100 rounded text-red-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                                Precio:
                              </span>
                              <span className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#ff6900]">
                                ${item.customPrice.toLocaleString()}/día
                              </span>
                            </div>
                            <button
                              onClick={() => handleStartEdit(item)}
                              className="p-1 hover:bg-gray-100 rounded transition-colors"
                              title="Editar precio"
                            >
                              <Edit2 className="w-4 h-4 text-gray-600" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => onRemoveItem(item.equipment.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors self-start"
                      title="Eliminar"
                    >
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="border-t border-gray-200 p-6 space-y-4 bg-gray-50">
            {/* Total */}
            <div className="flex items-center justify-between">
              <span className="font-['Arimo',sans-serif] font-normal text-[16px] text-neutral-950">
                Total Estimado:
              </span>
              <span className="font-['Arimo',sans-serif] font-normal text-[24px] text-[#ff6900]">
                ${totalAmount.toLocaleString()}/día
              </span>
            </div>

            <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-[#6a7282]">
              Los precios pueden ser ajustados según disponibilidad y condiciones del
              proyecto
            </p>

            {/* Continue Button */}
            <button
              onClick={onContinue}
              className="w-full bg-[#ff6900] text-white rounded-[8px] h-[48px] font-['Arimo',sans-serif] text-[14px] hover:bg-[#ff7a1a] transition-colors"
            >
              Continuar Pedido
            </button>

            <button
              onClick={onClose}
              className="w-full bg-white border border-gray-300 text-gray-700 rounded-[8px] h-[40px] font-['Arimo',sans-serif] text-[14px] hover:bg-gray-50 transition-colors"
            >
              Seguir Navegando
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
