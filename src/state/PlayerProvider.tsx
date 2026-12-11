import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { bumpPlayCount, creatorName, getItem, type AudioItem } from '@/lib/catalog';
import { recordPlay } from '@/lib/db';
import { useUser } from './UserProvider';

const DEMO_SOURCE = require('../../assets/demo.wav');
const AUDIO_BASE = process.env.EXPO_PUBLIC_AUDIO_BASE?.replace(/\/$/, '');

type PlayerContextValue = {
  current: AudioItem | null;
  playing: boolean;
  buffering: boolean;
  position: number;
  duration: number;
  rate: number;
  sleepEndsAt: number | null;
  play: (item: AudioItem, position?: number) => void;
  toggle: () => void;
  seekTo: (seconds: number) => void;
  skip: (delta: number) => void;
  setRate: (rate: number) => void;
  setSleepMinutes: (minutes: number | null) => void;
  close: () => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

/** `r2:audio/a-07.mp3` means the file lives in the R2 bucket. */
function sourceFor(item: AudioItem) {
  if (item.audioUrl.startsWith('r2:')) {
    return AUDIO_BASE ? { uri: `${AUDIO_BASE}/${item.audioUrl.slice(3)}` } : (DEMO_SOURCE as number);
  }
  if (item.audioUrl === 'demo') {
    return AUDIO_BASE ? { uri: `${AUDIO_BASE}/audio/demo.wav` } : (DEMO_SOURCE as number);
  }
  return { uri: item.audioUrl };
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const player = useAudioPlayer(null, { updateInterval: 400 });
  const status = useAudioPlayerStatus(player);
  const { addToHistory, saveProgress, progressFor, addListening } = useUser();

  const [currentId, setCurrentId] = useState<string | null>(null);
  const [rate, setRateState] = useState(1);
  const [sleepEndsAt, setSleepEndsAt] = useState<number | null>(null);
  const lastSaved = useRef(0);
  const counted = useRef<string | null>(null);

  const current = currentId ? getItem(currentId) ?? null : null;

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(
      () => undefined,
    );
  }, []);

  useEffect(() => {
    if (!currentId) return;
    const item = getItem(currentId);
    if (!item) return;
    lastSaved.current = 0;
    player.replace(sourceFor(item));
    player.playbackRate = rate;
    player.play();
    try {
      player.setActiveForLockScreen(true, { title: item.title, artist: creatorName(item) });
    } catch {
      // Lock screen controls are not available on every platform.
    }
    const resumeAt = progressFor(currentId);
    if (resumeAt > 3) {
      player.seekTo(resumeAt).catch(() => undefined);
    }
  }, [currentId]);

  useEffect(() => {
    if (!status.playing || !currentId) return;
    const timer = setInterval(() => addListening(1), 1000);
    return () => clearInterval(timer);
  }, [status.playing, currentId, addListening]);

  // A real listen is five seconds of sound. Then the database counts it.
  useEffect(() => {
    if (!status.playing || !currentId) return;
    if (counted.current === currentId) return;
    const timer = setTimeout(() => {
      counted.current = currentId;
      bumpPlayCount(currentId);
      void recordPlay(currentId);
    }, 5000);
    return () => clearTimeout(timer);
  }, [status.playing, currentId]);

  useEffect(() => {
    if (!currentId) return;
    if (Math.abs(status.currentTime - lastSaved.current) < 5) return;
    lastSaved.current = status.currentTime;
    saveProgress(currentId, status.currentTime);
  }, [status.currentTime, currentId, saveProgress]);

  useEffect(() => {
    if (!sleepEndsAt) return;
    const timer = setInterval(() => {
      if (Date.now() >= sleepEndsAt) {
        player.pause();
        setSleepEndsAt(null);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [sleepEndsAt, player]);

  const play = useCallback(
    (item: AudioItem, position?: number) => {
      addToHistory(item.id);
      setCurrentId(item.id);
      if (position !== undefined) {
        setTimeout(() => player.seekTo(position).catch(() => undefined), 300);
      } else {
        saveProgress(item.id, 0);
      }
    },
    [addToHistory, player, saveProgress],
  );

  const toggle = useCallback(() => {
    if (status.playing) {
      player.pause();
      return;
    }
    if (status.duration > 0 && status.currentTime >= status.duration - 0.5) {
      player.seekTo(0).catch(() => undefined);
    }
    player.play();
  }, [player, status.currentTime, status.duration, status.playing]);

  const seekTo = useCallback((seconds: number) => player.seekTo(Math.max(0, seconds)).catch(() => undefined), [player]);

  const skip = useCallback(
    (delta: number) => seekTo(status.currentTime + delta),
    [seekTo, status.currentTime],
  );

  const setRate = useCallback(
    (next: number) => {
      setRateState(next);
      player.playbackRate = next;
    },
    [player],
  );

  const setSleepMinutes = useCallback((minutes: number | null) => {
    setSleepEndsAt(minutes ? Date.now() + minutes * 60_000 : null);
  }, []);

  const close = useCallback(() => {
    player.pause();
    setCurrentId(null);
    setSleepEndsAt(null);
  }, [player]);

  const value = useMemo<PlayerContextValue>(
    () => ({
      current,
      playing: Boolean(status.playing),
      buffering: Boolean(status.isBuffering),
      position: status.currentTime ?? 0,
      duration: status.duration ?? 0,
      rate,
      sleepEndsAt,
      play,
      toggle,
      seekTo,
      skip,
      setRate,
      setSleepMinutes,
      close,
    }),
    [current, status.playing, status.isBuffering, status.currentTime, status.duration, rate, sleepEndsAt, play, toggle, seekTo, skip, setRate, setSleepMinutes, close],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}
