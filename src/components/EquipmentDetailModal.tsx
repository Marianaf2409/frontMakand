import { X, Wrench, Calendar } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import type { Equipment } from "./EmployeeCatalog";

interface EquipmentDetailModalProps {
  equipment: Equipment;
  onClose: () => void;
  onReserve: (equipment: Equipment) => void;
}

export function EquipmentDetailModal({
  equipment,
  onClose,
  onReserve,
}: EquipmentDetailModalProps) {
  const getStatusBadge = (status: Equipment["status"]) => {
    const variants = {
      available: { label: "Disponible", className: "bg-[#00c950] text-white" },
      rented: { label: "Alquilado", className: "bg-[#ff6900] text-white" },
      maintenance: { label: "Mantenimiento", className: "bg-[#ffc107] text-white" },
    };
    return variants[status];
  };

  const statusBadge = getStatusBadge(equipment.status);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-8">
      <div className="bg-white rounded-[14px] max-w-[900px] w-full max-h-[90vh] overflow-y-auto">
        {/* Header with back button */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-[#4a5565] hover:text-[#ff6900] transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span className="font-['Arimo',sans-serif] font-normal text-[14px]">
              Volver al catálogo
            </span>
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="p-6">
          {/* Equipment Image */}
          <div className="relative h-[387px] rounded-[10px] overflow-hidden mb-6">
            <ImageWithFallback
              src={equipment.image}
              alt={equipment.name}
              className="w-full h-full object-cover"
            />
            <div
              className={`absolute top-4 right-4 ${statusBadge.className} h-[22px] rounded-[8px] px-[9px] py-[3px] flex items-center justify-center`}
            >
              <p className="font-['Arimo',sans-serif] font-normal leading-[16px] text-[12px]">
                {statusBadge.label}
              </p>
            </div>
          </div>

          {/* Equipment Info */}
          <div className="space-y-4 mb-6">
            <h1 className="font-['Arimo',sans-serif] font-normal leading-[32px] text-[24px] text-neutral-950">
              {equipment.name}
            </h1>
            <p className="font-['Arimo',sans-serif] font-normal leading-[24px] text-[16px] text-[#4a5565]">
              {equipment.category}
            </p>

            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#4a5565]">
                Precio Base:
              </span>
              <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#ff6900]">
                ${equipment.basePrice.toLocaleString()}/día
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#4a5565]">
                N° Serie:
              </span>
              <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-neutral-950">
                {equipment.serialNumber}
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#4a5565]">
                Fecha de Adquisición:
              </span>
              <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-neutral-950">
                {equipment.acquisitionDate}
              </span>
            </div>
          </div>

          {/* Technical Specifications */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-[#ff6900] bg-opacity-10 rounded flex items-center justify-center">
                <span className="text-[#ff6900]">📋</span>
              </div>
              <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-neutral-950">
                Especificaciones Técnicas
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(equipment.specs).map(([key, value]) => {
                const labels: Record<string, string> = {
                  weight: "Peso:",
                  motorPower: "Potencia del Motor:",
                  bucketCapacity: "Capacidad del Cucharón:",
                  maxReach: "Alcance Máximo:",
                  excavationDepth: "Profundidad de Excavación:",
                  dischargeHeight: "Altura de Descarga:",
                  fuel: "Combustible:",
                  year: "Año:",
                };
                if (value === "N/A") return null;
                return (
                  <div key={key} className="flex justify-between">
                    <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-[#4a5565]">
                      {labels[key]}
                    </span>
                    <span className="font-['Arimo',sans-serif] font-normal text-[14px] text-neutral-950">
                      {value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Maintenance Status */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Wrench className="w-5 h-5 text-[#ff6900]" />
              <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-neutral-950">
                Estado de Mantenimiento
              </h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 bg-green-50 rounded-lg p-3">
                <Calendar className="w-4 h-4 text-green-600" />
                <div className="flex-1">
                  <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-green-700">
                    Último Mantenimiento:
                  </p>
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-green-800">
                    {equipment.maintenanceHistory.lastMaintenance}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-orange-50 rounded-lg p-3">
                <Calendar className="w-4 h-4 text-orange-600" />
                <div className="flex-1">
                  <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-orange-700">
                    Próximo Mantenimiento:
                  </p>
                  <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-orange-800">
                    {equipment.maintenanceHistory.nextMaintenance}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Usage History */}
          {equipment.usageHistory.length > 0 && (
            <div className="mb-6">
              <h3 className="font-['Arimo',sans-serif] font-normal text-[16px] text-neutral-950 mb-4">
                Historial de Uso
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                        Cliente
                      </th>
                      <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                        Proyecto
                      </th>
                      <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                        Fecha Inicio
                      </th>
                      <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                        Fecha Fin
                      </th>
                      <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                        Días
                      </th>
                      <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                        Horas Usadas
                      </th>
                      <th className="px-4 py-3 text-left font-['Arimo',sans-serif] font-normal text-[12px] text-[#4a5565]">
                        Ingresos
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipment.usageHistory.map((usage, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[14px] text-neutral-950">
                          {usage.client}
                        </td>
                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[14px] text-[#4a5565]">
                          {usage.project}
                        </td>
                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[14px] text-[#4a5565]">
                          {usage.startDate}
                        </td>
                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[14px] text-[#4a5565]">
                          {usage.endDate}
                        </td>
                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[14px] text-neutral-950">
                          {usage.days}
                        </td>
                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[14px] text-neutral-950">
                          {usage.hoursUsed}
                        </td>
                        <td className="px-4 py-3 font-['Arimo',sans-serif] text-[14px] text-green-600">
                          ${usage.revenue.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            {equipment.status === "available" && (
              <button
                onClick={() => onReserve(equipment)}
                className="flex-1 bg-[#ff6900] text-white rounded-[8px] h-[48px] font-['Arimo',sans-serif] text-[14px] hover:bg-[#ff7a1a] transition-colors"
              >
                Reservar Equipo
              </button>
            )}
            {equipment.status === "rented" && (
              <div className="flex-1 bg-gray-100 text-gray-500 rounded-[8px] h-[48px] font-['Arimo',sans-serif] text-[14px] flex items-center justify-center">
                No Disponible
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
