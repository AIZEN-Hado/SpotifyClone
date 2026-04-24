import { incrementPlayCount, recordPlay } from "@/lib/firestore";
import type { Song } from "@/types";
import { Audio, AVPlaybackStatus } from "expo-av";
import { useRouter } from "expo-router";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";

type RepeatMode = "off" | "all" | "one";

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  queue: Song[];
  queueIndex: number;
  shuffle: boolean;
  repeat: RepeatMode;
  recentlyPlayed: Song[];
  play: (song: Song, list?: Song[]) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
  next: () => Promise<void>;
  previous: () => Promise<void>;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  addToQueue: (song: Song) => void;
  clearQueue: () => void;
  setUserId: (id: string) => void;
}

const PlayerContext = createContext<PlayerState>({
  currentSong: null,
  isPlaying: false,
  position: 0,
  duration: 0,
  queue: [],
  queueIndex: -1,
  shuffle: false,
  repeat: "off",
  recentlyPlayed: [],
  play: async () => {},
  pause: async () => {},
  resume: async () => {},
  seekTo: async () => {},
  next: async () => {},
  previous: async () => {},
  toggleShuffle: () => {},
  toggleRepeat: () => {},
  addToQueue: () => {},
  clearQueue: () => {},
  setUserId: () => {},
});

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [queue, setQueue] = useState<Song[]>([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);
  const userIdRef = useRef<string | null>(null);
  const hasRecordedRef = useRef(false);
  const routerRef = useRef<ReturnType<typeof useRouter> | null>(null);

  const router = useRouter();
  routerRef.current = router;

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
    }).catch(() => {});
  }, []);

  const setUserId = (id: string) => {
    userIdRef.current = id;
  };

  const addToRecent = (song: Song) => {
    setRecentlyPlayed((prev) => {
      const filtered = prev.filter((s) => s.id !== song.id);
      return [song, ...filtered].slice(0, 30);
    });
  };

  const trackPlay = (song: Song) => {
    if (userIdRef.current) {
      incrementPlayCount(song.id).catch(() => {});
      recordPlay(userIdRef.current, song.id).catch(() => {});
    }
  };

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    setPosition(status.positionMillis);
    setDuration(status.durationMillis ?? 0);
    setIsPlaying(status.isPlaying);
    if (
      status.isPlaying &&
      !hasRecordedRef.current &&
      status.positionMillis > 3000
    ) {
      hasRecordedRef.current = true;
      if (currentSong) trackPlay(currentSong);
    }
    if (status.didJustFinish) {
      handleTrackEnd();
    }
  };

  const handleTrackEnd = () => {
    if (repeat === "one") {
      soundRef.current?.replayAsync().catch(() => {});
      return;
    }
    playNext();
  };

  const playNext = async () => {
    if (queue.length === 0) {
      setIsPlaying(false);
      setPosition(0);
      return;
    }
    let nextIdx: number;
    if (shuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = queueIndex + 1;
      if (nextIdx >= queue.length) {
        if (repeat === "all") nextIdx = 0;
        else {
          setIsPlaying(false);
          setPosition(0);
          return;
        }
      }
    }
    await loadAndPlay(queue[nextIdx], nextIdx);
  };

  const loadAndPlay = async (song: Song, idx?: number) => {
    try {
      hasRecordedRef.current = false;
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }
      const { sound } = await Audio.Sound.createAsync(
        { uri: song.audioUrl },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );
      soundRef.current = sound;
      setCurrentSong(song);
      if (idx !== undefined) setQueueIndex(idx);
      addToRecent(song);
    } catch {
      setIsPlaying(false);
    }
  };

  const play = async (song: Song, list?: Song[]) => {
    if (list && list.length > 0) {
      setQueue(list);
      const idx = list.findIndex((s) => s.id === song.id);
      setQueueIndex(idx >= 0 ? idx : 0);
      await loadAndPlay(song, idx >= 0 ? idx : 0);
    } else {
      if (queue.length === 0) {
        setQueue([song]);
        setQueueIndex(0);
      }
      await loadAndPlay(song);
    }
  };

  const pause = async () => {
    try {
      await soundRef.current?.pauseAsync();
    } catch {}
  };

  const resume = async () => {
    try {
      await soundRef.current?.playAsync();
    } catch {}
  };

  const seekTo = async (ms: number) => {
    try {
      await soundRef.current?.setPositionAsync(ms);
    } catch {}
  };

  const next = async () => {
    await playNext();
  };

  const previous = async () => {
    if (position > 3000) {
      await seekTo(0);
      return;
    }
    if (queue.length === 0) return;
    let prevIdx = queueIndex - 1;
    if (prevIdx < 0) prevIdx = repeat === "all" ? queue.length - 1 : 0;
    await loadAndPlay(queue[prevIdx], prevIdx);
  };

  const toggleShuffle = () => setShuffle((p) => !p);

  const toggleRepeat = () =>
    setRepeat((p) => {
      if (p === "off") return "all";
      if (p === "all") return "one";
      return "off";
    });

  const addToQueue = (song: Song) => {
    setQueue((prev) => [...prev, song]);
  };

  const clearQueue = () => {
    setQueue([]);
    setQueueIndex(-1);
  };

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        position,
        duration,
        queue,
        queueIndex,
        shuffle,
        repeat,
        recentlyPlayed,
        play,
        pause,
        resume,
        seekTo,
        next,
        previous,
        toggleShuffle,
        toggleRepeat,
        addToQueue,
        clearQueue,
        setUserId,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
