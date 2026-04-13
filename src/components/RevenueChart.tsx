import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

const data = [
  { month: "Ene", revenue: 25000 },
  { month: "Feb", revenue: 28000 },
  { month: "Mar", revenue: 35000 },
  { month: "Abr", revenue: 42000 },
  { month: "May", revenue: 38000 },
  { month: "Jun", revenue: 45000 },
  { month: "Jul", revenue: 52000 },
  { month: "Ago", revenue: 58000 },
  { month: "Sep", revenue: 65000 },
  { month: "Oct", revenue: 72000 },
  { month: "Nov", revenue: 78000 },
  { month: "Dic", revenue: 85000 },
];

export function RevenueChart() {
  return (
    <div className="bg-white relative rounded-[14px]">
      <div
        aria-hidden="true"
        className="absolute border border-gray-200 border-solid inset-0 pointer-events-none rounded-[14px]"
      />
      <div className="p-[25px]">
        <h3 className="font-['Arimo',sans-serif] font-normal leading-[27px] text-[18px] text-gray-800 mb-[20px]">
          Evolución de Ingresos Mensuales
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF6B35" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#FF6B35" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="month"
              stroke="#6B7280"
              tick={{ fontSize: 12, fontFamily: "Inter, sans-serif" }}
              tickLine={{ stroke: "#6B7280" }}
            />
            <YAxis
              stroke="#6B7280"
              tick={{ fontSize: 12, fontFamily: "Inter, sans-serif" }}
              tickLine={{ stroke: "#6B7280" }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#FF6B35"
              strokeWidth={2}
              fill="url(#colorRevenue)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
