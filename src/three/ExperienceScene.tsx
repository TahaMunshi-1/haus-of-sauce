import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import { Color, Group, MathUtils } from 'three';
import { SauceBottle } from './SauceBottle';
import { Ingredients } from './Ingredients';
import { experienceState, packLooks } from './experienceState';

const clusterLayouts: Record<number, [number, number, number][]> = {
  1: [[0, 0, 0]],
  4: [
    [-0.96, 0, 0.06],
    [-0.32, 0, 0.16],
    [0.32, 0, 0.16],
    [0.96, 0, 0.06],
  ],
  6: [
    [-1.05, 0, 0.28],
    [-0.35, 0, 0.38],
    [0.35, 0, 0.38],
    [1.05, 0, 0.28],
    [-0.52, 0, -0.32],
    [0.52, 0, -0.32],
  ],
};

function PackCluster({
  bottles,
  mobile,
}: {
  bottles: number;
  mobile: boolean;
}) {
  const layout = clusterLayouts[bottles] ?? clusterLayouts[1];
  const scale = bottles === 1 ? 1 : bottles === 4 ? (mobile ? 0.36 : 0.46) : mobile ? 0.3 : 0.38;

  return (
    <group>
      {layout.map((position, index) => (
        <group key={index} position={position} scale={scale}>
          <SauceBottle mobile={mobile} />
        </group>
      ))}
    </group>
  );
}

function CameraRig({ mobile }: { mobile: boolean }) {
  const { camera, scene } = useThree();
  const color = useMemo(() => new Color(packLooks[0].bg), []);

  useFrame(() => {
    const look = packLooks[experienceState.packIndex] ?? packLooks[0];
    color.lerp(new Color(look.bg), 0.08);
    scene.background = color;

    const inside = experienceState.inside;
    const heroZ = mobile ? 8.8 : 11.2;
    const insideZ = mobile ? 7.4 : 6.6;
    const z = MathUtils.lerp(heroZ, insideZ, MathUtils.smoothstep(inside, 0, 0.35));
    const y = MathUtils.lerp(1.35, 1.42, inside);
    camera.position.x = MathUtils.lerp(camera.position.x, Math.sin(inside * Math.PI) * 0.18, 0.08);
    camera.position.y = MathUtils.lerp(camera.position.y, y, 0.08);
    camera.position.z = MathUtils.lerp(camera.position.z, z, 0.08);
    camera.lookAt(0, 1.18, 0);
  });

  return null;
}

function Stage({ mobile }: { mobile: boolean }) {
  const packs = useRef<Group[]>([]);
  const hero = useRef<Group>(null);

  useFrame(({ clock }) => {
    const active = experienceState.packIndex;
    const inside = experienceState.inside;
    const t = clock.elapsedTime;
    const collapse = MathUtils.smoothstep(inside, 0, 0.12);

    packs.current.forEach((group, index) => {
      if (!group) return;
      const offset = index - active;
      const wrapped =
        offset > 1.5 ? offset - 3 : offset < -1.5 ? offset + 3 : offset;
      const isActive = index === active;
      const storyBottle = index === 0;
      const heroX = wrapped * (mobile ? 1.05 : 2.15);
      const heroZ = isActive ? 0.2 : -0.7 - Math.abs(wrapped) * 0.2;
      const heroY = isActive ? (mobile ? 0.55 : 0.22) : 0.08;
      const heroScale = isActive ? (mobile ? 0.78 : 0.86) : mobile ? 0.36 : 0.54;
      const heroRot = wrapped * 0.28 + (isActive ? 0.12 : 0);

      const insideX = mobile ? 0 : 0.35;
      const insideY = 0.18;
      const insideZ = 0.2;
      const flip = MathUtils.smoothstep(inside, 0.42, 0.62);
      const tilt = 0.18 + Math.sin(inside * Math.PI) * 0.28;
      const insideRot = 0.18 + flip * Math.PI + inside * 0.2;
      const insideScale = mobile ? 0.82 : 0.92;

      const x = MathUtils.lerp(heroX, insideX, collapse);
      const y = MathUtils.lerp(heroY, insideY, collapse);
      const z = MathUtils.lerp(heroZ, insideZ, collapse);
      const scale = MathUtils.lerp(
        heroScale,
        storyBottle ? insideScale : 0.001,
        collapse,
      );
      const rotY = MathUtils.lerp(heroRot, insideRot, collapse);
      const rotZ = MathUtils.lerp(wrapped * -0.08, tilt * (flip > 0.5 ? -1 : 1), collapse);
      const drift = experienceState.reducedMotion ? 0 : Math.sin(t * 0.8 + index) * 0.035;
      const hidden = experienceState.mode === 'after';

      group.position.set(x, y + drift, z);
      group.rotation.set(0.04, rotY, rotZ);
      group.scale.setScalar(hidden ? 0.001 : scale);
      group.visible = !hidden && scale > 0.04;
    });

    if (hero.current) {
      hero.current.position.y = experienceState.reducedMotion ? 0 : Math.sin(t * 0.6) * 0.03;
    }
  });

  const counts = [1, 4, 6];

  return (
    <group ref={hero}>
      {counts.map((bottles, index) => (
        <group
          key={bottles + index}
          ref={(node) => {
            if (node) packs.current[index] = node;
          }}
        >
          <Float
            speed={experienceState.reducedMotion ? 0 : 1.05}
            floatIntensity={0.12}
            rotationIntensity={0.04}
          >
            <PackCluster bottles={bottles} mobile={mobile} />
          </Float>
        </group>
      ))}
    </group>
  );
}

export function ExperienceScene({ mobile }: { mobile: boolean }) {
  return (
    <Canvas
      shadows={!mobile}
      dpr={mobile ? [1, 1.2] : [1, 1.55]}
      camera={{ position: [0, 1.35, mobile ? 8.8 : 11.2], fov: 30 }}
      gl={{ antialias: !mobile, alpha: false }}
    >
      <Suspense fallback={null}>
        <color attach="background" args={[packLooks[0].bg]} />
        <ambientLight intensity={0.84} />
        <spotLight
          position={[3.6, 6.4, 4.6]}
          intensity={36}
          angle={0.5}
          penumbra={0.72}
          color="#fff7ef"
          castShadow
        />
        <spotLight position={[-4.2, 2.8, 2.2]} intensity={14} color="#f4cbb8" />
        <directionalLight position={[0.2, 2.4, 4.4]} intensity={0.82} color="#fffaf4" />
        <CameraRig mobile={mobile} />
        <Stage mobile={mobile} />
        <Ingredients mobile={mobile} />
        <Environment preset="studio" environmentIntensity={0.88} />
      </Suspense>
    </Canvas>
  );
}
