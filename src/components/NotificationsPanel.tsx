import { Clock } from "lucide-react";

interface Notification {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  amount: string;
  status: "pending" | "completed" | "warning";
}

const notifications: Notification[] = [
  {
    id: "1",
    date: "Hoy 10:30",
    title: "Pedido completado",
    subtitle: "Excavadora CAT 320",
    amount: "$12,500",
    status: "completed",
  },
  {
    id: "2",
    date: "Hoy 09:15",
    title: "Nuevo pedido",
    subtitle: "Grúa Torre 50m",
    amount: "$25,000",
    status: "pending",
  },
  {
    id: "3",
    date: "Ayer 16:45",
    title: "Devolución pendiente",
    subtitle: "Compactadora Vibrante",
    amount: "$3,200",
    status: "warning",
  },
  {
    id: "4",
    date: "28 de Oct",
    title: "Pedido completado",
    subtitle: "Martillo Hidráulico",
    amount: "$5,400",
    status: "completed",
  },
  {
    id: "5",
    date: "27 de Oct",
    title: "Nuevo pedido",
    subtitle: "Minicargadora Bobcat",
    amount: "$8,900",
    status: "pending",
  },
];

export function NotificationsPanel() {
  const getStatusColor = (status: Notification["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-50";
      case "pending":
        return "bg-blue-50";
      case "warning":
        return "bg-yellow-50";
      default:
        return "bg-gray-50";
    }
  };

  const getStatusBadge = (status: Notification["status"]) => {
    const variants = {
      completed: { label: "Completado", className: "text-green-700" },
      pending: { label: "Pendiente", className: "text-yellow-700" },
      warning: { label: "Urgente", className: "text-red-700" },
    };
    const variant = variants[status];
    return (
      <span className={`font-['Arimo',sans-serif] font-normal text-[12px] ${variant.className}`}>
        {variant.label}
      </span>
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
          Últimas Actividades
        </h3>
        <div className="space-y-[12px]">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`${getStatusColor(notification.status)} rounded-[10px] p-[16px]`}
            >
              <div className="flex items-start justify-between mb-[8px]">
                <div className="flex items-center gap-[8px]">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-500">
                    {notification.date}
                  </p>
                </div>
                {getStatusBadge(notification.status)}
              </div>
              <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800 mb-[4px]">
                {notification.title}
              </p>
              <p className="font-['Arimo',sans-serif] font-normal text-[12px] text-gray-600 mb-[8px]">
                {notification.subtitle}
              </p>
              <p className="font-['Arimo',sans-serif] font-normal text-[14px] text-gray-800">
                {notification.amount}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
