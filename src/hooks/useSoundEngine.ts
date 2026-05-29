import { useEffect, useRef, useState, useCallback } from 'react';
import * as Tone from 'tone';
import type { InstrumentType } from '../constants/keyMap';

export const useSoundEngine = () => {
  const [currentInstrument, setCurrentInstrument] = useState<InstrumentType>('piano');
  const [isStarted, setIsStarted] = useState(false);
  
  const instruments = useRef<Record<InstrumentType, Tone.PolySynth> | null>(null);
  const limiter = useRef<Tone.Limiter | null>(null);

  const initInstruments = useCallback(() => {
    if (instruments.current) return;

    limiter.current = new Tone.Limiter(-6).toDestination();

    const piano = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: {
        attack: 0.005,
        decay: 0.1,
        sustain: 0.3,
        release: 1
      }
    }).connect(limiter.current);

    const guitar = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sawtooth' },
      envelope: {
        attack: 0.05,
        decay: 0.5,
        sustain: 0.1,
        release: 1.2
      }
    }).connect(limiter.current);

    // Use a simple Synth for drums if PolySynth + MembraneSynth is tricky
    const drums = new Tone.PolySynth(Tone.MembraneSynth, {
      envelope: {
        attack: 0.001,
        decay: 0.4,
        sustain: 0.01,
        release: 1.4
      }
    }).connect(limiter.current);

    instruments.current = { piano, guitar, drums };
  }, []);

  const startAudio = useCallback(async () => {
    try {
      console.log('Attempting to start audio...');
      await Tone.start();
      
      // Explicitly resume context if needed
      if (Tone.getContext().state !== 'running') {
        await Tone.getContext().resume();
      }
      
      initInstruments();
      setIsStarted(true);
      console.log('Audio Context state:', Tone.getContext().state);
      console.log('Audio Context started and instruments initialized');
    } catch (error) {
      console.error('Failed to start audio:', error);
    }
  }, [initInstruments]);

  const triggerAttack = useCallback((note: string) => {
    if (!isStarted || !instruments.current) {
      console.warn('Audio not started or instruments not ready');
      return;
    }
    console.log(`Triggering ${note} on ${currentInstrument}`);
    instruments.current[currentInstrument].triggerAttack(note);
  }, [currentInstrument, isStarted]);

  const triggerRelease = useCallback((note: string) => {
    if (!isStarted || !instruments.current) return;
    instruments.current[currentInstrument].triggerRelease(note);
  }, [currentInstrument, isStarted]);

  const changeInstrument = useCallback((type: InstrumentType) => {
    setCurrentInstrument(type);
  }, []);

  useEffect(() => {
    return () => {
      if (instruments.current) {
        Object.values(instruments.current).forEach(inst => inst.dispose());
        instruments.current = null;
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
    changeInstrument
  };
};
