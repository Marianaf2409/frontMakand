import { Package, ShoppingCart, DollarSign, TrendingUp, Calendar, Users } from "lucide-react";
import { useTheme } from "./ThemeContext";

export function DashboardView() {
  const theme = useTheme();

  const stats = [
    {
      title: "Total Equipos",
      value: "156",
      subtitle: "En inventario",
      icon: Package,
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Pedidos Activos",
      value: "23",
      subtitle: "En proceso",
      icon: ShoppingCart,
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Clientes Activos",
      value: "47",
      subtitle: "Registrados",
      icon: Users,
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      title: "Ingresos Mensuales",
      value: "C$ 245,680",
      subtitle: "Noviembre 2025",
      icon: DollarSign,
      bgColor: "bg-orange-100",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="font-['Arimo',sans-serif] font-normal leading-[36px] text-[20px] md:text-[24px] text-gray-800 mb-2">
          🏠 Panel Principal
        </h1>
        <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[14px] md:text-[16px] text-gray-500">
          Resumen general del sistema de alquiler de equipos
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-[14px] border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
              </div>
              <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500 mb-1">
                {stat.title}
              </p>
              <p className="font-['Arimo',sans-serif] font-normal text-[30px] text-gray-800 mb-1">
                {stat.value}
              </p>
              <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-500">
                {stat.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Info Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Actividad Reciente */}
        <div className="bg-white rounded-[14px] border border-gray-200 p-6">
          <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] text-gray-800 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" style={{ color: theme.primaryColor }} />
            Actividad Reciente
          </h2>
          <div className="space-y-3">
            {[
              { text: "Nuevo pedido ORD-024 creado", time: "Hace 5 min" },
              { text: "Pago recibido C$ 15,000", time: "Hace 15 min" },
              { text: "Equipo devuelto: Excavadora CAT", time: "Hace 1 hora" },
              { text: "Cliente nuevo registrado", time: "Hace 2 horas" },
            ].map((activity, idx) => (
              <div key={idx} className="flex items-start justify-between p-3 rounded-lg hover:bg-gray-50">
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{activity.text}</p>
                <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 whitespace-nowrap ml-2">
                  {activity.time}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Estadísticas Rápidas */}
        <div className="bg-white rounded-[14px] border border-gray-200 p-6">
          <h2 className="font-['Arimo',sans-serif] font-normal text-[18px] text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" style={{ color: theme.primaryColor }} />
            Estadísticas del Mes
          </h2>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-600">Equipos en Alquiler</p>
                <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800 font-medium">68</p>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full" style={{ width: "44%" }}></div>
              </div>
              <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">44% de ocupación</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-600">Pagos Pendientes</p>
                <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800 font-medium">C$ 89,450</p>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500 rounded-full" style={{ width: "27%" }}></div>
              </div>
              <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">12 facturas por cobrar</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="font-['Arimo',sans-serif] text-[14px] text-gray-600">Pedidos Completados</p>
                <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800 font-medium">87</p>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: "78%" }}></div>
              </div>
              <p className="font-['Arimo',sans-serif] text-[12px] text-gray-500 mt-1">+18% vs mes anterior</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
