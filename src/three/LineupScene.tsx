import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Float } from '@react-three/drei';
import { Group, MathUtils } from 'three';
import { SauceBottle } from './SauceBottle';
import { Ingredients } from './Ingredients';
import { sceneState } from './sceneState';

function CameraRig({ mobile }: { mobile: boolean }) {
  const { camera } = useThree();

  useFrame(() => {
    const p = sceneState.progress;
    const targetZ = mobile ? 8.6 - p * 0.8 : 8.2 - p * 0.9;
    const targetY = 1.15 + Math.sin(p * Math.PI) * 0.18;
    const targetX = Math.sin(p * Math.PI * 1.2) * (mobile ? 0.12 : 0.28);
    camera.position.x = MathUtils.lerp(camera.position.x, targetX, 0.08);
    camera.position.y = MathUtils.lerp(camera.position.y, targetY, 0.08);
    camera.position.z = MathUtils.lerp(camera.position.z, targetZ, 0.08);
    camera.lookAt(0, 1.02, 0);
  });

  return null;
}

function BottleLineup({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const center = useRef<Group>(null);

  useFrame(({ clock }) => {
    const p = sceneState.progress;
    const spread = MathUtils.smoothstep(p, 0.12, 0.62);
    const settle = MathUtils.smoothstep(p, 0.62, 1);
    const drift = sceneState.reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.7) * 0.04;

    if (center.current) {
      center.current.position.set(0, drift, 0.15);
      center.current.rotation.y = 0.08 + p * 1.35;
      center.current.scale.setScalar(mobile ? 0.82 : 0.94);
    }
    if (left.current) {
      left.current.position.set(
        MathUtils.lerp(0, mobile ? -1.05 : -1.55, spread),
        -0.08 + drift * 0.6,
        MathUtils.lerp(0, -0.55, spread),
      );
      left.current.rotation.y = 0.12 + p * 0.45;
      left.current.scale.setScalar((mobile ? 0.72 : 0.86) * (0.2 + spread * 0.8));
      left.current.visible = spread > 0.02;
    }
    if (right.current) {
      right.current.position.set(
        MathUtils.lerp(0, mobile ? 1.05 : 1.55, spread),
        -0.12 - drift * 0.4,
        MathUtils.lerp(0, -0.7, spread),
      );
      right.current.rotation.y = -0.12 - p * 0.4;
      right.current.scale.setScalar((mobile ? 0.7 : 0.82) * (0.2 + spread * 0.8));
      right.current.visible = spread > 0.02;
    }
    if (group.current) {
      group.current.rotation.y = MathUtils.lerp(group.current.rotation.y, settle * 0.18, 0.06);
      group.current.position.y = MathUtils.lerp(group.current.position.y, -0.08 + p * 0.06, 0.08);
    }
  });

  return (
    <group ref={group}>
      <Float speed={sceneState.reducedMotion ? 0 : 1.1} floatIntensity={0.18} rotationIntensity={0.08}>
        <group ref={center}>
          <SauceBottle mobile={mobile} />
        </group>
      </Float>
      <group ref={left}>
        <SauceBottle mobile={mobile} />
      </group>
      <group ref={right}>
        <SauceBottle mobile={mobile} />
      </group>
    </group>
  );
}

export function LineupScene({ mobile }: { mobile: boolean }) {
  return (
    <Canvas
      shadows={!mobile}
      dpr={mobile ? [1, 1.2] : [1, 1.55]}
      camera={{ position: [0.1, 1.18, 8.2], fov: 30 }}
      gl={{ antialias: !mobile, alpha: true }}
    >
      <Suspense fallback={null}>
        <color attach="background" args={['#f4ece3']} />
        <ambientLight intensity={0.78} />
        <spotLight
          position={[3.4, 6.2, 4.4]}
          intensity={38}
          angle={0.48}
          penumbra={0.7}
          color="#fff4e8"
          castShadow
        />
        <spotLight position={[-4.2, 2.6, 2.4]} intensity={16} color="#f0c2ae" />
        <directionalLight position={[0.2, 2.4, 4.2]} intensity={0.85} color="#fff8f1" />
        <CameraRig mobile={mobile} />
        <BottleLineup mobile={mobile} />
        <Ingredients mobile={mobile} />
        <ContactShadows position={[0, -0.02, 0]} opacity={0.28} scale={10} blur={2.6} far={3.8} />
        <Environment preset="studio" environmentIntensity={0.85} />
      </Suspense>
    </Canvas>
  );
}
