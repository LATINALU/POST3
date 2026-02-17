/**
 * Restaurant Sound System
 * Audio feedback for restaurant operations
 * 
 * NOTE: Sounds are DISABLED by default. Enable via settings.
 */

export const restaurantSoundPaths = {
  newOrder: '/sounds/kitchen-bell.mp3',
  orderReady: '/sounds/ding.mp3',
  tableOccupied: '/sounds/seat.mp3',
  paymentComplete: '/sounds/cash-register.mp3',
  notification: '/sounds/notification.mp3',
  error: '/sounds/error.mp3',
  success: '/sounds/success.mp3',
} as const;

export type SoundName = keyof typeof restaurantSoundPaths;

const STORAGE_KEY = 'novapoint-restaurant-sounds-enabled';

/**
 * Restaurant Sound Manager - Singleton
 * Handles audio playback for restaurant events
 */
class RestaurantSoundManagerClass {
  private static instance: RestaurantSoundManagerClass;
  private sounds: Map<string, HTMLAudioElement> = new Map();
  private _enabled: boolean = false; // DISABLED by default
  private _volume: number = 0.5;
  private initialized: boolean = false;

  private constructor() {
    // Load saved preference
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      this._enabled = saved === 'true';
    }
  }

  static getInstance(): RestaurantSoundManagerClass {
    if (!RestaurantSoundManagerClass.instance) {
      RestaurantSoundManagerClass.instance = new RestaurantSoundManagerClass();
    }
    return RestaurantSoundManagerClass.instance;
  }

  /**
   * Initialize sounds (call after user interaction)
   */
  init(): void {
    if (this.initialized || typeof window === 'undefined') return;

    Object.entries(restaurantSoundPaths).forEach(([key, path]) => {
      try {
        const audio = new Audio(path);
        audio.preload = 'auto';
        audio.volume = this._volume;
        this.sounds.set(key, audio);
      } catch (e) {
        console.warn(`[Sounds] Could not load: ${path}`);
      }
    });

    this.initialized = true;
  }

  /**
   * Play a sound
   */
  play(soundName: SoundName, volumeOverride?: number): void {
    if (!this._enabled) return;
    if (!this.initialized) this.init();

    const sound = this.sounds.get(soundName);
    if (sound) {
      try {
        sound.currentTime = 0;
        sound.volume = volumeOverride ?? this._volume;
        sound.play().catch(() => {
          // Silently fail if autoplay blocked
        });
      } catch (e) {
        // Ignore playback errors
      }
    }
  }

  /**
   * Toggle sounds on/off
   */
  toggle(enabled?: boolean): boolean {
    if (enabled !== undefined) {
      this._enabled = enabled;
    } else {
      this._enabled = !this._enabled;
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, String(this._enabled));
    }

    return this._enabled;
  }

  /**
   * Set volume (0-1)
   */
  setVolume(volume: number): void {
    this._volume = Math.max(0, Math.min(1, volume));
    this.sounds.forEach(sound => {
      sound.volume = this._volume;
    });
  }

  /**
   * Check if sounds are enabled
   */
  get enabled(): boolean {
    return this._enabled;
  }

  /**
   * Get current volume
   */
  get volume(): number {
    return this._volume;
  }
}

export const RestaurantSoundManager = RestaurantSoundManagerClass.getInstance();

/**
 * Quick play function for convenience
 */
export function playRestaurantSound(soundName: SoundName): void {
  RestaurantSoundManager.play(soundName);
}
