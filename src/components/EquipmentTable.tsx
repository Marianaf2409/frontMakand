import { MoreVertical } from "lucide-react";
import { Badge } from "./ui/badge";

interface Equipment {
  id: string;
  name: string;
  location: string;
  rentalDate: string;
  returnDate: string;
  dailyRate: string;
  status: "available" | "rented" | "maintenance";
}

const equipmentData: Equipment[] = [
  {
    id: "PRD-001",
    name: "Excavadora CAT 320",
    location: "Industrias CAT, S.A.",
    rentalDate: "01/11/2025",
    returnDate: "15/11/2025",
    dailyRate: "$1,200.00",
    status: "rented",
  },
  {
    id: "PRD-002",
    name: "Grúa KION 50t",
    location: "Infraestructura SPS",
    rentalDate: "03/11/2025",
    returnDate: "20/11/2025",
    dailyRate: "$2,500.00",
    status: "rented",
  },
  {
    id: "PRD-003",
    name: "Compactadora Vibrante",
    location: "Constructora D-Mart",
    rentalDate: "05/11/2025",
    returnDate: "10/11/2025",
    dailyRate: "$450.00",
    status: "maintenance",
  },
  {
    id: "PRD-004",
    name: "Retroexcavadora JCB",
    location: "Obra Providencia 100",
    rentalDate: "07/11/2025",
    returnDate: "30/11/2025",
    dailyRate: "$850.00",
    status: "rented",
  },
];

export function EquipmentTable() {
  const getStatusBadge = (status: Equipment["status"]) => {
    const variants = {
      available: { label: "Disponible", className: "bg-green-100 text-green-700" },
      rented: { label: "Alquilado", className: "bg-blue-100 text-blue-700" },
      maintenance: { label: "Mantenimiento", className: "bg-yellow-100 text-yellow-700" },
    };
    const variant = variants[status];
    return (
      <Badge className={`${variant.className} rounded-[6px] px-[8px] py-[4px] font-['Arimo',sans-serif] font-normal text-[12px]`}>
        {variant.label}
      </Badge>
    );
  };

  return (
    <div className="bg-white relative rounded-[14px]">
      <div
        aria-hidden="true"
        className="absolute border border-gray-200 border-solid inset-0 pointer-events-none rounded-[14px]"
      />
      <div className="p-[25px]">
        <h3 className="font-['Arimo',sans-serif] font-normal leading-[27px] text-[18px] text-gray-800 mb-[20px]">
          Análisis Detallado
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="pb-3 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    ID
                  </p>
                </th>
                <th className="pb-3 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Cliente
                  </p>
                </th>
                <th className="pb-3 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Proyecto
                  </p>
                </th>
                <th className="pb-3 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Fecha Pedido
                  </p>
                </th>
                <th className="pb-3 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Estado
                  </p>
                </th>
                <th className="pb-3 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Precio
                  </p>
                </th>
                <th className="pb-3 text-left">
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-500">
                    Total
                  </p>
                </th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {equipmentData.map((item) => (
                <tr key={item.id} className="border-b border-gray-100">
                  <td className="py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                      {item.id}
                    </p>
                  </td>
                  <td className="py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                      {item.name}
                    </p>
                  </td>
                  <td className="py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">
                      {item.location}
                    </p>
                  </td>
                  <td className="py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-600">
                      {item.rentalDate}
                    </p>
                  </td>
                  <td className="py-4">{getStatusBadge(item.status)}</td>
                  <td className="py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                      {item.dailyRate}
                    </p>
                  </td>
                  <td className="py-4">
                    <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                      {item.dailyRate}
                    </p>
                  </td>
                  <td className="py-4">
                    <button className="p-1 hover:bg-gray-50 rounded">
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
