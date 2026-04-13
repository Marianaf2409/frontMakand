import {
  LayoutDashboard,
  Package,
  FileText,
  Users,
  CreditCard,
  UserCircle,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Wrench,
  LogOut,
  UserPlus,
  ShoppingCart,
  UserCog,
  DollarSign,
  Warehouse,
  Truck,
  ClipboardList,
} from "lucide-react";
import type { ViewType } from "./Dashboard";
import { useTheme } from "./ThemeContext";

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onLogout: () => void;
}

export function Sidebar({
  currentView,
  onViewChange,
  collapsed,
  onToggleCollapse,
  onLogout,
}: SidebarProps) {
  const theme = useTheme();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "stock", label: "Stock", icon: Package },
    { id: "inventory", label: "Inventario", icon: ClipboardList },
    { id: "bodegas", label: "Bodegas", icon: Warehouse },
    { id: "subalquiler", label: "Subalquiler", icon: Truck },
    { id: "orders", label: "Pedidos", icon: ShoppingCart },
    { id: "payments", label: "Pagos", icon: DollarSign },
    { id: "register", label: "Gestión de Usuarios", icon: UserCog },
  ];

  return (
    <aside
      className={`h-screen bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ${
        collapsed ? "w-16 md:w-20" : "w-56 md:w-64"
      }`}
    >
      {/* Logo */}
      <div
        className={`h-16 md:h-20 flex items-center ${
          collapsed ? "justify-center px-2 md:px-4" : "justify-between px-4 md:px-6"
        } border-b border-gray-200`}
      >
        {!collapsed && (
          <h1
            className="font-['Arimo',sans-serif] font-normal text-[18px] md:text-[22px]"
            style={{ color: theme.primaryColor }}
          >
            RentMaster
          </h1>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1.5 md:p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
          ) : (
            <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
          )}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto py-3 md:py-4 px-2 md:px-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as ViewType)}
              className={`w-full flex items-center gap-2 md:gap-3 px-2 md:px-3 py-2 md:py-2.5 mb-1 md:mb-1.5 rounded-lg transition-colors ${
                collapsed ? "justify-center" : ""
              } ${
                isActive
                  ? "text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
              style={
                isActive
                  ? { backgroundColor: theme.primaryColor }
                  : undefined
              }
              title={collapsed ? item.label : undefined}
            >
              <Icon className={`${collapsed ? "w-4 h-4 md:w-5 md:h-5" : "w-4 h-4 md:w-5 md:h-5"}`} />
              {!collapsed && (
                <span className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px]">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className={`p-2 md:p-3 border-t border-gray-200`}>
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-2 md:gap-3 px-2 md:px-3 py-2 md:py-2.5 rounded-lg transition-colors text-red-600 hover:bg-red-50 ${
            collapsed ? "justify-center" : ""
          }`}
          title={collapsed ? "Cerrar Sesión" : undefined}
        >
          <LogOut className={`${collapsed ? "w-4 h-4 md:w-5 md:h-5" : "w-4 h-4 md:w-5 md:h-5"}`} />
          {!collapsed && (
            <span className="font-['Arimo',sans-serif] font-normal text-[13px] md:text-[14px]">
              Cerrar Sesión
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}