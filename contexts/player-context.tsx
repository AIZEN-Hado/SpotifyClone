import type { Song } from "@/types";
import { Audio, AVPlaybackStatus } from "expo-av";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  play: (song: Song) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
}

const PlayerContext = createContext<PlayerState>({
  currentSong: null,
  isPlaying: false,
  position: 0,
  duration: 0,
  play: async () => {},
  pause: async () => {},
  resume: async () => {},
  seekTo: async () => {},
});

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
    }).catch(() => {});
  }, []);

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    setPosition(status.positionMillis);
    setDuration(status.durationMillis ?? 0);
    setIsPlaying(status.isPlaying);
    if (status.didJustFinish) {
      setIsPlaying(false);
      setPosition(0);
    }
  };

  const play = async (song: Song) => {
    try {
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
    } catch {
      setIsPlaying(false);
    }
  };

  const pause = async () => {
    try { await soundRef.current?.pauseAsync(); } catch {}
  };

  const resume = async () => {
    try { await soundRef.current?.playAsync(); } catch {}
  };

  const seekTo = async (ms: number) => {
    try { await soundRef.current?.setPositionAsync(ms); } catch {}
  };

  return (
    <PlayerContext.Provider
      value={{ currentSong, isPlaying, position, duration, play, pause, resume, seekTo }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
