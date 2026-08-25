/**
 * ===================================================================
 * AUDIO ENGINE & SOUND SYNTHESIS
 * ===================================================================
 * Provides:
 * 1. Web Audio API synthesized sound FX (lock chime, pop, heart collect, flame whoosh, slice)
 * 2. Background Romantic Music Player with Frequency Analyser (for 3D visualizer)
 * 3. Fallback romantic ambient synthesizer when audio files are pending upload
 * 4. User audio upload management
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.audioElement = new Audio();
    this.analyser = null;
    this.sourceNode = null;
    this.isPlaying = false;
    this.currentTrackIndex = 0;
    this.customTracks = {}; // stores Blob URLs for uploaded audio
    this.synthPlaying = false;
    this.synthInterval = null;
    this.isMuted = false;
    this.onTrackChangeCallbacks = [];
    this.onPlayStateChangeCallbacks = [];

    // Frequency data array
    this.dataArray = new Uint8Array(64);
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.8;
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

        try {
          this.sourceNode = this.ctx.createMediaElementSource(this.audioElement);
          this.sourceNode.connect(this.analyser);
          this.analyser.connect(this.ctx.destination);
        } catch (e) {
          console.warn('Audio node connection warning:', e);
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- SYNTHESIZED SOUND EFFECTS ---

  playLockChime(success = true) {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    if (success) {
      // Golden harmonic arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.2, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.85);
      });
    } else {
      // Soft burgundy error thud
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.25);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  }

  playPopSound() {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.12);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playHeartCollectSound(index = 0) {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const baseFreq = 440; // A4
    // Musical scale ascending as you collect more hearts
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const semitones = scale[index % scale.length] + Math.floor(index / scale.length) * 12;
    const freq = baseFreq * Math.pow(2, semitones / 12);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  playExtinguishSound() {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    // Gentle soft whoosh / puff
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, now);
    filter.frequency.exponentialRampToValueAtTime(200, now + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }

  playSliceSound() {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.18);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  // --- MUSIC PLAYBACK & ROMANTIC SYNTHESIZER ---

  setCustomTrack(trackIndex, fileBlob) {
    if (this.customTracks[trackIndex]) {
      URL.revokeObjectURL(this.customTracks[trackIndex]);
    }
    this.customTracks[trackIndex] = URL.createObjectURL(fileBlob);
  }

  playTrack(index, songs) {
    this.initContext();
    this.currentTrackIndex = index;
    const song = songs[index];
    const src = this.customTracks[index] || song.src;

    this.stopSynthMelody();

    // Check if audio file can be loaded, else fallback to synthesized romantic melody
    this.audioElement.src = src;
    this.audioElement.load();
    const playPromise = this.audioElement.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          this.isPlaying = true;
          this.notifyPlayStateChange(true);
          this.notifyTrackChange(index);
        })
        .catch((err) => {
          console.log('Using romantic synthesized audio fallback for song:', song.title);
          this.startSynthRomanticMelody();
          this.isPlaying = true;
          this.notifyPlayStateChange(true);
          this.notifyTrackChange(index);
        });
    }

    this.audioElement.onended = () => {
      // Seamlessly loop to next track from start to end throughout the experience
      this.playNextTrack(songs);
    };
  }

  togglePlay(songs) {
    this.initContext();
    if (this.isPlaying) {
      this.pause();
    } else {
      if (this.audioElement.src) {
        this.audioElement.play().then(() => {
          this.isPlaying = true;
          this.notifyPlayStateChange(true);
        }).catch(() => {
          this.startSynthRomanticMelody();
          this.isPlaying = true;
          this.notifyPlayStateChange(true);
        });
      } else {
        this.playTrack(this.currentTrackIndex, songs);
      }
    }
  }

  pause() {
    this.isPlaying = false;
    this.audioElement.pause();
    this.stopSynthMelody();
    this.notifyPlayStateChange(false);
  }

  playNextTrack(songs) {
    const nextIndex = (this.currentTrackIndex + 1) % songs.length;
    this.playTrack(nextIndex, songs);
  }

  playPrevTrack(songs) {
    const prevIndex = (this.currentTrackIndex - 1 + songs.length) % songs.length;
    this.playTrack(prevIndex, songs);
  }

  // Romantic ambient synthesizer (Chopin/Ed Sheeran inspired warm romantic chord progressions)
  startSynthRomanticMelody() {
    this.stopSynthMelody();
    this.synthPlaying = true;

    // Romantic chord progressions in D Major / B Minor
    const chords = [
      [293.66, 369.99, 440.0, 587.33], // D Major
      [246.94, 293.66, 369.99, 440.0],  // B minor 7
      [196.00, 246.94, 293.66, 369.99], // G Major 7
      [220.00, 277.18, 329.63, 440.0],  // A Major
    ];

    let chordIdx = 0;
    const playChord = () => {
      if (!this.synthPlaying || !this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime;
      const currentChord = chords[chordIdx % chords.length];
      chordIdx++;

      currentChord.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.15);

        gain.gain.setValueAtTime(0, now + i * 0.15);
        gain.gain.linearRampToValueAtTime(0.08, now + i * 0.15 + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 3.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.15);
        osc.stop(now + i * 0.15 + 3.4);
      });
    };

    playChord();
    this.synthInterval = setInterval(playChord, 3500);
  }

  stopSynthMelody() {
    this.synthPlaying = false;
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  getFrequencyData() {
    if (this.analyser && (this.isPlaying || this.synthPlaying)) {
      this.analyser.getByteFrequencyData(this.dataArray);
      return this.dataArray;
    }
    // Return simulated smooth wave if no active analyser data
    if (this.isPlaying || this.synthPlaying) {
      const time = performance.now() * 0.003;
      for (let i = 0; i < this.dataArray.length; i++) {
        this.dataArray[i] = Math.floor(
          Math.sin(time + i * 0.3) * 40 + Math.cos(time * 0.8 + i * 0.15) * 40 + 100
        );
      }
      return this.dataArray;
    }
    return new Uint8Array(64);
  }

  onTrackChange(cb) {
    this.onTrackChangeCallbacks.push(cb);
  }
  onPlayStateChange(cb) {
    this.onPlayStateChangeCallbacks.push(cb);
  }

  notifyTrackChange(idx) {
    this.onTrackChangeCallbacks.forEach((cb) => cb(idx));
  }
  notifyPlayStateChange(state) {
    this.onPlayStateChangeCallbacks.forEach((cb) => cb(state));
  }
}

export const sound = new SoundEngine();
