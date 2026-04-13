import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";

const data = [
  { name: "Disponibles", value: 45 },
  { name: "Alquilados", value: 35 },
  { name: "Mantenimiento", value: 15 },
  { name: "Reservados", value: 5 },
];

const COLORS = ["#3B82F6", "#FF6B35", "#6B7280", "#10B981"];

export function EquipmentStatusChart() {
  return (
    <div className="bg-white relative rounded-[14px]">
      <div
        aria-hidden="true"
        className="absolute border border-gray-200 border-solid inset-0 pointer-events-none rounded-[14px]"
      />
      <div className="p-[25px]">
        <h3 className="font-['Arimo',sans-serif] font-normal leading-[27px] text-[18px] text-gray-800 mb-[20px]">
          Distribución de Equipos
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              formatter={(value) => (
                <span className="font-['Inter',sans-serif] text-[12px] text-gray-500">
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
