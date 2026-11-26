"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useHadoukenCommand from "./useHadoukenCommand";
import loadSpriteAnimation from "./loadSpriteAnimation";
import {
  BALL_FRAMES,
  FIGHTER_FRAMES,
  SCALE,
  frameSize,
  paintFrame,
} from "./sprites";

const FRAME_MS = [140, 150, 90, 420];
const BALL_TRAVEL_MS = 780;

function playWhoosh() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(720, now + 0.18);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.55);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.62);
  osc.onended = () => ctx.close();
}

function EggShell({ reduced, sprite = false, children }) {
  useEffect(() => {
    if (reduced) return undefined;
    try {
      playWhoosh();
    } catch {
      // sem áudio se o browser bloquear
    }
    return undefined;
  }, [reduced]);

  return (
    <div
      className="hadouken-egg"
      data-sprite={sprite ? "1" : undefined}
      aria-hidden="true"
    >
      <style>{`
        .hadouken-egg {
          position: fixed;
          inset: 0;
          z-index: 99999;
          pointer-events: none;
          overflow: hidden;
        }
        .hadouken-egg__actor {
          position: absolute;
          left: 4vw;
          bottom: 6vh;
          image-rendering: crisp-edges;
          image-rendering: pixelated;
          background: transparent;
          filter: drop-shadow(0 10px 0 rgba(0, 0, 0, 0.18));
        }
        .hadouken-egg[data-sprite="1"] .hadouken-egg__actor {
          left: 0;
          bottom: 0;
        }
        .hadouken-egg__ball {
          position: absolute;
          left: calc(4vw + 140px);
          bottom: calc(6vh + 84px);
          image-rendering: pixelated;
          opacity: 0;
          filter: drop-shadow(0 0 12px #7ecbff);
        }
        .hadouken-egg__ball[data-go="1"] {
          animation: hadouken-ball ${reduced ? 0.35 : 0.78}s linear forwards;
        }
        .hadouken-egg__shot {
          position: absolute;
          left: 137px;
          bottom: 36px;
          width: 64px;
          height: 56px;
          opacity: 0;
          image-rendering: pixelated;
          background: transparent;
        }
        .hadouken-egg__shot[data-go="1"] {
          opacity: 1;
          animation: hadouken-shot ${reduced ? 1.2 : 4.2}s linear forwards;
        }
        .hadouken-egg__impact {
          position: absolute;
          right: 0;
          bottom: 24px;
          width: 72px;
          height: 64px;
          image-rendering: pixelated;
          background: transparent;
          transform-origin: 80% 50%;
          animation: hadouken-impact ${reduced ? 0.22 : 0.46}s ease-out forwards;
        }
        @keyframes hadouken-ball {
          0% { transform: translateX(0) scale(0.7); opacity: 1; }
          15% { opacity: 1; transform: translateX(6vw) scale(1); }
          100% { transform: translateX(72vw) scale(1.35); opacity: 0.95; }
        }
        @keyframes hadouken-shot {
          from { transform: translateX(0); }
          to { transform: translateX(calc(100vw - 200px)); }
        }
        @keyframes hadouken-impact {
          0% { transform: scale(0.35); opacity: 0; }
          30% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(1.55); opacity: 0; }
        }
      `}</style>
      {children}
    </div>
  );
}

function PixelStage({ onDone, reduced }) {
  const fighterRef = useRef(null);
  const ballRef = useRef(null);

  useEffect(() => {
    const fighter = fighterRef.current;
    const ball = ballRef.current;
    if (!fighter || !ball) return undefined;

    const { width, height: rows } = frameSize(FIGHTER_FRAMES[0]);
    fighter.width = width * SCALE;
    fighter.height = rows * SCALE;
    const ballSize = frameSize(BALL_FRAMES[0]);
    ball.width = ballSize.width * (SCALE + 2);
    ball.height = ballSize.height * (SCALE + 2);

    const fighterCtx = fighter.getContext("2d");
    const ballCtx = ball.getContext("2d");
    let frame = 0;
    let ballFrame = 0;
    let stopped = false;
    const timers = [];

    const drawFighter = (index) => {
      fighterCtx.clearRect(0, 0, fighter.width, fighter.height);
      paintFrame(fighterCtx, FIGHTER_FRAMES[index], SCALE);
    };

    const drawBall = (index) => {
      ballCtx.clearRect(0, 0, ball.width, ball.height);
      paintFrame(ballCtx, BALL_FRAMES[index % BALL_FRAMES.length], SCALE + 2);
    };

    drawFighter(0);
    drawBall(0);

    const advance = () => {
      if (stopped) return;
      frame += 1;
      if (frame >= FIGHTER_FRAMES.length) return;
      drawFighter(frame);
      if (frame < FRAME_MS.length) {
        timers.push(window.setTimeout(advance, reduced ? 40 : FRAME_MS[frame]));
      }
    };

    timers.push(window.setTimeout(advance, reduced ? 40 : FRAME_MS[0]));

    const ballDelay = reduced ? 80 : FRAME_MS[0] + FRAME_MS[1] + FRAME_MS[2];
    timers.push(
      window.setTimeout(() => {
        ball.dataset.go = "1";
      }, ballDelay),
    );

    timers.push(
      window.setInterval(() => {
        ballFrame += 1;
        drawBall(ballFrame);
      }, reduced ? 80 : 70),
    );

    const total = reduced ? 700 : ballDelay + BALL_TRAVEL_MS + 280;
    timers.push(window.setTimeout(onDone, total));

    return () => {
      stopped = true;
      timers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
    };
  }, [onDone, reduced]);

  return (
    <EggShell reduced={reduced}>
      <canvas ref={fighterRef} className="hadouken-egg__actor" />
      <canvas ref={ballRef} className="hadouken-egg__ball" />
    </EggShell>
  );
}

const RELEASE_FRAME = 7;
const BODY_CUT = 120;
const SHOT_W = 64;
const SHOT_H = 56;
const SHOT_MS = 4200;
const BALL_CROP = [
  { x: 61, y: 27, w: 49, h: 37 },
  { x: 48, y: 32, w: 50, h: 25 },
  { x: 40, y: 30, w: 60, h: 30 },
  { x: 33, y: 33, w: 52, h: 24 },
  { x: 17, y: 30, w: 58, h: 31 },
  { x: 7, y: 19, w: 57, h: 51 },
];

function SpriteStage({ frames, shot, onDone, reduced }) {
  const fighterRef = useRef(null);
  const shotsRef = useRef(null);
  const onDoneRef = useRef(onDone);
  const playRef = useRef(null);
  const height = frames[0].height;

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const fighter = fighterRef.current;
    const shots = shotsRef.current;
    if (!fighter || !shots) return undefined;

    const width = frames[0].width;
    fighter.width = width;
    fighter.height = height;

    const fighterCtx = fighter.getContext("2d");
    fighterCtx.imageSmoothingEnabled = false;
    const ballFrames = frames.slice(RELEASE_FRAME);
    const travel = reduced ? 1200 : SHOT_MS;

    let dead = false;
    let playing = false;
    let idle = false;
    let queue = 0;
    let shotsAlive = 0;
    let animTimer = 0;
    let breathTimer = 0;
    let breathIndex = 0;
    let animToken = 0;
    const shotTimers = [];
    const BREATH = [0, 1];
    const IMPACT = { x: 7, y: 19, w: 57, h: 51 };
    const IMPACT_W = 72;
    const IMPACT_H = 64;

    const drawFighter = (index) => {
      const image = frames[index].image;
      fighterCtx.clearRect(0, 0, width, height);
      if (!image) return;
      fighterCtx.save();
      fighterCtx.translate(width, 0);
      fighterCtx.scale(-1, 1);
      if (index < RELEASE_FRAME) {
        fighterCtx.drawImage(image, 0, 0, width, height);
      } else {
        const bodyW = width - BODY_CUT;
        fighterCtx.drawImage(image, BODY_CUT, 0, bodyW, height, BODY_CUT, 0, bodyW, height);
      }
      fighterCtx.restore();
    };

    const maybeFinish = () => {
      if (!dead && !playing && idle && queue === 0 && shotsAlive === 0) onDoneRef.current();
    };

    const stopBreath = () => {
      window.clearTimeout(breathTimer);
    };

    const startBreath = () => {
      stopBreath();
      playing = false;
      idle = true;
      const loop = () => {
        if (dead || playing) return;
        drawFighter(BREATH[breathIndex % BREATH.length]);
        breathIndex += 1;
        breathTimer = window.setTimeout(loop, reduced ? 80 : 260);
      };
      loop();
      maybeFinish();
    };

    const spawnImpact = () => {
      const canvas = document.createElement("canvas");
      canvas.className = "hadouken-egg__impact";
      canvas.width = IMPACT_W;
      canvas.height = IMPACT_H;
      const impactCtx = canvas.getContext("2d");
      impactCtx.imageSmoothingEnabled = false;
      const burst = frames[frames.length - 1];
      const dx = Math.round((IMPACT_W - IMPACT.w) / 2);
      const dy = Math.round((IMPACT_H - IMPACT.h) / 2);
      if (burst?.image) {
        impactCtx.save();
        impactCtx.translate(IMPACT_W, 0);
        impactCtx.scale(-1, 1);
        impactCtx.drawImage(
          burst.image,
          IMPACT.x,
          IMPACT.y,
          IMPACT.w,
          IMPACT.h,
          dx,
          dy,
          IMPACT.w,
          IMPACT.h,
        );
        impactCtx.restore();
      }
      shots.appendChild(canvas);
      const done = window.setTimeout(() => {
        canvas.remove();
        shotsAlive -= 1;
        maybeFinish();
      }, reduced ? 220 : 460);
      shotTimers.push(done);
    };

    const spawnShot = () => {
      const canvas = document.createElement("canvas");
      canvas.className = "hadouken-egg__shot";
      canvas.width = SHOT_W;
      canvas.height = SHOT_H;
      const shotCtx = canvas.getContext("2d");
      shotCtx.imageSmoothingEnabled = false;
      let cropIndex = 0;

      const paint = () => {
        const frame = ballFrames[cropIndex % ballFrames.length];
        const crop = BALL_CROP[cropIndex % BALL_CROP.length];
        shotCtx.clearRect(0, 0, SHOT_W, SHOT_H);
        if (!frame?.image) return;
        const dx = Math.round((SHOT_W - crop.w) / 2);
        const dy = Math.round((SHOT_H - crop.h) / 2);
        shotCtx.save();
        shotCtx.translate(SHOT_W, 0);
        shotCtx.scale(-1, 1);
        shotCtx.drawImage(frame.image, crop.x, crop.y, crop.w, crop.h, dx, dy, crop.w, crop.h);
        shotCtx.restore();
      };

      paint();
      shots.appendChild(canvas);
      canvas.getBoundingClientRect();
      canvas.dataset.go = "1";
      shotsAlive += 1;

      const flicker = window.setInterval(() => {
        cropIndex += 1;
        paint();
      }, reduced ? 40 : 80);
      const done = window.setTimeout(() => {
        window.clearInterval(flicker);
        canvas.remove();
        spawnImpact();
      }, travel);
      shotTimers.push(flicker, done);
    };

    const startAttack = () => {
      stopBreath();
      animToken += 1;
      const token = animToken;
      playing = true;
      idle = false;
      let index = 0;

      const step = () => {
        if (dead || token !== animToken) return;
        if (index >= frames.length) {
          if (queue > 0) {
            queue -= 1;
            startAttack();
            return;
          }
          startBreath();
          return;
        }
        drawFighter(index);
        if (index === RELEASE_FRAME) spawnShot();
        const duration = reduced ? 40 : index < 3 ? 320 : frames[index].duration;
        index += 1;
        animTimer = window.setTimeout(step, duration);
      };

      step();
    };

    const play = () => {
      if (playing) {
        queue += 1;
        return;
      }
      startAttack();
    };

    playRef.current = play;

    return () => {
      dead = true;
      animToken += 1;
      window.clearTimeout(animTimer);
      window.clearTimeout(breathTimer);
      shotTimers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
      shots.replaceChildren();
      playRef.current = null;
    };
  }, [frames, height, reduced]);

  useEffect(() => {
    if (shot) playRef.current?.();
  }, [shot]);

  return (
    <EggShell sprite reduced={reduced}>
      <canvas ref={fighterRef} className="hadouken-egg__actor" />
      <div ref={shotsRef} />
    </EggShell>
  );
}

function HadoukenStage({ shot, onDone }) {
  const [frames, setFrames] = useState(undefined);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    let cancelled = false;
    loadSpriteAnimation().then((loaded) => {
      if (!cancelled) setFrames(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (frames === undefined) return null;
  if (frames) {
    return <SpriteStage frames={frames} shot={shot} onDone={onDone} reduced={reduced} />;
  }
  return <PixelStage onDone={onDone} reduced={reduced} />;
}

export default function HadoukenEasterEgg() {
  const [shot, setShot] = useState(0);
  const onHadouken = useCallback(() => {
    setShot((id) => id + 1);
  }, []);
  useEffect(() => {
    loadSpriteAnimation();
  }, []);
  useHadoukenCommand(onHadouken);
  if (!shot) return null;
  return <HadoukenStage shot={shot} onDone={() => setShot(0)} />;
}
