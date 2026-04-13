import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  icon: React.ReactNode;
  iconBgColor: string;
  iconColor: string;
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative";
}

export function StatCard({
  icon,
  iconBgColor,
  iconColor,
  title,
  value,
  change,
  changeType,
}: StatCardProps) {
  const isPositive = changeType === "positive";

  return (
    <div className="bg-white relative rounded-[14px]">
      <div
        aria-hidden="true"
        className="absolute border border-gray-200 border-solid inset-0 pointer-events-none rounded-[14px]"
      />
      <div className="p-[25px]">
        <div className="flex flex-col gap-[40px]">
          {/* Icon and Badge Row */}
          <div className="flex items-start justify-between">
            {/* Icon Container */}
            <div className={`${iconBgColor} relative rounded-[10px] size-[48px] flex items-center justify-center`}>
              <div className={iconColor}>{icon}</div>
            </div>

            {/* Change Badge */}
            <div
              className={`h-[24px] rounded-[8px] flex items-center gap-[4px] px-[8px] ${
                isPositive ? "bg-green-50" : "bg-red-50"
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3 h-3 text-[#008236]" strokeWidth={2} />
              ) : (
                <TrendingDown className="w-3 h-3 text-[#C10007]" strokeWidth={2} />
              )}
              <p
                className={`font-['Arimo',sans-serif] font-normal leading-[16px] text-[12px] ${
                  isPositive ? "text-[#008236]" : "text-[#C10007]"
                }`}
              >
                {change}
              </p>
            </div>
          </div>

          {/* Stats Content */}
          <div className="flex flex-col gap-[4px]">
            <p className="font-['Arimo',sans-serif] font-normal leading-[20px] text-[14px] text-gray-500">
              {title}
            </p>
            <p className="font-['Arimo',sans-serif] font-normal leading-[36px] text-[30px] text-gray-800">
              {value}
            </p>
            <p className="font-['Arimo',sans-serif] font-normal leading-[16px] text-[12px] text-gray-400">
              vs. mes anterior
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
