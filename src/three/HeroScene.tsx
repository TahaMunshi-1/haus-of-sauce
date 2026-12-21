import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Float } from '@react-three/drei';
import { Group, MathUtils } from 'three';
import { SauceBottle } from './SauceBottle';
import { heroState } from './heroState';

function CameraRig({ mobile }: { mobile: boolean }) {
  const { camera } = useThree();

  useFrame(() => {
    const p = heroState.progress;
    camera.position.x = MathUtils.lerp(camera.position.x, mobile ? 0.04 : 0.12, 0.08);
    camera.position.y = MathUtils.lerp(camera.position.y, 1.22 + p * 0.12, 0.08);
    camera.position.z = MathUtils.lerp(camera.position.z, (mobile ? 6.8 : 6.4) - p * 0.85, 0.08);
    camera.lookAt(0, 1.08, 0);
  });

  return null;
}

function HeroBottle({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const p = heroState.progress;
    const drift = heroState.reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.8) * 0.035;
    group.current.rotation.y = 0.18 + p * 2.15;
    group.current.rotation.z = Math.sin(p * Math.PI) * 0.06;
    group.current.position.y = -0.18 + drift + p * 0.06;
    group.current.scale.setScalar(mobile ? 0.86 : 0.98);
  });

  return (
    <Float
      speed={heroState.reducedMotion ? 0 : 1.15}
      floatIntensity={0.22}
      rotationIntensity={0.08}
    >
      <group ref={group}>
        <SauceBottle mobile={mobile} />
      </group>
    </Float>
  );
}

export function HeroScene({ mobile }: { mobile: boolean }) {
  return (
    <Canvas
      shadows={!mobile}
      dpr={mobile ? [1, 1.2] : [1, 1.55]}
      camera={{ position: [0.12, 1.22, 6.4], fov: 28 }}
      gl={{ antialias: !mobile, alpha: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.82} />
        <spotLight
          position={[3.2, 5.8, 4.2]}
          intensity={34}
          angle={0.46}
          penumbra={0.7}
          color="#fff6ee"
          castShadow
        />
        <spotLight position={[-3.6, 2.4, 2.2]} intensity={14} color="#f3c7b4" />
        <directionalLight position={[0.3, 2.2, 4]} intensity={0.8} color="#fffaf4" />
        <CameraRig mobile={mobile} />
        <HeroBottle mobile={mobile} />
        <ContactShadows position={[0, -0.02, 0]} opacity={0.22} scale={8} blur={2.4} far={3.4} />
        <Environment preset="studio" environmentIntensity={0.9} />
      </Suspense>
    </Canvas>
  );
}
