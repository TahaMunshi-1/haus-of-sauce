import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, MathUtils } from 'three';
import { experienceState } from './experienceState';

type IngredientKind =
  | 'tomato'
  | 'garlic'
  | 'onion'
  | 'ginger'
  | 'pepper'
  | 'mustard';

type IngredientSpec = {
  kind: IngredientKind;
  position: [number, number, number];
  scale: number;
  spin: number;
};

const specs: IngredientSpec[] = [
  { kind: 'tomato', position: [-2.35, 1.55, 0.2], scale: 0.26, spin: 0.35 },
  { kind: 'tomato', position: [2.45, 0.72, -0.45], scale: 0.2, spin: -0.28 },
  { kind: 'garlic', position: [-2.05, 0.15, 1.15], scale: 0.22, spin: 0.42 },
  { kind: 'garlic', position: [2.15, 1.85, 0.45], scale: 0.16, spin: -0.38 },
  { kind: 'onion', position: [2.25, -0.05, 0.75], scale: 0.24, spin: 0.22 },
  { kind: 'onion', position: [-2.55, 0.48, -0.65], scale: 0.18, spin: -0.18 },
  { kind: 'ginger', position: [-1.65, 2.05, -0.95], scale: 0.18, spin: 0.3 },
  { kind: 'pepper', position: [-1.05, 2.25, 0.75], scale: 0.12, spin: 0.9 },
  { kind: 'pepper', position: [1.15, -0.18, 1.45], scale: 0.11, spin: -0.8 },
  { kind: 'mustard', position: [-0.55, 2.28, -0.35], scale: 0.09, spin: 1.1 },
  { kind: 'mustard', position: [0.95, 0.35, 1.65], scale: 0.08, spin: -1.2 },
];

function Tomato() {
  return (
    <group>
      <mesh castShadow scale={[1, 0.84, 1]}>
        <sphereGeometry args={[1, 28, 20]} />
        <meshPhysicalMaterial color="#c2271c" roughness={0.28} clearcoat={0.55} sheen={0.25} />
      </mesh>
      <mesh position={[0, 0.78, 0]} rotation={[0.2, 0, 0.15]} castShadow>
        <coneGeometry args={[0.22, 0.16, 6]} />
        <meshStandardMaterial color="#3d6a2c" roughness={0.62} />
      </mesh>
      <mesh position={[0.02, 0.92, 0]} rotation={[0.4, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.045, 0.22, 8]} />
        <meshStandardMaterial color="#2f5422" roughness={0.7} />
      </mesh>
    </group>
  );
}

function GarlicClove({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  return (
    <mesh position={position} rotation={rotation} scale={[0.42, 0.72, 0.38]} castShadow>
      <sphereGeometry args={[1, 16, 14]} />
      <meshStandardMaterial color="#f0e6d2" roughness={0.68} />
    </mesh>
  );
}

function Garlic() {
  return (
    <group>
      <GarlicClove position={[-0.28, 0, 0.08]} rotation={[0.2, 0.4, -0.35]} />
      <GarlicClove position={[0.26, -0.04, 0.12]} rotation={[-0.15, -0.5, 0.4]} />
      <GarlicClove position={[0.02, 0.08, -0.22]} rotation={[0.35, 0.1, 0.1]} />
    </group>
  );
}

function Onion() {
  return (
    <group>
      <mesh castShadow scale={[1, 0.88, 1]}>
        <sphereGeometry args={[1, 26, 18]} />
        <meshPhysicalMaterial color="#d7b07a" roughness={0.42} clearcoat={0.18} />
      </mesh>
      <mesh position={[0, 0.86, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 0.2, 8]} />
        <meshStandardMaterial color="#8a6a3c" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Ginger() {
  return (
    <group>
      <mesh rotation={[0.3, 0.4, 0.8]} scale={[0.42, 0.28, 0.32]} castShadow>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#c9a36a" roughness={0.74} />
      </mesh>
      <mesh position={[0.38, 0.12, 0.08]} rotation={[0.2, -0.5, 0.3]} scale={[0.34, 0.22, 0.24]} castShadow>
        <sphereGeometry args={[1, 14, 12]} />
        <meshStandardMaterial color="#d0ad74" roughness={0.72} />
      </mesh>
      <mesh position={[-0.32, -0.08, 0.1]} rotation={[-0.3, 0.6, -0.2]} scale={[0.3, 0.2, 0.22]} castShadow>
        <sphereGeometry args={[1, 14, 12]} />
        <meshStandardMaterial color="#bf965c" roughness={0.76} />
      </mesh>
    </group>
  );
}

function Peppercorns() {
  const seeds = [
    [0, 0, 0],
    [0.28, 0.12, 0.08],
    [-0.22, 0.16, -0.1],
    [0.1, -0.24, 0.16],
    [-0.16, -0.18, 0.2],
    [0.22, -0.08, -0.22],
  ] as const;
  return (
    <group>
      {seeds.map((seed, index) => (
        <mesh key={index} position={[...seed]} castShadow>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#1c1410" roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function MustardSeeds() {
  return (
    <group>
      {Array.from({ length: 9 }).map((_, index) => {
        const angle = (index / 9) * Math.PI * 2;
        const radius = 0.22 + (index % 3) * 0.06;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * radius, (index % 2) * 0.08, Math.sin(angle) * radius]}
            castShadow
          >
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial color="#d4b03a" roughness={0.48} />
          </mesh>
        );
      })}
    </group>
  );
}

function IngredientMesh({ kind }: { kind: IngredientKind }) {
  if (kind === 'tomato') return <Tomato />;
  if (kind === 'garlic') return <Garlic />;
  if (kind === 'onion') return <Onion />;
  if (kind === 'ginger') return <Ginger />;
  if (kind === 'mustard') return <MustardSeeds />;
  return <Peppercorns />;
}

export function Ingredients({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null);
  const items = useMemo(
    () => (mobile ? specs.filter((_, index) => index % 2 === 0) : specs),
    [mobile],
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    const inside = experienceState.inside;
    const heroVisible = experienceState.mode === 'hero' ? 1 : 1 - MathUtils.smoothstep(inside, 0, 0.18);
    const storm = MathUtils.smoothstep(inside, 0.18, 0.42) * (1 - MathUtils.smoothstep(inside, 0.82, 1));
    const visibility =
      experienceState.mode === 'after' ? 0 : Math.max(heroVisible, storm * 0.85);
    group.current.visible = visibility > 0.03;

    group.current.children.forEach((child, index) => {
      const spec = items[index];
      if (!spec) return;
      const drift = experienceState.reducedMotion
        ? 0
        : Math.sin(clock.elapsedTime * 0.7 + index) * 0.08;
      const spread = 1 + storm * 0.35;
      child.position.set(
        spec.position[0] * spread,
        spec.position[1] + drift + storm * 0.2,
        spec.position[2] * spread,
      );
      child.scale.setScalar(spec.scale * 1.35 * visibility);
      child.rotation.x += spec.spin * 0.004;
      child.rotation.y += spec.spin * 0.006;
    });
  });

  return (
    <group ref={group}>
      {items.map((item, index) => (
        <group key={`${item.kind}-${index}`} position={item.position}>
          <IngredientMesh kind={item.kind} />
        </group>
      ))}
    </group>
  );
}
