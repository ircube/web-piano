import { useEffect, useRef, useState, useCallback } from "react";
import * as Tone from "tone";
import type { CategoryType } from "../constants/keyMap";

export const useSoundEngine = () => {
  const [isStarted, setIsStarted] = useState(false);
  const [selectedInstruments, setSelectedInstruments] = useState<
    Record<CategoryType, string>
  >({
    idiophones: "Piano",
    membranophones: "Drums",
    chordophones: "Guitar",
    aerophones: "Flute",
  });

  const categorySynths = useRef<Record<CategoryType, Tone.PolySynth | null>>({
    idiophones: null,
    membranophones: null,
    chordophones: null,
    aerophones: null,
  });

  const limiter = useRef<Tone.Limiter | null>(null);
  const eq = useRef<Tone.EQ3 | null>(null);

  const createSynthForInstrument = useCallback(
    (category: CategoryType, instrument: string) => {
      let synth: any;

      switch (category) {
        case "idiophones":
          if (instrument === "Piano") {
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: {
                type: "fatcustom",
                partials: [1, 0.5, 0.3],
                spread: 15,
                count: 3,
              },
              envelope: {
                attack: 0.02,
                decay: 0.1,
                sustain: 0.3,
                release: 1.5,
              },
              volume: -4,
            });
          } else if (instrument === "Marimba") {
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: { type: "sine" },
              envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 },
              volume: 0,
            });
          } else {
            // Vibraphone
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: { type: "sine" },
              envelope: {
                attack: 0.01,
                decay: 0.5,
                sustain: 0.5,
                release: 1.5,
              },
              volume: -2,
            });
          }
          break;

        case "membranophones":
          synth = new Tone.PolySynth(Tone.MembraneSynth, {
            octaves: 1.5,
            pitchDecay: 0.02,
            envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.4 },
            volume: 2,
          });
          break;

        case "chordophones":
          if (instrument === "Guitar") {
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: { type: "fatsawtooth", count: 3, spread: 20 },
              envelope: {
                attack: 0.02,
                decay: 0.8,
                sustain: 0.1,
                release: 1.5,
              },
              volume: -6,
            });
          } else if (instrument === "Cello") {
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: { type: "sawtooth" },
              envelope: { attack: 0.2, decay: 0.2, sustain: 0.8, release: 0.5 },
              volume: -8,
            });
          } else {
            // Harp
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: { type: "triangle" },
              envelope: { attack: 0.01, decay: 1, sustain: 0, release: 1 },
              volume: -2,
            });
          }
          break;

        case "aerophones":
          if (instrument === "Flute") {
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: { type: "sine" },
              envelope: { attack: 0.1, decay: 0.1, sustain: 0.8, release: 0.2 },
              volume: -2,
            });
          } else if (instrument === "Trumpet") {
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: { type: "sawtooth" },
              envelope: { attack: 0.1, decay: 0.1, sustain: 0.6, release: 0.1 },
              volume: -10,
            });
          } else if (instrument === "Pipe Organ") {
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: {
                type: "fatcustom",
                partials: [1, 1, 1, 1],
                spread: 10,
                count: 4,
              },
              envelope: { attack: 0.1, decay: 0.1, sustain: 1, release: 0.5 },
              volume: -12,
            });
          } else {
            // Accordion
            synth = new Tone.PolySynth(Tone.Synth, {
              oscillator: { type: "fatsawtooth", count: 2, spread: 5 },
              envelope: {
                attack: 0.05,
                decay: 0.1,
                sustain: 0.8,
                release: 0.2,
              },
              volume: -10,
            });
          }
          break;
      }

      if (eq.current) {
        synth.connect(eq.current);
      }
      return synth;
    },
    [],
  );

  const initInstruments = useCallback(() => {
    if (limiter.current) return;

    limiter.current = new Tone.Limiter(-3).toDestination();
    eq.current = new Tone.EQ3({
      low: 4,
      mid: 0,
      high: -2,
      lowFrequency: 400,
      highFrequency: 2500,
    }).connect(limiter.current);

    // Initialize default synths
    Object.keys(selectedInstruments).forEach((cat) => {
      const category = cat as CategoryType;
      categorySynths.current[category] = createSynthForInstrument(
        category,
        selectedInstruments[category],
      );
    });
  }, [selectedInstruments, createSynthForInstrument]);

  const startAudio = useCallback(async () => {
    try {
      await Tone.start();
      if (Tone.getContext().state !== "running") {
        await Tone.getContext().resume();
      }
      initInstruments();
      setIsStarted(true);
    } catch (error) {
      console.error("Failed to start audio:", error);
    }
  }, [initInstruments]);

  const triggerAttack = useCallback(
    (category: CategoryType, note: string) => {
      if (!isStarted || !categorySynths.current[category]) return;

      const noteObj = Tone.Frequency(note);
      const midi = noteObj.toMidi();
      const velocity = Math.max(0.7, 1.2 - (midi - 36) * 0.03);

      categorySynths.current[category]!.triggerAttack(
        note,
        Tone.now(),
        velocity,
      );
    },
    [isStarted],
  );

  const triggerRelease = useCallback(
    (category: CategoryType, note: string) => {
      if (!isStarted || !categorySynths.current[category]) return;
      categorySynths.current[category]!.triggerRelease(note);
    },
    [isStarted],
  );

  const changeInstrument = useCallback(
    (category: CategoryType, instrument: string) => {
      if (categorySynths.current[category]) {
        categorySynths.current[category]!.dispose();
      }
      categorySynths.current[category] = createSynthForInstrument(
        category,
        instrument,
      );
      setSelectedInstruments((prev) => ({ ...prev, [category]: instrument }));
    },
    [createSynthForInstrument],
  );

  useEffect(() => {
    return () => {
      Object.values(categorySynths.current).forEach((synth) =>
        synth?.dispose(),
      );
      eq.current?.dispose();
      limiter.current?.dispose();
    };
  }, []);

  return {
    isStarted,
    startAudio,
    triggerAttack,
    triggerRelease,
    changeInstrument,
    selectedInstruments,
  };
};
