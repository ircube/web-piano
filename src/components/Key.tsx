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
        relative flex flex-col items-center justify-end w-12 h-32 m-0.5 rounded-b-md border border-gray-700 shadow-lg cursor-pointer transition-all duration-75 select-none
        ${
          isPressed
            ? "bg-blue-500 border-blue-400 transform translate-y-0.5 shadow-inner"
            : "bg-gray-800 hover:bg-gray-700 active:bg-blue-600"
        }
      `}
    >
      <span
        className={`text-[10px] mb-2 ${isPressed ? "text-blue-100" : "text-gray-500"}`}
      >
        {note}
      </span>
      <span
        className={`font-bold mb-1 uppercase ${isPressed ? "text-white" : "text-gray-300"}`}
      >
        {label}
      </span>
    </div>
  );
};
