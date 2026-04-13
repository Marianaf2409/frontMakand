import { useState } from "react";
import { BarChart3, TrendingUp, Calendar, DollarSign, Package } from "lucide-react";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeContext";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

type PeriodType = "weekly" | "monthly" | "yearly";

export function Reports() {
  const theme = useTheme();
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>("monthly");

  // Datos de ingresos por período
  const monthlyData = [
    { name: "Ene", ingresos: 45000 },
    { name: "Feb", ingresos: 52000 },
    { name: "Mar", ingresos: 48000 },
    { name: "Abr", ingresos: 61000 },
    { name: "May", ingresos: 55000 },
    { name: "Jun", ingresos: 67000 },
    { name: "Jul", ingresos: 73000 },
    { name: "Ago", ingresos: 69000 },
    { name: "Sep", ingresos: 74000 },
    { name: "Oct", ingresos: 82000 },
    { name: "Nov", ingresos: 78000 },
    { name: "Dic", ingresos: 85000 },
  ];

  const weeklyData = [
    { name: "Sem 1", ingresos: 18000 },
    { name: "Sem 2", ingresos: 22000 },
    { name: "Sem 3", ingresos: 19500 },
    { name: "Sem 4", ingresos: 23500 },
  ];

  const yearlyData = [
    { name: "2021", ingresos: 580000 },
    { name: "2022", ingresos: 720000 },
    { name: "2023", ingresos: 840000 },
    { name: "2024", ingresos: 950000 },
    { name: "2025", ingresos: 789000 },
  ];

  // Datos de ingresos por equipos
  const equipmentData = [
    { name: "Excavadoras", ingresos: 185000, color: "#FF6B35" },
    { name: "Retroexcavadoras", ingresos: 142000, color: "#008236" },
    { name: "Compactadores", ingresos: 98000, color: "#0EA5E9" },
    { name: "Mezcladoras", ingresos: 76000, color: "#F59E0B" },
    { name: "Otros", ingresos: 54000, color: "#6B7280" },
  ];

  const getDataByPeriod = () => {
    switch (selectedPeriod) {
      case "weekly":
        return weeklyData;
      case "yearly":
        return yearlyData;
      default:
        return monthlyData;
    }
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case "weekly":
        return "Semanal";
      case "yearly":
        return "Anual";
      default:
        return "Mensual";
    }
  };

  const totalIngresos = getDataByPeriod().reduce((sum, item) => sum + item.ingresos, 0);
  const totalEquipos = equipmentData.reduce((sum, item) => sum + item.ingresos, 0);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="font-['Arimo',sans-serif] font-normal leading-[36px] text-[20px] md:text-[24px] text-gray-800 mb-2">
          Reportes e Ingresos
        </h1>
        <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[14px] md:text-[16px] text-gray-500">
          Análisis detallado de ingresos y rendimiento del negocio
        </p>
      </div>

      {/* Selector de Período */}
      <div className="bg-white rounded-[14px] border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-gray-600" />
            <p className="font-['Arimo',sans-serif] text-[16px] text-gray-800">Período de Análisis</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setSelectedPeriod("weekly")}
              variant={selectedPeriod === "weekly" ? "default" : "outline"}
              className="font-['Arimo',sans-serif]"
              style={selectedPeriod === "weekly" ? { backgroundColor: theme.primaryColor } : {}}
            >
              Semanal
            </Button>
            <Button
              onClick={() => setSelectedPeriod("monthly")}
              variant={selectedPeriod === "monthly" ? "default" : "outline"}
              className="font-['Arimo',sans-serif]"
              style={selectedPeriod === "monthly" ? { backgroundColor: theme.primaryColor } : {}}
            >
              Mensual
            </Button>
            <Button
              onClick={() => setSelectedPeriod("yearly")}
              variant={selectedPeriod === "yearly" ? "default" : "outline"}
              className="font-['Arimo',sans-serif]"
              style={selectedPeriod === "yearly" ? { backgroundColor: theme.primaryColor } : {}}
            >
              Anual
            </Button>
          </div>
        </div>
      </div>

      {/* Cards de Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-[14px] border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">Ingresos Totales ({getPeriodLabel()})</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[32px] text-gray-800">${totalIngresos.toLocaleString()}</p>
        </div>

        <div className="bg-white rounded-[14px] border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-5 h-5" style={{ color: theme.primaryColor }} />
            <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">Ingresos por Equipos</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[32px] text-gray-800">${totalEquipos.toLocaleString()}</p>
        </div>

        <div className="bg-white rounded-[14px] border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <p className="font-['Arimo',sans-serif] text-[14px] text-gray-500">Crecimiento</p>
          </div>
          <p className="font-['Arimo',sans-serif] text-[32px] text-gray-800">+18.5%</p>
        </div>
      </div>

      {/* Gráfico de Ingresos por Período */}
      <div className="bg-white rounded-[14px] border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-5 h-5" style={{ color: theme.primaryColor }} />
          <h2 className="font-['Arimo',sans-serif] text-[18px] text-gray-800">
            Ingresos {getPeriodLabel()}
          </h2>
        </div>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={getDataByPeriod()}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="name" tick={{ fontFamily: "Arimo", fontSize: 12 }} stroke="#6B7280" />
            <YAxis tick={{ fontFamily: "Arimo", fontSize: 12 }} stroke="#6B7280" />
            <Tooltip
              contentStyle={{
                fontFamily: "Arimo",
                backgroundColor: "#FFF",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
              }}
              formatter={(value: number) => `$${value.toLocaleString()}`}
            />
            <Legend wrapperStyle={{ fontFamily: "Arimo", fontSize: 14 }} />
            <Bar dataKey="ingresos" fill={theme.primaryColor} radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de Ingresos por Equipos */}
      <div className="bg-white rounded-[14px] border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Package className="w-5 h-5" style={{ color: theme.primaryColor }} />
          <h2 className="font-['Arimo',sans-serif] text-[18px] text-gray-800">
            Ingresos por Tipo de Equipo
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Gráfico de Pastel */}
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={equipmentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="ingresos"
                >
                  {equipmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    fontFamily: "Arimo",
                    backgroundColor: "#FFF",
                    border: "1px solid #E5E7EB",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => `$${value.toLocaleString()}`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Tabla de Detalles */}
          <div className="space-y-3">
            {equipmentData.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: item.color }}></div>
                  <p className="font-['Arimo',sans-serif] text-[14px] text-gray-800">{item.name}</p>
                </div>
                <p className="font-['Arimo',sans-serif] text-[16px] text-gray-900">
                  ${item.ingresos.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
