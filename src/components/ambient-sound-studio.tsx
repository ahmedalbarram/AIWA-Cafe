"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  CloudRain,
  Coffee,
  Flame,
  Headphones,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { Locale } from "@/data/catalog";
import {
  AmbientAudioEngine,
  type AmbientChannelId,
} from "@/lib/ambient-audio";

const PRESETS: readonly {
  id: string;
  label: Record<Locale, string>;
  levels: Record<AmbientChannelId, number>;
}[] = [
  {
    id: "focus",
    label: { en: "Focus Zone", ar: "مود التركيز" },
    levels: { cafe: 0.55, rain: 0.28, espresso: 0.12 },
  },
  {
    id: "rainy",
    label: { en: "Rainy Corniche", ar: "مطر الكورنيش" },
    levels: { rain: 0.72, cafe: 0.26, espresso: 0 },
  },
  {
    id: "bar",
    label: { en: "Espresso Bar", ar: "بار الإسبريسو" },
    levels: { espresso: 0.58, cafe: 0.48, rain: 0 },
  },
] as const;

const CHANNELS: readonly {
  id: AmbientChannelId;
  label: Record<Locale, string>;
  desc: Record<Locale, string>;
  icon: "rain" | "cafe" | "espresso";
}[] = [
  {
    id: "rain",
    label: { en: "Corniche Rain", ar: "مطر الكورنيش" },
    desc: {
      en: "Soft coastal drizzle on café glass",
      ar: "صوت مطر خفيف على إزاز الكافيه",
    },
    icon: "rain",
  },
  {
    id: "cafe",
    label: { en: "Café Ambience", ar: "همهمة الكافيه" },
    desc: {
      en: "Warm cozy resonance from Stanley",
      ar: "أجواء هادية ودافية زي فرع ستانلي",
    },
    icon: "cafe",
  },
  {
    id: "espresso",
    label: { en: "Espresso Bar", ar: "آلة الإسبريسو" },
    desc: {
      en: "Gentle rhythmic steam wand hiss",
      ar: "صوت بخار ناعم من بار القهوة",
    },
    icon: "espresso",
  },
] as const;

export function AmbientSoundStudio({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const engineRef = useRef<AmbientAudioEngine | null>(null);

  const [open, setOpen] = useState(false);
  const [levels, setLevels] = useState<Record<AmbientChannelId, number>>({
    rain: 0,
    cafe: 0,
    espresso: 0,
  });
  const [master, setMaster] = useState(0.72);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  function getEngine(): AmbientAudioEngine {
    if (!engineRef.current) {
      engineRef.current = new AmbientAudioEngine();
    }
    return engineRef.current;
  }

  const anyActive = levels.rain > 0 || levels.cafe > 0 || levels.espresso > 0;
  const energy = Math.min(
    1,
    ((levels.rain + levels.cafe + levels.espresso) / 1.8) * master,
  );

  function updateChannel(id: AmbientChannelId, val: number) {
    setActivePreset(null);
    setLevels((prev) => ({ ...prev, [id]: val }));
    getEngine().setChannel(id, val);
  }

  function applyPreset(presetId: string) {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const eng = getEngine();
    eng.setMaster(master);
    eng.setChannel("rain", preset.levels.rain);
    eng.setChannel("cafe", preset.levels.cafe);
    eng.setChannel("espresso", preset.levels.espresso);
    setLevels({ ...preset.levels });
    setActivePreset(presetId);
  }

  function updateMaster(val: number) {
    setMaster(val);
    engineRef.current?.setMaster(val);
  }

  function handleMuteAll() {
    engineRef.current?.muteAll();
    setLevels({ rain: 0, cafe: 0, espresso: 0 });
    setActivePreset(null);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className={`site-header__sound${anyActive ? " is-playing" : ""}`}
          aria-label={
            ar
              ? anyActive
                ? "أجواء أيوة الصوتية (شغّالة)"
                : "افتح أجواء أيوة الصوتية"
              : anyActive
                ? "AIWA Ambient Sound (playing)"
                : "Open AIWA Ambient Sound"
          }
          aria-pressed={anyActive}
          title={ar ? "أجواء الكافيه" : "Café Ambient Sound"}
        >
          {anyActive ? (
            <span className="sh-eq" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          ) : (
            <Headphones size={16} aria-hidden />
          )}
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="amb-overlay" />
        <Dialog.Content
          className="amb-dialog"
          dir={ar ? "rtl" : "ltr"}
          lang={locale}
        >
          <div className="amb-head">
            <div>
              <Dialog.Title className="amb-title">
                {ar ? "أجواء أيوة الصوتية" : "AIWA Sound Studio"}
              </Dialog.Title>
              <Dialog.Description className="amb-sub">
                {ar
                  ? "أصوات محيطية هادية مولّدة محليًا عشان تعيش جو فرع ستانلي."
                  : "Cozy local ambient soundscapes crafted for Stanley vibes."}
              </Dialog.Description>
            </div>
            <Dialog.Close
              className="amb-close"
              aria-label={ar ? "إغلاق" : "Close"}
            >
              <X size={18} aria-hidden />
            </Dialog.Close>
          </div>

          {/* 3D Orbiting Acoustic Visualizer */}
          <div
            className={`amb-viz${anyActive ? " is-active" : ""}`}
            style={{ "--amb-energy": energy.toFixed(2) } as React.CSSProperties}
            aria-hidden
          >
            <span className="amb-ring amb-ring--1" />
            <span className="amb-ring amb-ring--2" />
            <span className="amb-ring amb-ring--3" />
            <span className="amb-core">
              <img src="/branding/logo.png" alt="" width={46} height={46} />
            </span>
            <div className="amb-bars">
              {Array.from({ length: 9 }).map((_, idx) => (
                <i
                  key={idx}
                  style={{
                    animationDelay: `${(idx * 0.13).toFixed(2)}s`,
                    animationDuration: `${(0.75 + (idx % 3) * 0.28).toFixed(2)}s`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Mood Presets */}
          <div className="amb-presets">
            <span className="amb-label">
              {ar ? "أجواء جاهزة" : "Quick Mood Presets"}
            </span>
            <div className="amb-preset-row">
              {PRESETS.map((p) => {
                const active = activePreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`amb-preset-btn${active ? " is-active" : ""}`}
                    aria-pressed={active}
                    onClick={() => applyPreset(p.id)}
                  >
                    {p.label[locale]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Channel Mixers */}
          <div className="amb-channels">
            {CHANNELS.map((ch) => {
              const val = levels[ch.id];
              const on = val > 0;
              return (
                <div
                  key={ch.id}
                  className={`amb-ch${on ? " is-on" : ""}`}
                >
                  <button
                    type="button"
                    className="amb-ch__toggle"
                    aria-pressed={on}
                    onClick={() => updateChannel(ch.id, on ? 0 : 0.55)}
                  >
                    <span className="amb-ch__ico">
                      {ch.icon === "rain" ? (
                        <CloudRain size={17} aria-hidden />
                      ) : ch.icon === "cafe" ? (
                        <Coffee size={17} aria-hidden />
                      ) : (
                        <Flame size={17} aria-hidden />
                      )}
                    </span>
                    <span className="amb-ch__txt">
                      <strong>{ch.label[locale]}</strong>
                      <small>{ch.desc[locale]}</small>
                    </span>
                  </button>
                  <input
                    type="range"
                    className="amb-slider"
                    min={0}
                    max={1}
                    step={0.05}
                    value={val}
                    aria-label={ch.label[locale]}
                    onChange={(e) =>
                      updateChannel(ch.id, parseFloat(e.target.value))
                    }
                  />
                </div>
              );
            })}
          </div>

          {/* Master Volume + Mute All */}
          <div className="amb-foot">
            <div className="amb-master">
              <Volume2 size={16} aria-hidden />
              <input
                type="range"
                className="amb-slider amb-slider--master"
                min={0}
                max={1}
                step={0.05}
                value={master}
                aria-label={ar ? "مستوى الصوت الرئيسي" : "Master volume"}
                onChange={(e) => updateMaster(parseFloat(e.target.value))}
              />
            </div>

            <button
              type="button"
              className="amb-mute-btn"
              onClick={handleMuteAll}
              disabled={!anyActive}
            >
              <VolumeX size={15} aria-hidden />
              <span>{ar ? "كتم الكل" : "Mute all"}</span>
            </button>
          </div>

          <p className="amb-note">
            {ar
              ? "مولّد محليًا عبر Web Audio API بدون ملفات خارجية · مكتوم افتراضيًا."
              : "Synthesized locally via Web Audio API · zero downloads · starts muted."}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
