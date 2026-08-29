import React, { useEffect, useState } from "react";

export function BootScreen({ onStart }) {
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);
  const begin = () => onStart(name.trim() || "a friend");
  return <main className="boot-screen" onPointerMove={(event) => setTilt({ x: (event.clientX / window.innerWidth - .5) * 2, y: (event.clientY / window.innerHeight - .5) * 2 })}><div className="boot-sky" aria-hidden="true"><span className="boot-moon" /><span className="boot-star star-a" /><span className="boot-star star-b" /><span className="boot-star star-c" /></div><div className="moon" /><button type="button" className="floating-lantern" aria-label="Start the village" onClick={begin} style={{ "--tilt-x": tilt.x, "--tilt-y": tilt.y }}><div className="lantern-halo" /><div className="lantern-cage"><i /><i /><i /></div><div className="lantern-flame" /></button><div className="boot-wrap"><p className="eyebrow">A SMALL STORY IN THE DARK</p><h1>THE LAST<br /><em>LANTERN</em></h1><p className="boot-copy">The village went quiet at sundown.<br />One small light is still waiting.</p>{ready && <div className="name-entry"><label htmlFor="traveler-name">WHO ARE YOU BRINGING LIGHT FOR?</label><input id="traveler-name" value={name} onChange={(event) => setName(event.target.value.slice(0, 18))} onKeyDown={(event) => { if (event.key === "Enter") begin(); }} placeholder="TYPE A NAME" autoComplete="off" /><button type="button" className="primary-button" onClick={begin}>Enter the village <span>↗</span></button></div>}</div><div className="boot-meta"><span>10 LANTERNS / 10 MEMORIES</span><span>USE HEADPHONES</span></div></main>;
}

export function Prologue({ name, muted, onContinue }) {
  useEffect(() => {
    if (muted || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return undefined;
    const voice = new window.SpeechSynthesisUtterance(`Tonight, ${name}, you return to a village that forgot the sun. Ten lanterns are waiting. Light them, and listen to what remains.`);
    voice.rate = 0.78;
    voice.pitch = 0.86;
    voice.volume = 0.7;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(voice);
    return () => window.speechSynthesis.cancel();
  }, [muted, name]);
  return <main className="prologue"><div className="prologue-horizon" /><div className="prologue-orbit" /><div className="prologue-echo" aria-hidden="true" /><div className="prologue-content"><p className="eyebrow">A NOTE LEFT IN THE DARK</p><p className="prologue-kicker">FOR {name.toUpperCase()}</p><h2>When the sun went down,<br /><em>the village kept waiting.</em></h2><p className="prologue-copy">No one knows where everyone went. But every evening, a few small lights return — as if the village remembers the way home.</p><div className="prologue-rule"><span /></div><p className="prologue-instruction">Find the ten lanterns.<br />Each one carries a memory.</p><button type="button" className="primary-button" onClick={onContinue}>Begin the walk <span>↗</span></button></div></main>;
}

export function HUD({ count, playerName, muted, onMute, onExit, near }) {
  return <><header className="hud"><div className="brand">THE LAST <em>LANTERN</em></div><div className="traveler-tag">FOR <b>{playerName}</b></div><div className="hud-count" aria-label={`${count} of 10 lanterns lit`}><span className="hud-orb" />LANTERNS: <b>{count} / 10</b><i><span style={{ width: `${count * 10}%` }} /></i></div><button type="button" className="sound-toggle" onClick={onMute} aria-label="Toggle sound">{muted ? "SOUND OFF" : "SOUND ON"} <b>{muted ? "×" : "◉"}</b></button><button type="button" className="exit-button" onClick={onExit}>EXIT <span>↗</span></button></header><div className="hud-spark spark-one" /><div className="hud-spark spark-two" /><div className="objective">{count === 10 ? "THE VILLAGE REMEMBERS" : `${10 - count} LIGHTS LEFT TO FIND`}</div>{near && <div className="interact"><kbd>E</kbd> LIGHT {near.place}<span className="interact-glow" /></div>}</>;
}

export function MobileControls() {
  const send = (key, pressed) => {
    window.dispatchEvent(new KeyboardEvent(pressed ? "keydown" : "keyup", { key }));
  };
  const button = (label, key, className = "") => <button className={`mobile-key ${className}`} onPointerDown={(event) => { event.preventDefault(); send(key, true); }} onPointerUp={() => send(key, false)} onPointerCancel={() => send(key, false)} onPointerLeave={() => send(key, false)}>{label}</button>;
  return <div className="mobile-controls" aria-label="Touch movement controls">{button("↑", "w", "up")}{button("←", "a", "left")}{button("↓", "s", "down")}{button("→", "d", "right")}{button("LIGHT", "e", "light")}<span className="mobile-look">SWIPE TO LOOK</span></div>;
}

export function MemoryOverlay({ lantern, onClose }) {
  return <div className="memory-overlay" role="dialog" aria-modal="true"><div className="memory-card"><div className="memory-emblem" aria-hidden="true"><span /></div><p className="eyebrow">MEMORY {String(lantern.id).padStart(2, "0")} / {lantern.place}</p><p className="memory-text">“{lantern.text}”</p><button className="text-button" onClick={onClose}>Continue walking <span>↗</span></button></div></div>;
}

export function Ending({ playerName, muted, onRestart }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const first = window.setTimeout(() => setPhase(1), 1100);
    const second = window.setTimeout(() => setPhase(2), 3400);
    const third = window.setTimeout(() => setPhase(3), 5500);
    return () => [first, second, third].forEach(window.clearTimeout);
  }, []);
  useEffect(() => {
    if (muted || !window.speechSynthesis || phase === 0) return undefined;
    const phrases = {
      1: `The first light found its way to ${playerName}.`,
      2: "The village was never empty. You were simply looking for people.",
      3: "Sometimes, you don't need to change the world. Just bring a little light.",
    };
    if (typeof window.SpeechSynthesisUtterance !== "function") return undefined;
    const voice = new window.SpeechSynthesisUtterance(phrases[phase]);
    voice.rate = 0.78;
    voice.pitch = 0.88;
    voice.volume = 0.75;
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
    const timer = window.setTimeout(() => window.speechSynthesis.speak(voice), 80);
    return () => {
      window.clearTimeout(timer);
      window.speechSynthesis.cancel();
    };
  }, [muted, phase, playerName]);
  return <main className={`ending ending-phase-${phase}`}><div className="ending-sky" /><div className="ending-sun" /><img className="ending-village" src="/village-sunrise.svg" alt="The village glowing at sunrise" /><div className="ending-scanlines" /><div className="ending-data" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div><div className="ending-content" aria-live="polite"><p className="eyebrow">THE LAST LANTERN / MORNING</p>{phase === 0 && <div className="ending-scan">MEMORY INDEXING <b>100%</b><i><span /></i></div>}{phase >= 1 && <p className="ending-line reveal-line">The first light found its way to <em>{playerName}.</em></p>}{phase >= 2 && <><p className="ending-line reveal-line">The village was never empty.</p><p className="ending-line reveal-line">You were simply looking for people.</p></>}{phase >= 3 && <><p className="ending-line reveal-line">Sometimes, you don't need to change the world.</p><p className="ending-line reveal-line">Just bring a little <em>light.</em></p><h1>THE LAST<br /><em>LANTERN</em></h1><button type="button" className="primary-button" onClick={onRestart}>Walk it again <span>↗</span></button></>}</div></main>;
}
