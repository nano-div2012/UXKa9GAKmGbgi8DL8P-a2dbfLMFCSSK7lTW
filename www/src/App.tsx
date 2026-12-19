import { useEffect, useRef, useState } from "react";
import { town } from "./town";
import { Icon, Ribbon } from "./Icons";

const defaults = {
  music: 45,
  effects: 65,
  muted: false,
  quality: "Auto",
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
};
function read() {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.zuzu || "{}"),
    } as typeof defaults;
  } catch {
    return defaults;
  }
}
const items = ["Play", "Avatar", "Settings"] as const;
type Panel = (typeof items)[number] | "";
export default function App() {
  const [settings, set] = useState(read),
    [panel, open] = useState<Panel>(""),
    [full, fullscreen] = useState(false),
    [error, report] = useState(false),
    [notice, message] = useState("");
  const current = useRef(settings),
    canvas = useRef<HTMLCanvasElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    music = useRef<HTMLAudioElement>(null),
    started = useRef(false);
  current.current = settings;
  function update(changes: Partial<typeof settings>) {
    set((prev) => ({ ...prev, ...changes }));
  }
  function play(bell = false) {
    const s = current.current;
    if (s.muted || !s.effects) return;
    const fx = new Audio(bell ? "/bell.ogg" : "/tap.ogg");
    fx.volume = s.effects / 100;
    fx.play().catch(() => {});
  }
  function start() {
    started.current = true;
    if (!current.current.muted && music.current?.paused)
      music.current.play().catch(() => {});
  }
  useEffect(() => {
    try {
      localStorage.zuzu = JSON.stringify(settings);
    } catch {
      /* storage unavailable */
    }
    const audio = music.current!;
    audio.volume = settings.music / 100;
    if (settings.muted) audio.pause();
    else if (started.current) start();
  }, [settings]);
  useEffect(() => {
    const fs = () => fullscreen(!!document.fullscreenElement),
      vis = () => {
        if (document.hidden) music.current?.pause();
        else if (started.current) start();
      };
    document.addEventListener("fullscreenchange", fs);
    document.addEventListener("visibilitychange", vis);
    const stop = town(
      canvas.current!,
      () => current.current,
      () => play(true),
      () => report(true),
    );
    return () => {
      stop();
      document.removeEventListener("fullscreenchange", fs);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    if (notice) {
      const timeout = setTimeout(() => message(""), 2400);
      return () => clearTimeout(timeout);
    }
  }, [notice]);
  function close() {
    play();
    open("");
  }
  const muted = settings.muted;
  return (
    <main
      className={settings.reduced ? "still" : ""}
      onPointerDown={start}
      onKeyDown={start}
    >
      <audio ref={music} src="/morning.ogg" loop preload="none" />
      <canvas
        ref={canvas}
        aria-label="Town square. Tap the residents, kitten, café door or florist."
      />
      <div className="menu">
        <img
          className="logo"
          src="/logo.webp"
          alt="ZUZU WORLD"
          draggable="false"
        />
        <Ribbon />
        <nav>
          {items.map((item) => (
            <button
              key={item}
              className={"choice " + item}
              onClick={() => {
                play();
                open(item);
              }}
            >
              {item === "Avatar" ? (
                <span className="portrait" />
              ) : (
                <Icon name={item} />
              )}
              <b>{item}</b>
              {item === "Play" && <i />}
            </button>
          ))}
        </nav>
      </div>
      <aside>
        <button
          className="round"
          aria-label={muted ? "Unmute" : "Mute"}
          data-tip={muted ? "Unmute" : "Mute"}
          onClick={() => {
            update({ muted: !muted });
          }}
        >
          <Icon name={muted ? "mute" : "volume"} />
        </button>
        {document.fullscreenEnabled && (
          <button
            className="round"
            aria-label={full ? "Exit full screen" : "Full screen"}
            data-tip={full ? "Exit" : "Full screen"}
            onClick={() => {
              play();
              (full
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen()
              ).catch(() => message("Full screen unavailable"));
            }}
          >
            <Icon name={full ? "exit" : "expand"} />
          </button>
        )}
      </aside>
      {error && (
        <button className="retry" onClick={() => location.reload()}>
          Town artwork unavailable · Retry
        </button>
      )}
      {notice && <output>{notice}</output>}
      <dialog
        ref={dialog}
        aria-labelledby="title"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        {panel && (
          <section>
            <button className="round close" aria-label="Close" onClick={close}>
              <Icon name="close" />
            </button>
            <h1 id="title">
              {panel === "Play"
                ? "World Entry"
                : panel === "Avatar"
                  ? "Avatar Editor"
                  : panel}
            </h1>
            {panel === "Settings" ? (
              <div className="controls">
                {(["music", "effects"] as const).map((key) => (
                  <label key={key}>
                    {key === "music" ? "Music" : "Sound effects"}
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings[key]}
                      onChange={(e) =>
                        update({ [key]: +e.target.value, muted: false })
                      }
                      onPointerUp={() => play()}
                    />
                    <small>{settings[key]}%</small>
                  </label>
                ))}
                <div>
                  Graphics quality
                  <div className="group">
                    {["Auto", "Low", "High"].map((quality) => (
                      <button
                        aria-pressed={settings.quality === quality}
                        key={quality}
                        onClick={() => {
                          play();
                          update({ quality });
                        }}
                      >
                        {quality}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  Reduced motion
                  <button
                    className="switch"
                    aria-label="Reduced motion"
                    role="switch"
                    aria-checked={settings.reduced}
                    onClick={() => {
                      play();
                      update({ reduced: !settings.reduced });
                    }}
                  >
                    <span />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className={"preview " + panel.toLowerCase()}>
                  {panel === "Avatar" && (
                    <>
                      <img src="/girl.webp" alt="Resident in yellow beret" />
                      <img src="/boy.webp" alt="Resident in blue cap" />
                    </>
                  )}
                  <strong>Preview</strong>
                </div>
                <p>
                  {panel === "Play"
                    ? "Welcome to the town square! Open Town gameplay is coming in a future update."
                    : "Meet two of your neighbors! Custom hairstyles, outfits and accessories are coming soon."}
                </p>
              </>
            )}
            <button className="done" onClick={close}>
              {panel === "Settings" ? "Done" : "Back to menu"}
            </button>
          </section>
        )}
      </dialog>
      <div className="rotate">
        <img src="/logo.webp" alt="ZUZU WORLD" />
        <svg
          viewBox="0 0 100 90"
          stroke="currentColor"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        >
          <rect
            x="28"
            y="13"
            width="42"
            height="66"
            rx="7"
            transform="rotate(55 49 46)"
          />
          <path d="M15 38Q12 9 46 6L39 14M46 6L37 3" />
        </svg>
        Rotate your device to play
      </div>
    </main>
  );
}
