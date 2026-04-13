import { useState } from "react";
import {
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Wrench,
  LogOut,
  UserCircle,
  ShoppingCart,
  FolderOpen,
  DollarSign,
  Receipt,
  Users,
  Truck,
  FileText,
  MapPin,
  HardHat,
  UserCog,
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

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  submenu?: MenuItem[];
}

export function SidebarNew({
  currentView,
  onViewChange,
  collapsed,
  onToggleCollapse,
  onLogout,
}: SidebarProps) {
  const theme = useTheme();
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  // 🎯 NUEVA ESTRUCTURA DE NAVEGACIÓN
  const menuItems: MenuItem[] = [
    { 
      id: "dashboard", 
      label: "Dashboard", 
      icon: LayoutDashboard 
    },
    { 
      id: "usuarios", 
      label: "Usuarios", 
      icon: Users 
    },
    // 🛒 MÓDULO COMPRAS
    {
      id: "modulo-compras",
      label: "Compras",
      icon: ShoppingCart,
      submenu: [
        { id: "compras", label: "Compras", icon: Receipt },
        { id: "proveedores", label: "Proveedores", icon: Users },
        { id: "subalquiler", label: "Subalquiler", icon: Truck },
      ]
    },
    // 🏗️ MÓDULO PROYECTOS
    {
      id: "modulo-proyectos",
      label: "Proyectos",
      icon: FolderOpen,
      submenu: [
        { id: "proyectos", label: "Proyectos", icon: FolderOpen },
        // Pedido con subnivel
        {
          id: "pedido-parent",
          label: "Pedido",
          icon: FileText,
          submenu: [
            { id: "pedidos", label: "Pedido", icon: FileText },
            { id: "domicilios", label: "Domicilios", icon: MapPin },
            { id: "maquinaria", label: "Maquinaria", icon: HardHat },
          ]
        },
        { id: "empleados", label: "Empleados", icon: UserCog },
      ]
    },
    // 💰 MÓDULO VENTAS
    {
      id: "modulo-ventas",
      label: "Ventas",
      icon: DollarSign,
      submenu: [
        { id: "ventas", label: "Ventas", icon: DollarSign },
        { id: "clientes", label: "Clientes", icon: Users },
        { id: "abonos", label: "Abonos", icon: Receipt },
      ]
    },
  ];

  const toggleMenu = (menuId: string) => {
    if (expandedMenus.includes(menuId)) {
      setExpandedMenus(expandedMenus.filter(id => id !== menuId));
    } else {
      setExpandedMenus([...expandedMenus, menuId]);
    }
  };

  const isMenuExpanded = (menuId: string) => expandedMenus.includes(menuId);

  const isMenuActive = (item: MenuItem): boolean => {
    if (item.id === currentView) return true;
    if (item.submenu) {
      return item.submenu.some(sub => isMenuActive(sub));
    }
    return false;
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    const Icon = item.icon;
    const hasSubmenu = item.submenu && item.submenu.length > 0;
    const isExpanded = isMenuExpanded(item.id);
    const isActive = isMenuActive(item);
    const isClickable = !item.id.startsWith("modulo-") && !item.id.endsWith("-parent");

    return (
      <div key={item.id}>
        <button
          onClick={() => {
            if (hasSubmenu) {
              toggleMenu(item.id);
            } else if (isClickable) {
              onViewChange(item.id as ViewType);
            }
          }}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            isActive && isClickable
              ? "text-white"
              : "text-gray-700 hover:bg-gray-50"
          }`}
          style={{
            paddingLeft: `${16 + level * 16}px`,
            backgroundColor: isActive && isClickable ? theme.primaryColor : undefined
          }}
          title={collapsed ? item.label : undefined}
        >
          <Icon className="w-5 h-5 shrink-0" />
          {!collapsed && (
            <>
              <span className="font-['Arimo',sans-serif] font-normal text-[14px] flex-1 text-left">
                {item.label}
              </span>
              {hasSubmenu && (
                isExpanded ? 
                  <ChevronUp className="w-4 h-4 shrink-0" /> : 
                  <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </>
          )}
        </button>

        {/* Submenu */}
        {hasSubmenu && !collapsed && isExpanded && (
          <div className="mt-1 space-y-1">
            {item.submenu!.map(subItem => renderMenuItem(subItem, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-40 ${
        collapsed ? "w-[80px]" : "w-[280px]"
      }`}
    >
      {/* Header */}
      <div className="h-[80px] border-b border-gray-200 flex items-center justify-between px-6">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div
              className="rounded-lg p-2"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Wrench className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-['Arimo',sans-serif] font-normal text-[16px] text-gray-800">
                Makand
              </h1>
              <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-500">
                Admin Panel
              </p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="mx-auto">
            <div
              className="rounded-lg p-2"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Wrench className="w-6 h-6 text-white" />
            </div>
          </div>
        )}
      </div>

      {/* Toggle Button */}
      <div className="px-4 py-4">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
          title={collapsed ? "Expandir menú" : "Colapsar menú"}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5 text-gray-600" />
          ) : (
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="px-4 space-y-1 overflow-y-auto" style={{ maxHeight: "calc(100vh - 280px)" }}>
        {menuItems.map(item => renderMenuItem(item))}
      </nav>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-200 space-y-4 bg-white">
        {!collapsed && (
          <>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <UserCircle className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                  Admin User
                </p>
                <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-500">
                  admin@makand.com
                </p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="font-['Arimo',sans-serif] font-normal text-[14px]">
                Cerrar Sesión
              </span>
            </button>
          </>
        )}
        {collapsed && (
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
            title="Cerrar Sesión"
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
      </div>
    </aside>
  );
}