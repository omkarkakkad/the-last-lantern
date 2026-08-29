import React, { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, Text } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { lanterns } from "../data";

function Player({ lit, onNear, onLight }) {
  const { camera, gl } = useThree();
  const keys = useRef({});
  const player = useRef(new THREE.Vector3(0, 1.7, 10));
  const yaw = useRef(0);
  const pitch = useRef(-0.07);
  const touch = useRef(null);
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    const down = (event) => { keys.current[event.key.toLowerCase()] = true; if (event.key.toLowerCase() === "e" && window.__nearLantern) onLight(window.__nearLantern); };
    const up = (event) => { keys.current[event.key.toLowerCase()] = false; };
    const move = (event) => { if (locked) { yaw.current -= event.movementX * 0.002; pitch.current = THREE.MathUtils.clamp(pitch.current - event.movementY * 0.0015, -0.7, 0.6); } };
    const lock = () => setLocked(document.pointerLockElement === gl.domElement);
    const touchStart = (event) => { const point = event.touches[0]; touch.current = { x: point.clientX, y: point.clientY }; if (point.clientX < window.innerWidth * 0.48) keys.current.w = true; };
    const touchMove = (event) => {
      if (!touch.current) return;
      const point = event.touches[0];
      const dx = point.clientX - touch.current.x;
      const dy = point.clientY - touch.current.y;
      yaw.current -= dx * 0.004;
      pitch.current = THREE.MathUtils.clamp(pitch.current - dy * 0.002, -0.7, 0.6);
      touch.current = { x: point.clientX, y: point.clientY };
    };
    const touchEnd = () => { touch.current = null; keys.current.w = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("mousemove", move); document.addEventListener("pointerlockchange", lock);
    gl.domElement.addEventListener("touchstart", touchStart, { passive: true }); gl.domElement.addEventListener("touchmove", touchMove, { passive: true }); gl.domElement.addEventListener("touchend", touchEnd);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("mousemove", move); document.removeEventListener("pointerlockchange", lock); gl.domElement.removeEventListener("touchstart", touchStart); gl.domElement.removeEventListener("touchmove", touchMove); gl.domElement.removeEventListener("touchend", touchEnd); };
  }, [gl, locked, onLight]);
  useEffect(() => { const click = () => gl.domElement.requestPointerLock?.(); gl.domElement.addEventListener("click", click); return () => gl.domElement.removeEventListener("click", click); }, [gl]);
  useFrame((_, delta) => {
    const direction = new THREE.Vector3(Number(keys.current.d) - Number(keys.current.a), 0, Number(keys.current.s) - Number(keys.current.w));
    if (direction.lengthSq()) { direction.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw.current); player.current.addScaledVector(direction, delta * 5.2); }
    player.current.x = THREE.MathUtils.clamp(player.current.x, -16, 16); player.current.z = THREE.MathUtils.clamp(player.current.z, -39, 14);
    camera.position.copy(player.current); camera.rotation.set(pitch.current, yaw.current, 0, "YXZ");
    let closest = null; let distance = 3;
    lanterns.forEach((item) => { const current = player.current.distanceTo(new THREE.Vector3(...item.position)); if (!lit.includes(item.id) && current < distance) { closest = item; distance = current; } });
    window.__nearLantern = closest; onNear(closest);
  });
  return null;
}

function Lantern({ item, active, onLight }) {
  const ref = useRef(); const [hovered, setHovered] = useState(false);
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.8; });
  return <group position={item.position} ref={ref} onClick={() => onLight(item)} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
    <mesh castShadow><cylinderGeometry args={[0.18, 0.28, 0.58, 8]} /><meshStandardMaterial color={active ? "#e8ac58" : "#4d4032"} emissive={active ? "#ff9b36" : "#23170d"} emissiveIntensity={active ? 3.5 : 0.4} /></mesh>
    <mesh position={[0, 0.38, 0]}><sphereGeometry args={[0.13, 12, 8]} /><meshBasicMaterial color={active ? "#ffe4a1" : "#3d3328"} /></mesh>
    {active && <pointLight color="#ffb45d" intensity={2.8} distance={5} decay={2} />}
    {hovered && <Text position={[0, 0.9, 0]} fontSize={0.13} color="#ffe8bd">{item.place}</Text>}
  </group>;
}

function House({ position, color = "#303b42", warm }) {
  return <group position={position}><mesh position={[0, 1.5, 0]} castShadow><boxGeometry args={[3.4, 3, 3]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh><mesh position={[0, 3.5, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[2.6, 1.8, 4]} /><meshStandardMaterial color="#1d282c" roughness={1} /></mesh>{[-.8,.8].map((x) => <mesh key={x} position={[x, 1.8, -1.53]}><planeGeometry args={[.42,.65]} /><meshBasicMaterial color={warm ? "#e7b968" : "#121d22"} /></mesh>)}</group>;
}

function Tree({ position, green }) {
  const ref = useRef(); useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + position[0]) * 0.025; });
  return <group ref={ref} position={position}><mesh position={[0, 1.5, 0]}><cylinderGeometry args={[.18, .28, 3, 7]} /><meshStandardMaterial color="#3b3029" /></mesh><mesh position={[0, 3.4, 0]}><icosahedronGeometry args={[1.55, 1]} /><meshStandardMaterial color={green ? "#506f56" : "#202e31"} roughness={1} /></mesh></group>;
}

function World({ lit }) {
  const alive = lit.length >= 3; const warm = lit.length >= 7; const dawn = lit.length === 10;
  return <><color attach="background" args={[dawn ? "#b8aa88" : "#071015"]} /><fog attach="fog" args={[dawn ? "#c2b58f" : "#071015", dawn ? 30 : 10, dawn ? 80 : 55]} />
    <ambientLight intensity={dawn ? 1.3 : 0.18 + lit.length * 0.035} color={dawn ? "#ffe2a5" : "#9bb9af"} /><directionalLight position={[-8, 14, 8]} intensity={dawn ? 2.2 : 0.45} color={dawn ? "#ffd58f" : "#9db3c7"} castShadow />
    <mesh rotation={[-Math.PI / 2,0,0]} position={[0,0,-13]} receiveShadow><planeGeometry args={[36, 58]} /><meshStandardMaterial color={dawn ? "#6c805f" : "#121c20"} roughness={1} /></mesh>
    {[[-10,4,-2],[-9,4,-13],[9,4,-2],[10,4,-14],[-11,4,-29],[10,4,-32]].map((p,i)=><House key={i} position={p} warm={warm || dawn} color={i%2 ? "#30383c" : "#394147"} />)}
    {[[-13,0,-4],[13,0,-7],[-13,0,-18],[13,0,-22],[-9,0,-31],[9,0,-36]].map((p,i)=><Tree key={i} position={p} green={warm || dawn} />)}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.01,-13]}><planeGeometry args={[4,58]} /><meshStandardMaterial color={dawn ? "#7b765e" : "#1b272a"} /></mesh>
    <mesh position={[-6,0,-10]}><boxGeometry args={[4,.25,1.4]} /><meshStandardMaterial color="#3d4544" /></mesh><mesh position={[6,0,-9]}><boxGeometry args={[4,.25,1.4]} /><meshStandardMaterial color="#3d4544" /></mesh>
    <mesh position={[0,-.15,-20]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[10,4]} /><meshStandardMaterial color={dawn ? "#627e78" : "#172729"} transparent opacity={.8} /></mesh>
    <mesh position={[0,3,-26]}><boxGeometry args={[1.8,6,1.8]} /><meshStandardMaterial color="#293238" /></mesh><mesh position={[0,6.8,-26]}><boxGeometry args={[2.4,.3,2.4]} /><meshStandardMaterial color="#1b2428" /></mesh>
    {lit.length >= 5 && <Sparkles count={70} scale={[30,7,45]} position={[0,2,-15]} size={.6} speed={.4} color="#d8eaa2" />}
    {lit.length >= 3 && <Sparkles count={40} scale={[22,3,40]} position={[0,.4,-16]} size={.4} speed={.15} color="#f0c67e" />}
  </>;
}

export default function ArchiveScene({ lit, onNear, onLight }) {
  const [near, setNear] = useState(null);
  const handleNear = (item) => { setNear(item); onNear(item); };
  const safeLight = (item) => { onLight(item); };
  return <><World lit={lit} />{lanterns.map((item) => <Lantern key={item.id} item={item} active={lit.includes(item.id)} onLight={safeLight} />)}<Player lit={lit} onNear={handleNear} onLight={safeLight} /></>;
}
