import React, { useEffect, useState, useCallback } from "react";
import { Key } from "./Key";
import {
  CATEGORIES,
  INSTRUMENT_OPTIONS,
  ROW_MAP,
  KEY_TO_NOTE,
} from "../constants/keyMap";
import { useSoundEngine } from "../hooks/useSoundEngine";

export const Piano: React.FC = () => {
  const {
    isStarted,
    startAudio,
    triggerAttack,
    triggerRelease,
    changeInstrument,
    selectedInstruments,
  } = useSoundEngine();

  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mapping = KEY_TO_NOTE[key];
      if (mapping && !pressedKeys.has(key)) {
        setPressedKeys((prev) => new Set(prev).add(key));
        triggerAttack(mapping.category, mapping.note);
      }
    },
    [pressedKeys, triggerAttack],
  );

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mapping = KEY_TO_NOTE[key];
      if (mapping) {
        setPressedKeys((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
        triggerRelease(mapping.category, mapping.note);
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
    const mapping = KEY_TO_NOTE[key];
    if (mapping && !pressedKeys.has(key)) {
      setPressedKeys((prev) => new Set(prev).add(key));
      triggerAttack(mapping.category, mapping.note);
    }
  };

  const handleManualRelease = (key: string) => {
    const mapping = KEY_TO_NOTE[key];
    if (mapping) {
      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
      triggerRelease(mapping.category, mapping.note);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-gray-900 min-h-screen text-white">
      <div className="mb-12 flex flex-col items-center w-full max-w-6xl">
        <h1 className="text-5xl font-black mb-8 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
          ORCHESTRAL KEYBOARD
        </h1>

        {!isStarted ? (
          <button
            onClick={startAudio}
            className="px-12 py-4 bg-gradient-to-br from-red-500 to-red-700 text-white rounded-full font-black text-xl hover:scale-105 transition-all shadow-[0_0_30px_rgba(239,68,68,0.4)]"
          >
            INITIALIZE AUDIO ENGINE
          </button>
        ) : (
          <div className="grid grid-cols-1 gap-6 w-full">
            {CATEGORIES.map((category) => (
              <div
                key={category}
                className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700"
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold capitalize text-blue-400">
                    {category}
                  </h2>
                  <div className="flex gap-2">
                    {INSTRUMENT_OPTIONS[category].map((inst) => (
                      <button
                        key={inst}
                        onClick={() => changeInstrument(category, inst)}
                        className={`px-3 py-1 rounded-md text-sm font-bold transition-all ${
                          selectedInstruments[category] === inst
                            ? "bg-blue-600 text-white shadow-lg"
                            : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                        }`}
                      >
                        {inst}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-1 bg-gray-900 p-3 rounded-xl shadow-inner">
                  {ROW_MAP[category].map((key) => (
                    <Key
                      key={key}
                      label={key}
                      note={KEY_TO_NOTE[key].note}
                      isPressed={pressedKeys.has(key)}
                      onMouseDown={() => handleManualPress(key)}
                      onMouseUp={() => handleManualRelease(key)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-8 text-gray-500 text-sm">
        <p>Row 1: 1-0 Idiophones</p>
        <p>Row 2: Q-P Membranophones</p>
        <p>Row 3: A-L Chordophones</p>
        <p>Row 4: Z-M Aerophones</p>
      </div>
    </div>
  );
};
