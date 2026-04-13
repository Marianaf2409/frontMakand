import svgPaths from "../imports/svg-o4auem629y";

interface CartButtonProps {
  count: number;
  onClick: () => void;
}

export function CartButton({ count, onClick }: CartButtonProps) {
  if (count === 0) return null;

  return (
    <button
      onClick={onClick}
      className="fixed bottom-8 right-8 bg-[#ff6b1a] rounded-full shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] hover:bg-[#ff7a1a] transition-all hover:scale-110 z-50"
    >
      <div className="flex items-center gap-2 px-4 py-2">
        {/* Cart Icon */}
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24">
          <path
            d={svgPaths.p33c1b680}
            stroke="white"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
          <path
            d={svgPaths.pd438b00}
            stroke="white"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
          <path
            d={svgPaths.p2fb16300}
            stroke="white"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
        {/* Count Badge */}
        <div className="bg-white rounded-full min-w-[28px] h-[28px] flex items-center justify-center px-2">
          <p className="font-['Arimo',sans-serif] font-normal text-[16px] text-[#ff6b1a]">
            {count}
          </p>
        </div>
      </div>
    </button>
  );
}
