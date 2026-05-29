import React, { useEffect, useState, useCallback } from "react";
import { Key } from "./Key";
import { KEY_MAP, ORDERED_KEYS, INSTRUMENTS } from "../constants/keyMap";
import { useSoundEngine } from "../hooks/useSoundEngine";

export const Piano: React.FC = () => {
  const {
    isStarted,
    startAudio,
    triggerAttack,
    triggerRelease,
    currentInstrument,
    changeInstrument,
  } = useSoundEngine();

  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (KEY_MAP[key] && !pressedKeys.has(key)) {
        setPressedKeys((prev) => new Set(prev).add(key));
        triggerAttack(KEY_MAP[key]);
      }
    },
    [pressedKeys, triggerAttack],
  );

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (KEY_MAP[key]) {
        setPressedKeys((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
        triggerRelease(KEY_MAP[key]);
      }
    },
    [triggerRelease],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  const handleManualPress = (key: string) => {
    if (!pressedKeys.has(key)) {
      setPressedKeys((prev) => new Set(prev).add(key));
      triggerAttack(KEY_MAP[key]);
    }
  };

  const handleManualRelease = (key: string) => {
    setPressedKeys((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
    triggerRelease(KEY_MAP[key]);
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-xl shadow-2xl">
      <div className="mb-8 flex flex-col items-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Web Piano</h1>

        {!isStarted ? (
          <button
            onClick={startAudio}
            className="px-6 py-3 bg-red-600 text-white rounded-full font-bold hover:bg-red-700 transition-colors shadow-lg"
          >
            START AUDIO
          </button>
        ) : (
          <div className="flex gap-4">
            {INSTRUMENTS.map((inst) => (
              <button
                key={inst}
                onClick={() => changeInstrument(inst)}
                className={`px-4 py-2 rounded-lg font-semibold capitalize transition-all ${
                  currentInstrument === inst
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
                }`}
              >
                {inst}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-center items-center bg-gray-200 p-4 rounded-lg shadow-inner">
        {ORDERED_KEYS.map((key) => (
          <Key
            key={key}
            label={key}
            note={KEY_MAP[key]}
            isPressed={pressedKeys.has(key)}
            onMouseDown={() => handleManualPress(key)}
            onMouseUp={() => handleManualRelease(key)}
          />
        ))}
      </div>

      <p className="mt-8 text-gray-500 italic">
        Use your computer keyboard (1, 2, 3... 0, -, =) to play!
      </p>
    </div>
  );
};
