import React, { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Loader } from "@react-three/drei";
import ArchiveScene from "./components/ArchiveScene";
import { BootScreen, Prologue, Ending, MemoryOverlay, HUD, MobileControls } from "./components/Interface";

function createAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  return AudioContextConstructor ? new AudioContextConstructor() : null;
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [prologue, setPrologue] = useState(null);
  const [lit, setLit] = useState([]);
  const [memory, setMemory] = useState(null);
  const [near, setNear] = useState(null);
  const [muted, setMuted] = useState(false);
  const [ending, setEnding] = useState(false);
  const ambientRef = useRef(null);
  const [playerName, setPlayerName] = useState("");

  const playChime = useCallback(() => {
    if (muted) return;
    const audio = createAudioContext();
    if (!audio) return;
    audio.resume();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(360, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(720, audio.currentTime + 0.5);
    gain.gain.setValueAtTime(0.045, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.8);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.8);
    window.setTimeout(() => audio.close(), 1000);
  }, [muted]);

  const stopAmbient = useCallback(() => {
    if (!ambientRef.current) return;
    const ambient = ambientRef.current;
    ambientRef.current = null;
    ambient.oscillator.stop();
    ambient.wind.stop();
    window.clearInterval(ambient.musicTimer);
    ambient.musicOscillators.forEach((music) => music.stop());
    ambient.audio.close();
  }, []);

  const playFinale = useCallback(() => {
    if (muted) return;
    const audio = createAudioContext();
    if (!audio) return;
    audio.resume();
    [261.63, 329.63, 392].forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      const start = audio.currentTime + index * 0.24;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 1.7);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 1.8);
    });
    window.setTimeout(() => audio.close(), 2400);
  }, [muted]);

  const startAmbient = useCallback(() => {
    if (muted || ambientRef.current) return;
    const audio = createAudioContext();
    if (!audio) return;
    audio.resume();
    const oscillator = audio.createOscillator();
    const wind = audio.createOscillator();
    const musicGain = audio.createGain();
    const gain = audio.createGain();
    const windGain = audio.createGain();
    const musicNotes = [146.83, 174.61, 220.0];
    const musicOscillators = musicNotes.map((frequency, index) => {
      const music = audio.createOscillator();
      music.type = index === 1 ? "triangle" : "sine";
      music.frequency.value = frequency;
      music.detune.value = index * 4;
      music.connect(musicGain);
      music.start();
      return music;
    });
    oscillator.type = "sine";
    oscillator.frequency.value = 72;
    wind.type = "triangle";
    wind.frequency.value = 118;
    gain.gain.value = 0.012;
    windGain.gain.value = 0.004;
    musicGain.gain.value = 0.008;
    oscillator.connect(gain).connect(audio.destination);
    wind.connect(windGain).connect(audio.destination);
    musicGain.connect(audio.destination);
    oscillator.start();
    wind.start();
    let chordIndex = 0;
    const musicTimer = window.setInterval(() => {
      chordIndex = (chordIndex + 1) % 4;
      const chord = [
        [146.83, 174.61, 220.0],
        [130.81, 164.81, 196.0],
        [110.0, 146.83, 196.0],
        [123.47, 155.56, 207.65],
      ][chordIndex];
      musicOscillators.forEach((music, index) => {
        music.frequency.exponentialRampToValueAtTime(chord[index], audio.currentTime + 2.5);
      });
    }, 8000);
    ambientRef.current = { audio, gain, windGain, musicGain, oscillator, wind, musicOscillators, musicTimer };
  }, [muted]);

  const toggleSound = useCallback(() => {
    setMuted((value) => {
      const next = !value;
      if (!next) window.setTimeout(() => startAmbient(), 0);
      return next;
    });
  }, [startAmbient]);

  const exitGame = useCallback(() => {
    stopAmbient();
    setStarted(false);
    setLit([]);
    setMemory(null);
    setPlayerName("");
    setPrologue(null);
  }, [stopAmbient]);

  useEffect(() => () => {
    stopAmbient();
  }, [stopAmbient]);

  useEffect(() => {
    if (ambientRef.current) {
      ambientRef.current.gain.gain.value = muted ? 0 : 0.012;
      ambientRef.current.windGain.gain.value = muted ? 0 : 0.004;
      ambientRef.current.musicGain.gain.value = muted ? 0 : 0.008;
    }
  }, [muted]);

  const lightLantern = useCallback((lantern) => {
    if (lit.includes(lantern.id)) return;
    const next = [...lit, lantern.id];
    setLit(next);
    setMemory(lantern);
    setNear(null);
    playChime();
    if (next.length === 10) {
      playFinale();
      window.setTimeout(() => setEnding(true), 6500);
    }
  }, [lit, playChime, playFinale]);

  if (!started) return <BootScreen onStart={(name) => { setPlayerName(name); setPrologue(name); setStarted(true); startAmbient(); }} />;
  if (prologue) return <Prologue name={prologue} muted={muted} onContinue={() => setPrologue(null)} />;
  if (ending) return <Ending playerName={playerName} muted={muted} onRestart={() => window.location.reload()} />;
  return <main className={`game ${lit.length === 10 ? "sunrise" : ""}`}>
    <div className="sky-atmosphere" aria-hidden="true"><span className="sky-moon" /><span className="sky-cloud cloud-one" /><span className="sky-cloud cloud-two" /><span className="sky-star star-one" /><span className="sky-star star-two" /><span className="sky-star star-three" /></div>
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 1.7, 10], fov: 64, near: 0.1, far: 100 }}>
      <ArchiveScene lit={lit} onNear={setNear} onLight={lightLantern} />
    </Canvas>
    <HUD count={lit.length} playerName={playerName} muted={muted} onMute={toggleSound} onExit={exitGame} near={near} />
    {memory && <MemoryOverlay lantern={memory} onClose={() => setMemory(null)} />}
    <div className="crosshair" aria-hidden="true">+</div>
    <div className="controls"><b>W A S D</b> MOVE <span>·</span> <b>MOUSE</b> LOOK <span>·</span> <b>E</b> LIGHT</div>
    {lit.length === 10 && <div className="sunrise-copy">THE VILLAGE WAS NEVER EMPTY.<br /><em>YOU WERE SIMPLY LOOKING FOR PEOPLE.</em></div>}
    <MobileControls />
    <Loader />
  </main>;
}
