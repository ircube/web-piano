import React from "react";

interface KeyProps {
  label: string;
  note: string;
  isPressed: boolean;
  onMouseDown: () => void;
  onMouseUp: () => void;
}

export const Key: React.FC<KeyProps> = ({
  label,
  note,
  isPressed,
  onMouseDown,
  onMouseUp,
}) => {
  return (
    <div
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={(e) => {
        e.preventDefault();
        onMouseDown();
      }}
      onTouchEnd={(e) => {
        e.preventDefault();
        onMouseUp();
      }}
      className={`
        relative flex flex-col items-center justify-end w-14 h-48 m-1 rounded-b-lg border-2 border-gray-300 shadow-md cursor-pointer transition-all duration-75 select-none
        ${
          isPressed
            ? "bg-blue-400 border-blue-500 transform translate-y-1 shadow-inner"
            : "bg-white hover:bg-gray-100 active:bg-blue-200"
        }
      `}
    >
      <span className="text-gray-400 text-xs mb-4">{note}</span>
      <span className="text-gray-800 font-bold mb-2">{label}</span>
    </div>
  );
};
