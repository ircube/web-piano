import { useEffect, useRef, useState, useCallback } from "react";
import * as Tone from "tone";
import type { InstrumentType } from "../constants/keyMap";

export const useSoundEngine = () => {
  const [currentInstrument, setCurrentInstrument] =
    useState<InstrumentType>("piano");
  const [isStarted, setIsStarted] = useState(false);

  const instruments = useRef<Record<InstrumentType, Tone.PolySynth> | null>(
    null,
  );
  const limiter = useRef<Tone.Limiter | null>(null);
  const eq = useRef<Tone.EQ3 | null>(null);

  const initInstruments = useCallback(() => {
    if (instruments.current) return;

    // Create a chain: Instrument -> EQ -> Limiter -> Destination
    limiter.current = new Tone.Limiter(-3).toDestination();

    // EQ to help balance bass/treble
    // Boosting lows slightly and cutting harsh highs to balance volume perception
    eq.current = new Tone.EQ3({
      low: 4,
      mid: 0,
      high: -2,
      lowFrequency: 400,
      highFrequency: 2500,
    }).connect(limiter.current);

    // PIANO: Use a richer oscillator (FMSynth or FatSynth) for more harmonics
    const piano = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: "fatcustom",
        partials: [1, 0.5, 0.3, 0.2, 0.1], // Adds harmonics for a more "piano-like" complexity
        spread: 15,
        count: 3,
      },
      envelope: {
        attack: 0.015,
        decay: 0.2,
        sustain: 0.4,
        release: 1.2,
      },
      volume: -4, // Base volume adjustment
    }).connect(eq.current);

    // GUITAR: Plucked feel with sawtooth and a bit of noise/detune
    const guitar = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: "fatsawtooth",
        count: 3,
        spread: 20,
      },
      envelope: {
        attack: 0.02,
        decay: 0.8,
        sustain: 0.1,
        release: 1.5,
      },
      volume: -6,
    }).connect(eq.current);

    // DRUMS: Standardized percussive sound
    // Reduced octaves and pitchDecay to keep the "body" consistent across the range
    const drums = new Tone.PolySynth(Tone.MembraneSynth, {
      octaves: 1.5,      // Reduced from 4 to keep the pitch shift subtle
      pitchDecay: 0.02,  // Faster decay for a snappier, more consistent hit
      envelope: {
        attack: 0.001,
        decay: 0.2,
        sustain: 0,
        release: 0.4
      },
      volume: 2
    }).connect(eq.current);


    instruments.current = { piano, guitar, drums };
  }, []);

  const startAudio = useCallback(async () => {
    try {
      console.log("Attempting to start audio...");
      await Tone.start();

      if (Tone.getContext().state !== "running") {
        await Tone.getContext().resume();
      }

      initInstruments();
      setIsStarted(true);
      console.log("Audio Context state:", Tone.getContext().state);
    } catch (error) {
      console.error("Failed to start audio:", error);
    }
  }, [initInstruments]);

  const triggerAttack = useCallback(
    (note: string) => {
      if (!isStarted || !instruments.current) return;

      // Velocity compensation based on note frequency
      // Human ear perceives higher frequencies as louder.
      // Lower notes (like C2) need slightly more velocity to feel equal.
      const noteObj = new Tone.Frequency(note);
      const midi = noteObj.toMidi();

      // Simple linear interpolation: Midi 36 (C2) -> Velocity 1.0, Midi 48 (C3) -> Velocity 0.8
      // This makes bass notes slightly more "energetic"
      const velocity = Math.max(0.7, 1.2 - (midi - 36) * 0.03);

      console.log(
        `Triggering ${note} (${midi}) on ${currentInstrument} with velocity ${velocity.toFixed(2)}`,
      );
      instruments.current[currentInstrument].triggerAttack(
        note,
        Tone.now(),
        velocity,
      );
    },
    [currentInstrument, isStarted],
  );

  const triggerRelease = useCallback(
    (note: string) => {
      if (!isStarted || !instruments.current) return;
      instruments.current[currentInstrument].triggerRelease(note);
    },
    [currentInstrument, isStarted],
  );

  const changeInstrument = useCallback((type: InstrumentType) => {
    setCurrentInstrument(type);
  }, []);

  useEffect(() => {
    return () => {
      if (instruments.current) {
        Object.values(instruments.current).forEach((inst) => inst.dispose());
        instruments.current = null;
      }
      if (eq.current) {
        eq.current.dispose();
        eq.current = null;
      }
      if (limiter.current) {
        limiter.current.dispose();
        limiter.current = null;
      }
    };
  }, []);

  return {
    currentInstrument,
    isStarted,
    startAudio,
    triggerAttack,
    triggerRelease,
    changeInstrument,
  };
};
