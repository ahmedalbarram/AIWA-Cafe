export type AmbientChannelId = "rain" | "cafe" | "espresso";

interface ChannelNodes {
  gain: GainNode;
  sources: AudioScheduledSourceNode[];
}

/**
 * Pure client-side Web Audio API procedural ambient soundscape engine.
 * - Zero external audio files or network requests.
 * - Lazy-initializes AudioContext strictly on explicit user interaction.
 * - Uses smooth linear gain ramps so toggles never click or pop.
 */
export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels = new Map<AmbientChannelId, ChannelNodes>();
  private levels: Record<AmbientChannelId, number> = {
    rain: 0,
    cafe: 0,
    espresso: 0,
  };
  private masterLevel = 0.72;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;

    try {
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = this.masterLevel;
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.masterGain = master;

      this.channels.set("rain", this.buildRainChannel(ctx, master));
      this.channels.set("cafe", this.buildCafeChannel(ctx, master));
      this.channels.set("espresso", this.buildEspressoChannel(ctx, master));
      return ctx;
    } catch {
      return null;
    }
  }

  private createNoiseBuffer(
    ctx: AudioContext,
    type: "pink" | "brown" | "white",
    seconds = 4,
  ): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === "white") {
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    } else if (type === "pink") {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.4;
      }
    }
    return buffer;
  }

  private buildRainChannel(ctx: AudioContext, dest: AudioNode): ChannelNodes {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, "pink", 4);
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1150;
    bp.Q.value = 0.62;

    const shelf = ctx.createBiquadFilter();
    shelf.type = "lowshelf";
    shelf.frequency.value = 260;
    shelf.gain.value = 4;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(bp);
    bp.connect(shelf);
    shelf.connect(gain);
    gain.connect(dest);
    src.start();
    return { gain, sources: [src] };
  }

  private buildCafeChannel(ctx: AudioContext, dest: AudioNode): ChannelNodes {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, "brown", 5);
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;

    // Gentle warm acoustic fifth hum (ultra subtle cozy café resonance)
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 130.81; // C3
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = 196.0; // G3
    const humGain = ctx.createGain();
    humGain.gain.value = 0.014;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(lp);
    lp.connect(gain);
    osc1.connect(humGain);
    osc2.connect(humGain);
    humGain.connect(gain);
    gain.connect(dest);

    src.start();
    osc1.start();
    osc2.start();
    return { gain, sources: [src, osc1, osc2] };
  }

  private buildEspressoChannel(ctx: AudioContext, dest: AudioNode): ChannelNodes {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, "white", 3);
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.value = 2400;
    hp.Q.value = 1.1;

    // Slow rhythmic steam wand breathing LFO
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.16;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.05;
    const steamEnv = ctx.createGain();
    steamEnv.gain.value = 0.08;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    lfo.connect(lfoDepth);
    lfoDepth.connect(steamEnv.gain);
    src.connect(hp);
    hp.connect(steamEnv);
    steamEnv.connect(gain);
    gain.connect(dest);

    src.start();
    lfo.start();
    return { gain, sources: [src, lfo] };
  }

  setChannel(id: AmbientChannelId, level: number) {
    const clamped = Math.max(0, Math.min(1, level));
    this.levels[id] = clamped;
    if (clamped > 0 && !this.ctx) {
      this.ensureContext();
    }
    const ctx = this.ctx;
    const ch = this.channels.get(id);
    if (!ctx || !ch) return;
    if (clamped > 0 && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    const target =
      id === "rain"
        ? clamped * 0.42
        : id === "cafe"
          ? clamped * 0.34
          : clamped * 0.38;
    const now = ctx.currentTime;
    ch.gain.gain.cancelScheduledValues(now);
    ch.gain.gain.setValueAtTime(ch.gain.gain.value, now);
    ch.gain.gain.linearRampToValueAtTime(target, now + 0.18);
  }

  setMaster(level: number) {
    const clamped = Math.max(0, Math.min(1, level));
    this.masterLevel = clamped;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(clamped, now + 0.12);
  }

  muteAll() {
    (["rain", "cafe", "espresso"] as AmbientChannelId[]).forEach((id) =>
      this.setChannel(id, 0),
    );
  }

  dispose() {
    for (const ch of this.channels.values()) {
      for (const s of ch.sources) {
        try {
          s.stop();
        } catch {}
      }
    }
    this.channels.clear();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
