'use client';

import { useState, useEffect, useCallback } from 'react';
import { RestaurantSoundManager, SoundName } from '@/lib/sounds/restaurant-sounds';

interface UseRestaurantSoundsReturn {
  enabled: boolean;
  volume: number;
  toggle: () => boolean;
  setVolume: (volume: number) => void;
  play: (soundName: SoundName) => void;
  init: () => void;
}

/**
 * Hook for restaurant sound effects
 * Sounds are DISABLED by default - user must enable in settings
 */
export function useRestaurantSounds(): UseRestaurantSoundsReturn {
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolumeState] = useState(0.5);

  // Sync state with manager on mount
  useEffect(() => {
    setEnabled(RestaurantSoundManager.enabled);
    setVolumeState(RestaurantSoundManager.volume);
  }, []);

  // Initialize sounds (call after user interaction)
  const init = useCallback(() => {
    RestaurantSoundManager.init();
  }, []);

  // Toggle sounds
  const toggle = useCallback(() => {
    const newState = RestaurantSoundManager.toggle();
    setEnabled(newState);
    return newState;
  }, []);

  // Set volume
  const setVolume = useCallback((newVolume: number) => {
    RestaurantSoundManager.setVolume(newVolume);
    setVolumeState(newVolume);
  }, []);

  // Play sound
  const play = useCallback((soundName: SoundName) => {
    RestaurantSoundManager.play(soundName);
  }, []);

  return {
    enabled,
    volume,
    toggle,
    setVolume,
    play,
    init,
  };
}

export default useRestaurantSounds;
