import { useState } from "react";
import { SidebarNew } from "./SidebarNew";
import { DashboardView } from "./DashboardView";
import { Compras } from "./Compras";
import { Orders } from "./Orders";
import { Devoluciones } from "./Devoluciones";
import { PagosGestion } from "./PagosGestion";
import { ClientesSimple } from "./ClientesSimple";
import { Bodegas } from "./Bodegas";
import { Subalquiler } from "./Subalquiler";
import { GestionUsuarios } from "./GestionUsuarios";
import { Inventory } from "./Inventory";
import { Categorias } from "./Categorias";
import { Proveedores } from "./Proveedores";
import { Proyectos } from "./Proyectos";
import { Ventas } from "./Ventas";
import { Abonos } from "./Abonos";
import { GestionEmpleados } from "./GestionEmpleados";
import { Domicilios } from "./Domicilios";
import { Maquinaria } from "./Maquinaria";
import { Mantenimientos } from "./Mantenimientos";
import { Pedidos } from "./Pedidos";
import { Usuarios } from "./Usuarios";

export type ViewType =
  | "dashboard"
  | "usuarios"
  | "compras"
  | "proveedores"
  | "subalquiler"
  | "proyectos"
  | "pedidos"
  | "domicilios"
  | "maquinaria"
  | "mantenimientos"
  | "empleados"
  | "ventas"
  | "clientes"
  | "abonos";

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [currentView, setCurrentView] = useState<ViewType>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return <DashboardView />;
      case "compras":
        return <Compras />;
      case "proveedores":
        return <Proveedores />;
      case "subalquiler":
        return <Subalquiler />;
      case "proyectos":
        return <Proyectos />;
      case "pedidos":
        return <Pedidos />;
      case "domicilios":
        return <Domicilios />;
      case "maquinaria":
        return <Maquinaria />;
      case "mantenimientos":
        return <Mantenimientos />;
      case "empleados":
        return <GestionEmpleados />;
      case "ventas":
        return <Ventas />;
      case "clientes":
        return <ClientesSimple />;
      case "abonos":
        return <Abonos />;
      case "usuarios":
        return <Usuarios />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar fijo */}
      <SidebarNew
        currentView={currentView}
        onViewChange={setCurrentView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onLogout={onLogout}
      />

      {/* Área principal */}
      <main
        className={`flex-1 transition-all duration-300 ${
          sidebarCollapsed ? "ml-16 md:ml-20" : "ml-56 md:ml-64"
        }`}
      >
        <div
          className="p-4 md:p-6 lg:p-8 overflow-y-auto"
          style={{
            maxHeight: "100vh",
          }}
        >
          {renderView()}
        </div>
      </main>
    </div>
  );
}