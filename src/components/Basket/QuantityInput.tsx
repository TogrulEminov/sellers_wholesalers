"use client";

import { FiMinus, FiPlus } from "react-icons/fi";

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export default function QuantityInput({
  value,
  onChange,
  min = 1,
  max = 9999,
}: Props) {
  const decrease = () => {
    if (value > min) onChange(value - 1);
  };

  const increase = () => {
    if (value < max) onChange(value + 1);
  };

  return (
    <div className="inline-flex items-center rounded-lg border border-brand-border bg-white overflow-hidden h-8">
      <button
        type="button"
        onClick={decrease}
        disabled={value <= min}
        className="w-7 h-full flex items-center justify-center text-gray-500 hover:text-brand-dark hover:bg-brand-sand/60 disabled:opacity-40 cursor-pointer transition-colors"
        aria-label="Azalt"
      >
        <FiMinus className="w-3.5 h-3.5" />
      </button>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const num = parseInt(e.target.value, 10);
          if (!Number.isNaN(num)) {
            onChange(Math.max(min, Math.min(max, num)));
          }
        }}
        className="w-10 text-center text-xs font-semibold text-brand-dark outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={increase}
        disabled={value >= max}
        className="w-7 h-full flex items-center justify-center text-gray-500 hover:text-brand-dark hover:bg-brand-sand/60 disabled:opacity-40 cursor-pointer transition-colors"
        aria-label="Artır"
      >
        <FiPlus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
