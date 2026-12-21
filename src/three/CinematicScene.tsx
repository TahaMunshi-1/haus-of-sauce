import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Float } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Group, MathUtils, Vector3 } from 'three';
import { SauceBottle } from './SauceBottle';
import { Ingredients } from './Ingredients';
import { SauceFlow } from './SauceFlow';
import { Smoke } from './Smoke';
import { sceneState } from './sceneState';

type Keyframe = {
  t: number;
  cam: [number, number, number];
  look: [number, number, number];
  bottle: [number, number, number];
  rotY: number;
  rotX: number;
  scale: number;
  lineup: number;
};

const frames: Keyframe[] = [
  {
    t: 0,
    cam: [0.18, 1.05, 6.6],
    look: [0.55, 1.05, 0],
    bottle: [1.2, -0.08, 0],
    rotY: 0.08,
    rotX: 0.03,
    scale: 0.92,
    lineup: 0,
  },
  {
    t: 0.12,
    cam: [0.22, 1.12, 6.1],
    look: [0.5, 1.08, 0],
    bottle: [1.05, 0.02, 0],
    rotY: 0.28,
    rotX: 0.02,
    scale: 1.02,
    lineup: 0,
  },
  {
    t: 0.28,
    cam: [0.85, 1.15, 6.8],
    look: [0.42, 1.05, 0],
    bottle: [0.85, 0.0, 0],
    rotY: 0.42,
    rotX: 0.05,
    scale: 0.98,
    lineup: 0,
  },
  {
    t: 0.44,
    cam: [-0.35, 1.08, 7.1],
    look: [0.35, 1.02, 0],
    bottle: [0.72, -0.02, 0],
    rotY: 0.62,
    rotX: -0.03,
    scale: 1,
    lineup: 0,
  },
  {
    t: 0.6,
    cam: [0.2, 1.22, 5.8],
    look: [0.38, 1.12, 0],
    bottle: [0.78, 0.02, 0],
    rotY: 0.16,
    rotX: 0.03,
    scale: 1.08,
    lineup: 0,
  },
  {
    t: 0.76,
    cam: [0.05, 1.1, 7.0],
    look: [0, 1.02, 0],
    bottle: [0, 0.0, 0],
    rotY: 0.14,
    rotX: 0,
    scale: 0.9,
    lineup: 1,
  },
  {
    t: 1,
    cam: [0, 1.05, 7.8],
    look: [0, 0.95, 0],
    bottle: [0, -0.04, 0],
    rotY: 0.18,
    rotX: 0,
    scale: 0.82,
    lineup: 1,
  },
];

function lerpFrame(progress: number) {
  const p = MathUtils.clamp(progress, 0, 1);
  let index = 0;
  while (index < frames.length - 2 && frames[index + 1].t < p) index += 1;
  const a = frames[index];
  const b = frames[index + 1];
  const local = MathUtils.clamp((p - a.t) / (b.t - a.t), 0, 1);
  const t = local * local * (3 - 2 * local);
  const mix = (from: number, to: number) => MathUtils.lerp(from, to, t);
  const mix3 = (
    from: [number, number, number],
    to: [number, number, number],
  ): [number, number, number] => [
    mix(from[0], to[0]),
    mix(from[1], to[1]),
    mix(from[2], to[2]),
  ];
  return {
    cam: mix3(a.cam, b.cam),
    look: mix3(a.look, b.look),
    bottle: mix3(a.bottle, b.bottle),
    rotY: mix(a.rotY, b.rotY),
    rotX: mix(a.rotX, b.rotX),
    scale: mix(a.scale, b.scale),
    lineup: mix(a.lineup, b.lineup),
  };
}

function CameraRig() {
  const { camera } = useThree();
  const look = useMemo(() => new Vector3(), []);

  useFrame(() => {
    const frame = lerpFrame(sceneState.progress);
    const px = sceneState.reducedMotion ? 0 : sceneState.pointerX * 0.16;
    const py = sceneState.reducedMotion ? 0 : sceneState.pointerY * 0.08;
    camera.position.x = MathUtils.lerp(camera.position.x, frame.cam[0] + px, 0.08);
    camera.position.y = MathUtils.lerp(camera.position.y, frame.cam[1] + py, 0.08);
    camera.position.z = MathUtils.lerp(camera.position.z, frame.cam[2], 0.08);
    look.set(frame.look[0], frame.look[1], frame.look[2]);
    camera.lookAt(look);
  });

  return null;
}

function BottleRig({ mobile }: { mobile: boolean }) {
  const hero = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);

  useFrame(({ clock }) => {
    const frame = lerpFrame(sceneState.progress);
    const idle = sceneState.reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.4) * 0.035;
    const xOffset = mobile ? 0 : 1;
    if (hero.current) {
      hero.current.position.set(
        frame.bottle[0] * xOffset,
        frame.bottle[1] + idle + (mobile ? 0.62 : 0),
        frame.bottle[2],
      );
      hero.current.rotation.y = frame.rotY;
      hero.current.rotation.x = frame.rotX;
      hero.current.scale.setScalar(frame.scale * (mobile ? 0.7 : 1));
    }
    const spread = frame.lineup;
    if (left.current) {
      left.current.visible = spread > 0.02;
      left.current.position.set(-1.35 * spread, -0.12, -0.4);
      left.current.rotation.y = 0.42;
      left.current.scale.setScalar(0.74 * spread);
    }
    if (right.current) {
      right.current.visible = spread > 0.02;
      right.current.position.set(1.35 * spread, -0.12, -0.4);
      right.current.rotation.y = -0.42;
      right.current.scale.setScalar(0.74 * spread);
    }
  });

  return (
    <>
      <group ref={hero}>
        <Float
          enabled={!sceneState.reducedMotion}
          speed={1.05}
          rotationIntensity={0.06}
          floatIntensity={0.14}
        >
          <SauceBottle mobile={mobile} />
        </Float>
      </group>
      <group ref={left}>
        <SauceBottle mobile={mobile} />
      </group>
      <group ref={right}>
        <SauceBottle mobile={mobile} />
      </group>
    </>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.32} />
      <spotLight
        position={[4.2, 6.8, 4.4]}
        intensity={62}
        angle={0.4}
        penumbra={0.62}
        color="#ffd8b0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <spotLight
        position={[-5.2, 3.4, 2.4]}
        intensity={26}
        angle={0.48}
        penumbra={0.75}
        color="#d45a32"
      />
      <spotLight position={[0.4, 2.4, -4.2]} intensity={34} color="#ffb080" />
      <spotLight position={[2.6, 1.6, 3.2]} intensity={18} color="#ffe6cc" />
      <directionalLight position={[0.2, 3.2, 5.4]} intensity={0.85} color="#fff3e4" />
    </>
  );
}

function SceneContent({ mobile }: { mobile: boolean }) {
  return (
    <>
      <color attach="background" args={['#0b0706']} />
      <fog attach="fog" args={['#0b0706', 8.5, 18]} />
      <Lights />
      <CameraRig />
      <mesh position={[0.2, 1.2, -4.4]}>
        <planeGeometry args={[14, 9]} />
        <meshBasicMaterial color="#2a100c" />
      </mesh>
      <BottleRig mobile={mobile} />
      <Ingredients mobile={mobile} />
      <SauceFlow mobile={mobile} />
      <Smoke mobile={mobile} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <circleGeometry args={[8, 48]} />
        <meshBasicMaterial color="#0b0706" />
      </mesh>
      <ContactShadows
        position={[0, -0.07, 0]}
        opacity={0.62}
        scale={12}
        blur={2.2}
        far={4.5}
      />
      <Environment preset="studio" environmentIntensity={0.72} />
      {!mobile ? (
        <EffectComposer>
          <Bloom luminanceThreshold={0.88} intensity={0.18} mipmapBlur />
          <Vignette offset={0.28} darkness={0.5} />
        </EffectComposer>
      ) : null}
    </>
  );
}

export function CinematicScene({ mobile }: { mobile: boolean }) {
  return (
    <Canvas
      className="cinema-canvas-el"
      shadows={!mobile}
      dpr={mobile ? [1, 1.25] : [1, 1.7]}
      camera={{ position: [0.18, 1.05, 6.6], fov: mobile ? 44 : 32, near: 0.1, far: 40 }}
      gl={{ antialias: !mobile, alpha: false, powerPreference: 'high-performance' }}
      onPointerMove={(event) => {
        const x = (event.clientX / window.innerWidth) * 2 - 1;
        const y = -(event.clientY / window.innerHeight) * 2 + 1;
        sceneState.pointerX = x;
        sceneState.pointerY = y;
      }}
    >
      <Suspense fallback={null}>
        <SceneContent mobile={mobile} />
      </Suspense>
    </Canvas>
  );
}
