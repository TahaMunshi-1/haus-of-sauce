import { Suspense, useLayoutEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { BOTTLE_DIMS } from './bottleGeometry';
import { SauceBottle } from './SauceBottle';

const MID_Y = BOTTLE_DIMS.height * 0.5;

function FrameBottle() {
  const { camera } = useThree();

  useLayoutEffect(() => {
    camera.lookAt(0, MID_Y, 0);
  }, [camera]);

  return null;
}

export function ProductViewer({
  mobile,
  flavorId = 'chili',
}: {
  mobile: boolean;
  flavorId?: string;
}) {
  return (
    <Canvas
      shadows={!mobile}
      dpr={mobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0.6, MID_Y + 0.35, 8.2], fov: 28 }}
      gl={{ antialias: !mobile, alpha: true }}
    >
      <Suspense fallback={null}>
        <color attach="background" args={['#f3ece4']} />
        <ambientLight intensity={0.62} />
        <spotLight
          position={[4.2, 7.6, 5.5]}
          intensity={55}
          angle={0.42}
          penumbra={0.65}
          color="#fff6ec"
          castShadow
        />
        <spotLight position={[-4.8, 3.8, 2.8]} intensity={24} color="#f5dfd0" />
        <directionalLight position={[0.4, 3.0, -5.0]} intensity={1.1} color="#fff9f2" />
        <FrameBottle />
        <SauceBottle mobile={mobile} flavorId={flavorId} />
        <ContactShadows position={[0, 0.001, 0]} opacity={0.32} scale={6} blur={2.2} far={4.2} />
        <Environment preset="studio" environmentIntensity={1.0} />
        <OrbitControls
          enablePan={false}
          target={[0, MID_Y, 0]}
          minDistance={4.2}
          maxDistance={11}
          minPolarAngle={Math.PI / 8}
          maxPolarAngle={Math.PI / 1.92}
        />
      </Suspense>
    </Canvas>
  );
}
