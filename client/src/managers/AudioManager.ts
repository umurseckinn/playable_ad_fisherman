import { Howl, Howler } from "howler";

type SfxName =
  | "rod_cast"
  | "harpoon"
  | "rod_break"
  | "fish_catch"
  | "bubble_catch"
  | "click"
  | "two_in_a_row"
  | "combo"
  | "on_fire"
  | "unstoppable"
  | "poseidon"
  | "legendary"
  | "sink_ship"
  | "storage_alarm"
  | "tnt";
type AudioPref = {
  isMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
};

const AUDIO_PREF_KEY = "audioPref";

export class AudioManager {
  private static instance: AudioManager | null = null;
  private muted = false;
  private musicVolume = 0.35;
  private sfxVolume = 1;
  private ambientRequested = false;
  private needsVisibilityResume = false;
  private sounds: Record<"music" | "sea" | SfxName, Howl | null> = {
    music: null,
    sea: null,
    rod_cast: null,
    harpoon: null,
    rod_break: null,
    fish_catch: null,
    bubble_catch: null,
    click: null,
    two_in_a_row: null,
    combo: null,
    on_fire: null,
    unstoppable: null,
    poseidon: null,
    legendary: null,
    sink_ship: null,
    storage_alarm: null,
    tnt: null,
  };

  public static getInstance() {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  private constructor() {
    this.readPrefs();
    if (typeof window !== "undefined") {
      this.createSounds();
      this.applyPrefs();
    }
  }

  private createSounds() {
    this.sounds.music = new Howl({ src: ["/assets/sounds/music/game_music.mp3"], loop: true, volume: this.musicVolume });
    this.sounds.sea = new Howl({ src: ["/assets/sounds/sfx/sea_sound.mp3"], loop: true, volume: this.musicVolume * 0.7 });
    this.sounds.rod_cast = new Howl({ src: ["/assets/sounds/sfx/rod_cast.mp3"], loop: false, volume: 0.8 * this.sfxVolume });
    this.sounds.harpoon = new Howl({ src: ["/assets/sounds/sfx/harpoon.mp3"], loop: false, volume: 0.95 * this.sfxVolume });
    this.sounds.rod_break = new Howl({ src: ["/assets/sounds/sfx/rod_break.mp3"], loop: false, volume: 0.9 * this.sfxVolume });
    this.sounds.fish_catch = new Howl({ src: ["/assets/sounds/sfx/fish_catch.mp3"], loop: false, volume: 0.85 * this.sfxVolume });
    this.sounds.bubble_catch = new Howl({ src: ["/assets/sounds/sfx/bubble_catch.mp3"], loop: false, volume: 0.85 * this.sfxVolume });
    this.sounds.click = new Howl({ src: ["/assets/sounds/sfx/click.mp3"], loop: false, volume: 0.6 * this.sfxVolume });
    this.sounds.two_in_a_row = new Howl({ src: ["/assets/sounds/sfx/2_in_a_row.mp3"], loop: false, volume: 0.9 * this.sfxVolume });
    this.sounds.combo = new Howl({ src: ["/assets/sounds/sfx/combo.mp3"], loop: false, volume: 0.9 * this.sfxVolume });
    this.sounds.on_fire = new Howl({ src: ["/assets/sounds/sfx/on_fire.mp3"], loop: false, volume: 0.95 * this.sfxVolume });
    this.sounds.unstoppable = new Howl({ src: ["/assets/sounds/sfx/unstoppable.mp3"], loop: false, volume: 0.95 * this.sfxVolume });
    this.sounds.poseidon = new Howl({ src: ["/assets/sounds/sfx/poseidon.mp3"], loop: false, volume: 1.0 * this.sfxVolume });
    this.sounds.legendary = new Howl({ src: ["/assets/sounds/sfx/legendary.mp3"], loop: false, volume: 1.0 * this.sfxVolume });
    this.sounds.sink_ship = new Howl({ src: ["/assets/sounds/sfx/sink_ship.mp3"], loop: false, volume: 0.95 * this.sfxVolume });
    this.sounds.storage_alarm = new Howl({ src: ["/assets/sounds/sfx/storage_alarm.mp3"], loop: false, volume: 0.85 * this.sfxVolume });
    this.sounds.tnt = new Howl({ src: ["/assets/sounds/sfx/tnt.mp3"], loop: false, volume: 1.0 * this.sfxVolume });
  }

  private readPrefs() {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(AUDIO_PREF_KEY);
      if (!raw) return;
      const pref = JSON.parse(raw) as Partial<AudioPref>;
      this.muted = Boolean(pref.isMuted);
      if (typeof pref.musicVolume === "number") {
        this.musicVolume = Math.max(0, Math.min(1, pref.musicVolume));
      }
      if (typeof pref.sfxVolume === "number") {
        this.sfxVolume = Math.max(0, Math.min(1, pref.sfxVolume));
      }
    } catch {
      // Ignore invalid prefs.
    }
  }

  private persistPrefs() {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      AUDIO_PREF_KEY,
      JSON.stringify({ isMuted: this.muted, musicVolume: this.musicVolume, sfxVolume: this.sfxVolume } satisfies AudioPref)
    );
  }

  private applyPrefs() {
    this.sounds.music?.volume(this.musicVolume);
    this.sounds.sea?.volume(this.musicVolume * 0.7);
    this.sounds.rod_cast?.volume(0.8 * this.sfxVolume);
    this.sounds.harpoon?.volume(0.95 * this.sfxVolume);
    this.sounds.rod_break?.volume(0.9 * this.sfxVolume);
    this.sounds.fish_catch?.volume(0.85 * this.sfxVolume);
    this.sounds.bubble_catch?.volume(0.85 * this.sfxVolume);
    this.sounds.click?.volume(0.6 * this.sfxVolume);
    this.sounds.two_in_a_row?.volume(0.9 * this.sfxVolume);
    this.sounds.combo?.volume(0.9 * this.sfxVolume);
    this.sounds.on_fire?.volume(0.95 * this.sfxVolume);
    this.sounds.unstoppable?.volume(0.95 * this.sfxVolume);
    this.sounds.poseidon?.volume(1.0 * this.sfxVolume);
    this.sounds.legendary?.volume(1.0 * this.sfxVolume);
    this.sounds.sink_ship?.volume(0.95 * this.sfxVolume);
    this.sounds.storage_alarm?.volume(0.85 * this.sfxVolume);
    this.sounds.tnt?.volume(1.0 * this.sfxVolume);
    Object.values(this.sounds).forEach((sound) => sound?.mute(this.muted));
  }

  private resumeAudioContext() {
    const audioContext = Howler.ctx;
    if (!audioContext || audioContext.state === "running") {
      return Promise.resolve();
    }

    return audioContext.resume().catch(() => undefined);
  }

  private ensureAmbientPlayback() {
    if (!this.ambientRequested) return;

    if (this.sounds.music && !this.sounds.music.playing()) {
      this.sounds.music.play();
    }
    if (this.sounds.sea && !this.sounds.sea.playing()) {
      this.sounds.sea.play();
    }
  }

  public playMusic() {
    this.ambientRequested = true;
    void this.resumeAudioContext().finally(() => {
      this.applyPrefs();
      this.ensureAmbientPlayback();
      this.needsVisibilityResume = false;
    });
  }

  public stopMusic() {
    this.ambientRequested = false;
    this.needsVisibilityResume = false;
    this.sounds.music?.stop();
    this.sounds.sea?.stop();
  }

  public playSfx(name: SfxName) {
    const sound = this.sounds[name];
    if (!sound) return;

    if (Howler.ctx && Howler.ctx.state !== "running") {
      void this.resumeAudioContext().finally(() => {
        this.applyPrefs();
        sound.play();
      });
      return;
    }

    sound.play();
  }

  public handleVisibilityChange(isVisible: boolean) {
    if (!isVisible) {
      this.needsVisibilityResume = true;
      return;
    }

    void this.resumeAudioContext().finally(() => {
      this.applyPrefs();
      if (this.needsVisibilityResume) {
        this.ensureAmbientPlayback();
      }
      this.needsVisibilityResume = false;
    });
  }

  public setMusicVolume(v: number) {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this.sounds.music?.volume(this.musicVolume);
    this.sounds.sea?.volume(this.musicVolume * 0.7);
    this.persistPrefs();
  }

  public setSfxVolume(v: number) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this.sounds.rod_cast?.volume(0.8 * this.sfxVolume);
    this.sounds.harpoon?.volume(0.95 * this.sfxVolume);
    this.sounds.rod_break?.volume(0.9 * this.sfxVolume);
    this.sounds.fish_catch?.volume(0.85 * this.sfxVolume);
    this.sounds.bubble_catch?.volume(0.85 * this.sfxVolume);
    this.sounds.click?.volume(0.6 * this.sfxVolume);
    this.sounds.two_in_a_row?.volume(0.9 * this.sfxVolume);
    this.sounds.combo?.volume(0.9 * this.sfxVolume);
    this.sounds.on_fire?.volume(0.95 * this.sfxVolume);
    this.sounds.unstoppable?.volume(0.95 * this.sfxVolume);
    this.sounds.poseidon?.volume(1.0 * this.sfxVolume);
    this.sounds.legendary?.volume(1.0 * this.sfxVolume);
    this.sounds.sink_ship?.volume(0.95 * this.sfxVolume);
    this.sounds.storage_alarm?.volume(0.85 * this.sfxVolume);
    this.sounds.tnt?.volume(1.0 * this.sfxVolume);
    this.persistPrefs();
  }

  public mute() {
    this.muted = true;
    Object.values(this.sounds).forEach((sound) => sound?.mute(true));
    this.persistPrefs();
  }

  public unmute() {
    this.muted = false;
    Object.values(this.sounds).forEach((sound) => sound?.mute(false));
    this.persistPrefs();
  }

  public isMuted() {
    return this.muted;
  }

  public getVolumes() {
    return {
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      isMuted: this.muted,
    };
  }
}
