import { useState } from "react";
import svgPaths from "../imports/svg-gj6u9rurnh";

interface CartItem {
  id: string;
  name: string;
  image: string;
  customPrice: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdatePrice: (id: string, newPrice: number) => void;
  onRemoveItem: (id: string) => void;
  onContinue: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdatePrice,
  onRemoveItem,
  onContinue,
}: CartDrawerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");

  if (!isOpen) return null;

  const total = items.reduce((sum, item) => sum + item.customPrice, 0);

  const handleStartEdit = (item: CartItem) => {
    setEditingId(item.id);
    setEditPrice(item.customPrice.toString());
  };

  const handleSaveEdit = (id: string) => {
    const newPrice = parseFloat(editPrice);
    if (!isNaN(newPrice) && newPrice > 0) {
      onUpdatePrice(id, newPrice);
    }
    setEditingId(null);
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-[383px] bg-white shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] z-50 flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Cart Icon */}
              <svg className="w-5 h-5" fill="none" viewBox="0 0 20 20">
                <g clipPath="url(#clip0_24_445)">
                  <path
                    d={svgPaths.p32514c00}
                    stroke="#FF6B1A"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.66667"
                  />
                  <path
                    d={svgPaths.p2734ea00}
                    stroke="#FF6B1A"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.66667"
                  />
                  <path
                    d={svgPaths.p35b01b80}
                    stroke="#FF6B1A"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.66667"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_24_445">
                    <rect fill="white" height="20" width="20" />
                  </clipPath>
                </defs>
              </svg>
              <h2 className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#1a1a2e]">
                Carrito de Reserva
              </h2>
              <div className="bg-[#ff6b1a] rounded-full px-2 py-0.5">
                <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-white">
                  {items.length}
                </p>
              </div>
            </div>
            {/* Close Button */}
            <button
              onClick={onClose}
              className="hover:bg-gray-100 rounded p-1 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 20 20">
                <path
                  d={svgPaths.p354ab980}
                  stroke="#717182"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.66667"
                />
                <path
                  d={svgPaths.p2a4db200}
                  stroke="#717182"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.66667"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">
                Tu carrito está vacío
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#f8f9fa] rounded-[10px] p-3"
                >
                  <div className="flex gap-3">
                    {/* Image */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded object-cover"
                    />

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#1a1a2e] mb-1">
                        {item.name}
                      </p>

                      {/* Price Editor */}
                      {editingId === item.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            className="flex-1 bg-[#f3f3f5] rounded-[8px] h-[28px] px-3 font-['Arimo',sans-serif] text-[14px] outline-none"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveEdit(item.id)}
                            className="bg-[#ff6b1a] rounded-[8px] w-[26px] h-[28px] flex items-center justify-center hover:bg-[#ff7a1a] transition-colors"
                          >
                            <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-white">
                              ✓
                            </p>
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-[#ff6b1a]">
                            ${item.customPrice.toLocaleString()}/día
                          </p>
                          <button
                            onClick={() => handleStartEdit(item)}
                            className="hover:bg-gray-200 rounded p-1 transition-colors"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 12 12">
                              <path
                                d={svgPaths.p39d28ac0}
                                stroke="#717182"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="hover:bg-gray-200 rounded p-1 transition-colors self-start"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
                        <path
                          d="M0.666667 0.666667V4.66667"
                          stroke="#717182"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.33333"
                        />
                        <path
                          d="M0.666667 0.666667V4.66667"
                          stroke="#717182"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.33333"
                        />
                        <path
                          d={svgPaths.p3f1e40}
                          stroke="#717182"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.33333"
                        />
                        <path
                          d="M0.666667 0.666667H12.6667"
                          stroke="#717182"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.33333"
                        />
                        <path
                          d={svgPaths.p3a97aa70}
                          stroke="#717182"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.33333"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#717182]">
                Total Estimado
              </p>
              <p className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#ff6b1a]">
                ${total.toLocaleString()}/día
              </p>
            </div>
            <button
              onClick={onContinue}
              className="w-full bg-[#ff6b1a] rounded-[8px] h-[36px] font-['Arimo',sans-serif] font-normal text-[14px] text-white hover:bg-[#ff7a1a] transition-colors"
            >
              Continuar al Pedido
            </button>
          </div>
        )}
      </div>
    </>
  );
}
