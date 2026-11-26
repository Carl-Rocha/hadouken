"use client";

import { useEffect } from "react";

// Hadouken de teclado: ↓ ↘ → + soco.
// Setas ou numpad (2, 3, 6). Soco: A S D F J K L P ou espaço.
// Também aceita ↓ → + soco, que é o atalho que a maioria consegue fazer.

const PUNCH = new Set([
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyF",
  "KeyJ",
  "KeyK",
  "KeyL",
  "KeyP",
  "Space",
]);

const STEP_MS = 650;

function isEditable(el) {
  if (!el || el === document.body) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return Boolean(el.isContentEditable);
}

function isHadouken(buffer) {
  const joined = buffer.join(",");
  return (
    joined.endsWith("D,DF,F,P") ||
    joined.endsWith("D,DF,P") ||
    joined.endsWith("D,F,P")
  );
}

export default function useHadoukenCommand(onHadouken) {
  useEffect(() => {
    const held = new Set();
    const buffer = [];
    let lastAt = 0;

    const push = (token) => {
      const now = performance.now();
      if (now - lastAt > STEP_MS) buffer.length = 0;
      lastAt = now;
      if (buffer[buffer.length - 1] !== token) buffer.push(token);
      if (buffer.length > 8) buffer.shift();
    };

    const motionToken = () => {
      const down = held.has("ArrowDown") || held.has("Numpad2");
      const right = held.has("ArrowRight") || held.has("Numpad6");
      const diagonal = held.has("Numpad3");
      if (diagonal || (down && right)) return "DF";
      if (down) return "D";
      if (right) return "F";
      return null;
    };

    const onKeyDown = (event) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditable(event.target)) return;

      held.add(event.code);

      if (PUNCH.has(event.code)) {
        if (buffer.length === 0) return;
        push("P");
        if (isHadouken(buffer)) {
          buffer.length = 0;
          if (event.code === "Space") event.preventDefault();
          onHadouken();
        }
        return;
      }

      if (
        event.code === "ArrowDown" ||
        event.code === "ArrowRight" ||
        event.code === "Numpad2" ||
        event.code === "Numpad3" ||
        event.code === "Numpad6"
      ) {
        const token = motionToken();
        if (!token) return;
        if (buffer.length > 0) event.preventDefault();
        push(token);
      }
    };

    const onKeyUp = (event) => {
      held.delete(event.code);
      if (isEditable(document.activeElement)) return;
      if (
        event.code !== "ArrowDown" &&
        event.code !== "ArrowRight" &&
        event.code !== "Numpad2" &&
        event.code !== "Numpad6"
      ) {
        return;
      }
      const token = motionToken();
      if (token) push(token);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [onHadouken]);
}
