import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, Group, MathUtils, TubeGeometry, Vector3 } from 'three';
import { sceneState } from './sceneState';

function createSauceTube(points: Vector3[], segments: number, radius: number) {
  const curve = new CatmullRomCurve3(points);
  return new TubeGeometry(curve, segments, radius, 20, false);
}

const sauceMaterial = {
  color: '#6d2412',
  roughness: 0.16,
  metalness: 0.04,
  clearcoat: 1,
  clearcoatRoughness: 0.1,
  sheen: 0.7,
  sheenColor: '#d45a28',
};

export function SauceFlow({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null);
  const ribbon = useMemo(
    () =>
      createSauceTube(
        [
          new Vector3(-2.35, -0.45, 0.15),
          new Vector3(-1.55, 0.2, 0.85),
          new Vector3(-0.45, 0.95, 0.55),
          new Vector3(0.55, 0.82, -0.15),
          new Vector3(1.55, 0.12, -0.85),
          new Vector3(1.05, -0.55, -0.25),
          new Vector3(-0.05, -0.85, 0.55),
        ],
        mobile ? 56 : 110,
        mobile ? 0.12 : 0.17,
      ),
    [mobile],
  );

  const pour = useMemo(
    () =>
      createSauceTube(
        [
          new Vector3(-0.55, 1.55, 0.05),
          new Vector3(-0.42, 0.95, 0.28),
          new Vector3(-0.18, 0.22, 0.48),
          new Vector3(0.08, -0.48, 0.32),
          new Vector3(-0.12, -0.98, 0.08),
        ],
        mobile ? 36 : 72,
        mobile ? 0.08 : 0.11,
      ),
    [mobile],
  );

  const drops = useMemo(
    () =>
      Array.from({ length: mobile ? 7 : 14 }).map((_, index) => ({
        position: [
          Math.sin(index * 1.7) * 1.7,
          Math.cos(index * 0.9) * 0.75,
          Math.sin(index * 0.6) * 1.1,
        ] as [number, number, number],
        scale: 0.045 + (index % 4) * 0.016,
      })),
    [mobile],
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    const p = sceneState.progress;
    const appear = MathUtils.smoothstep(p, 0.3, 0.44);
    const fade = 1 - MathUtils.smoothstep(p, 0.7, 0.86);
    const visibility = appear * fade;
    group.current.visible = visibility > 0.02;
    group.current.scale.setScalar(0.62 + visibility * 0.38);
    group.current.rotation.y = sceneState.reducedMotion
      ? 0.15
      : clock.elapsedTime * 0.08 + p * 1.1;
    group.current.position.y = MathUtils.lerp(-0.25, 0.04, appear);
  });

  return (
    <group ref={group}>
      <mesh geometry={ribbon} castShadow scale={[1, 0.72, 1]}>
        <meshPhysicalMaterial {...sauceMaterial} />
      </mesh>
      <mesh geometry={pour} castShadow>
        <meshPhysicalMaterial {...sauceMaterial} color="#7a2a14" />
      </mesh>
      <mesh position={[0.52, -1.08, 0.18]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.1, 0.7, 0.18]}>
        <sphereGeometry args={[0.42, 18, 12]} />
        <meshPhysicalMaterial {...sauceMaterial} />
      </mesh>
      {drops.map((drop, index) => (
        <mesh
          key={index}
          position={drop.position}
          scale={[drop.scale, drop.scale * 1.35, drop.scale]}
          castShadow
        >
          <sphereGeometry args={[1, 12, 12]} />
          <meshPhysicalMaterial
            color="#7a2814"
            roughness={0.14}
            clearcoat={1}
            transmission={0.06}
          />
        </mesh>
      ))}
    </group>
  );
}
