import { LogOut, ShoppingCart, User } from "lucide-react";
import { useTheme } from "./ThemeContext";

interface EmployeeHeaderProps {
  cartItemsCount: number;
  onCartClick: () => void;
  onLogout: () => void;
}

export function EmployeeHeader({ cartItemsCount, onCartClick, onLogout }: EmployeeHeaderProps) {
  const theme = useTheme();

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-[1600px] mx-auto px-8 py-4 flex items-center justify-between">
        {/* Logo & Navigation */}
        <div className="flex items-center gap-8">
          <div
            className="h-[40px] rounded-[10px] px-4 flex items-center"
            style={{ backgroundColor: theme.primaryColor }}
          >
            <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[16px] text-white">
              MakandSMR
            </p>
          </div>
          <nav className="flex gap-6">
            <button
              className="font-['Arimo',sans-serif] font-normal text-[16px]"
              style={{ color: theme.primaryColor }}
            >
              Inicio
            </button>
            <button className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#4a5565] hover:text-[#2563eb] transition-colors">
              Catálogo
            </button>
          </nav>
        </div>

        {/* User Info & Actions */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[#4a5565]">
            <User className="w-5 h-5" />
            <span className="font-['Arimo',sans-serif] font-normal text-[14px]">
              Empleado: Juan Pérez
            </span>
          </div>

          {/* Cart Button */}
          <button
            onClick={onCartClick}
            className="relative text-white rounded-lg px-4 py-2 flex items-center gap-2 transition-colors"
            style={{ backgroundColor: theme.primaryColor }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.primaryHover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme.primaryColor;
            }}
          >
            <ShoppingCart className="w-5 h-5" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-[12px] font-bold">
                {cartItemsCount}
              </span>
            )}
          </button>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="bg-red-50 hover:bg-red-100 text-red-600 rounded-lg px-4 py-2 flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="font-['Arimo',sans-serif] font-normal text-[14px]">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}