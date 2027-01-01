import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  CirclePlay,
  RotateCcw,
} from "lucide-react";
import scenes from "./intro.json";

const { duration, cues } = scenes;
const time = (seconds: number) =>
  Math.floor(seconds / 60) +
  ":" +
  String(Math.floor(seconds % 60)).padStart(2, "0");
export function IntroButton({ watch }: { watch: () => void }) {
  return (
    <button className="pill watch" onClick={watch} aria-haspopup="dialog">
      <CirclePlay aria-hidden size={18} />
      Watch intro <span>{time(duration)}</span>
    </button>
  );
}

export default function Intro() {
  const ref = useRef<HTMLVideoElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [full, setFull] = useState(false);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const video = ref.current!;
    const resize = () => setFull(!!document.fullscreenElement);
    const hide = () => {
      if (document.hidden) video.pause();
    };
    document.addEventListener("fullscreenchange", resize);
    document.addEventListener("visibilitychange", hide);
    video.play().catch(() => {
      if (video.isConnected && video.paused)
        setNotice("Press play to start the introduction.");
    });
    return () => {
      video.pause();
      document.removeEventListener("fullscreenchange", resize);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  function toggle() {
    const v = ref.current!;
    if (!v.paused) v.pause();
    else {
      if (v.ended) v.currentTime = 0;
      v.play().catch(() => setNotice("Press play to start the introduction."));
    }
  }
  const ended = elapsed >= duration;
  return (
    <div className="intro-player">
      <h3>About me</h3>
      <div className="screen" ref={player}>
        <video
          ref={ref}
          src="/about-me.mp4"
          playsInline
          preload="auto"
          aria-label="Sai Chandu Kaligatla’s engineering journey with open captions"
          onClick={toggle}
          onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
          onPlaying={() => {
            setPlaying(true);
            setNotice("");
          }}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setElapsed(duration);
          }}
          onError={() => setFailed(true)}
        />
        {failed ? (
          <p role="alert">Video unavailable. Read the transcript below.</p>
        ) : (
          <div className="film-controls">
            <button
              aria-label={
                playing ? "Pause video" : ended ? "Replay video" : "Play video"
              }
              onClick={toggle}
            >
              {playing ? <Pause /> : ended ? <RotateCcw /> : <Play />}
            </button>
            <input
              type="range"
              aria-label="Video position"
              min="0"
              max={duration}
              step="0.1"
              value={elapsed}
              aria-valuetext={time(elapsed)}
              onChange={(e) => {
                ref.current!.currentTime = Number(e.target.value);
                setElapsed(Number(e.target.value));
              }}
            />
            <output aria-live="off">
              {time(elapsed)} / {time(duration)}
            </output>
            <button
              aria-label={muted ? "Enable narration" : "Mute narration"}
              onClick={() => {
                const node = ref.current!;
                node.muted = !node.muted;
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            {typeof document !== "undefined" && document.fullscreenEnabled && (
              <button
                aria-label={full ? "Exit full screen" : "Full screen"}
                onClick={() => {
                  if (full) void document.exitFullscreen();
                  else void player.current?.requestFullscreen();
                }}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
          </div>
        )}
      </div>
      {!failed && (
        <p className="film-note" role="status">
          {notice || "Narrated by Sai Chandu Kaligatla · Captions are on"}
        </p>
      )}
      <details>
        <summary>Read transcript</summary>
        {scenes.starts.map((start, index) => (
          <p key={start}>
            {cues
              .filter(
                ([at]) =>
                  Number(at) >= start &&
                  Number(at) < (scenes.starts[index + 1] ?? duration),
              )
              .map((row) => row.slice(2).join(" "))
              .join(" ")}
          </p>
        ))}
      </details>
    </div>
  );
}
