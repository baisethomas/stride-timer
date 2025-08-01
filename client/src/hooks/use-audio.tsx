import { useCallback, useRef, useEffect } from "react";

export function useAudio() {
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize audio context on first user interaction
    const initAudioContext = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
    };

    // Add event listeners for user interaction
    const events = ['click', 'touchstart', 'keydown'];
    events.forEach(event => {
      document.addEventListener(event, initAudioContext, { once: true });
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, initAudioContext);
      });
    };
  }, []);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine') => {
    if (!audioContextRef.current) return;

    const oscillator = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);

    oscillator.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime);
    oscillator.type = type;

    // Envelope for smoother sound
    gainNode.gain.setValueAtTime(0, audioContextRef.current.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContextRef.current.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContextRef.current.currentTime + duration);

    oscillator.start(audioContextRef.current.currentTime);
    oscillator.stop(audioContextRef.current.currentTime + duration);
  }, []);

  const playPhaseTransition = useCallback(() => {
    // Play a distinctive two-tone sound for phase transitions
    playTone(800, 0.2);
    setTimeout(() => playTone(600, 0.2), 100);
  }, [playTone]);

  const playCountdown = useCallback(() => {
    // Play a short beep for countdown
    playTone(1000, 0.1);
  }, [playTone]);

  const playWorkoutComplete = useCallback(() => {
    // Play a success sound sequence
    playTone(523, 0.2); // C
    setTimeout(() => playTone(659, 0.2), 150); // E
    setTimeout(() => playTone(784, 0.4), 300); // G
  }, [playTone]);

  return {
    playPhaseTransition,
    playCountdown,
    playWorkoutComplete,
    playTone,
  };
}
