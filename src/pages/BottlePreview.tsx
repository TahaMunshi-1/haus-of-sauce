import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Vector3 } from 'three';
import { BOTTLE_DIMS } from '../three/bottleGeometry';
import { BOTTLE_FLAVORS } from '../three/bottleTextures';
import { SauceBottle } from '../three/SauceBottle';

const MID_Y = BOTTLE_DIMS.height * 0.5;

type CamView = 'front' | 'three-quarter' | 'side' | 'back' | 'top';

const VIEW_POSITIONS: Record<CamView, [number, number, number]> = {
  front: [0, MID_Y + 0.1, 8.2],
  'three-quarter': [3.4, MID_Y + 0.8, 7.2],
  side: [8.2, MID_Y + 0.1, 0],
  back: [0, MID_Y + 0.1, -8.2],
  top: [0.4, 7.2, 3.6],
};

function CameraController({
  view,
  viewTick,
  autoRotate,
}: {
  view: CamView;
  viewTick: number;
  autoRotate: boolean;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const targetPos = useRef<Vector3 | null>(null);
  const lookTarget = useRef(new Vector3(0, MID_Y, 0));

  useEffect(() => {
    targetPos.current = new Vector3(...VIEW_POSITIONS[view]);
  }, [view, viewTick]);

  useFrame(() => {
    if (targetPos.current) {
      camera.position.lerp(targetPos.current, 0.1);
      if (camera.position.distanceTo(targetPos.current) < 0.03) {
        camera.position.copy(targetPos.current);
        targetPos.current = null;
      }
      controlsRef.current?.target.lerp(lookTarget.current, 0.12);
      controlsRef.current?.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      autoRotate={autoRotate}
      autoRotateSpeed={1.6}
      target={[0, MID_Y, 0]}
      minDistance={3.2}
      maxDistance={12}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI / 1.94}
      onStart={() => {
        targetPos.current = null;
      }}
    />
  );
}

export default function BottlePreview() {
  const [flavorId, setFlavorId] = useState<string>('chili');
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [compareRef, setCompareRef] = useState(false);
  const [view, setView] = useState<CamView>('three-quarter');
  const [viewTick, setViewTick] = useState(0);

  const activeFlavor =
    BOTTLE_FLAVORS.find((f) => f.id === flavorId) ?? BOTTLE_FLAVORS[0];

  const selectView = (next: CamView) => {
    setView(next);
    setViewTick((t) => t + 1);
    setAutoRotate(false);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'grid',
        gridTemplateColumns: '1fr 320px',
        background: 'radial-gradient(circle at 38% 35%, #f7f4ef 0%, #e7e1d8 70%, #dcd5ca 100%)',
        color: '#1b1918',
        fontFamily: '"DM Mono", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Left: Interactive 3D Viewport */}
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: VIEW_POSITIONS['three-quarter'], fov: 28 }}
          gl={{ antialias: true, alpha: false }}
        >
          <color attach="background" args={['#ede8e0']} />
          <Suspense fallback={null}>
            <ambientLight intensity={0.62} />
            <spotLight
              position={[4.6, 8.2, 5.4]}
              intensity={68}
              angle={0.42}
              penumbra={0.62}
              color="#fff8f0"
              castShadow
              shadow-mapSize={[2048, 2048]}
            />
            <spotLight position={[-5.2, 4.2, 2.8]} intensity={32} color="#e9eff5" />
            <directionalLight position={[0.2, 3.2, -5.8]} intensity={1.35} color="#fff6eb" />
            <directionalLight position={[0, 1.0, 6.0]} intensity={0.6} color="#ffffff" />

            <SauceBottle flavorId={flavorId} wireframe={wireframe} />

            <ContactShadows
              position={[0, 0.001, 0]}
              opacity={0.38}
              scale={6}
              blur={2.0}
              far={4.5}
              color="#221c18"
            />
            <Environment preset="studio" environmentIntensity={1.15} />
            <CameraController view={view} viewTick={viewTick} autoRotate={autoRotate} />
          </Suspense>
        </Canvas>

        {/* Optional reference photo overlay (side-by-side silhouette check) */}
        {compareRef && (
          <img
            src={activeFlavor.image}
            alt="Reference photo"
            style={{
              position: 'absolute',
              left: 24,
              bottom: 24,
              height: '46vh',
              objectFit: 'contain',
              background: 'rgba(255,255,255,0.72)',
              borderRadius: 12,
              padding: 12,
              boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Top-left badge */}
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            pointerEvents: 'none',
          }}
        >
          <span style={{ fontSize: 11, letterSpacing: '0.16em', opacity: 0.55 }}>
            HAUS OF SAUCE · 3D ASSET PREVIEW
          </span>
          <span style={{ fontSize: 22, fontWeight: 700, fontFamily: '"Archivo Black", sans-serif' }}>
            {activeFlavor.name.toUpperCase()}
          </span>
          <span style={{ fontSize: 12, opacity: 0.65 }}>
            Drag to orbit · Scroll to zoom · Exact 280 ml (203 × 57 mm) lathe geometry
          </span>
        </div>

        {/* Bottom camera buttons */}
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 8,
            padding: 6,
            background: 'rgba(255,255,255,0.78)',
            backdropFilter: 'blur(12px)',
            borderRadius: 999,
            boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
          }}
        >
          {(['front', 'three-quarter', 'side', 'back', 'top'] as CamView[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => selectView(v)}
              style={{
                border: 'none',
                borderRadius: 999,
                padding: '8px 14px',
                fontSize: 11,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                cursor: 'pointer',
                background: view === v ? '#1b1918' : 'transparent',
                color: view === v ? '#f7f4ef' : '#1b1918',
              }}
            >
              {v === 'three-quarter' ? '3/4' : v}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Studio Controls & Specs Panel */}
      <aside
        style={{
          padding: 24,
          background: '#181716',
          color: '#f2ede4',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          overflowY: 'auto',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div>
          <div style={{ fontSize: 10, letterSpacing: '0.18em', opacity: 0.5, marginBottom: 10 }}>
            FLAVOURS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {BOTTLE_FLAVORS.map((f) => {
              const active = f.id === flavorId;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFlavorId(f.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: active
                      ? `1px solid ${f.accentColor}`
                      : '1px solid rgba(255,255,255,0.08)',
                    background: active ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.03)',
                    color: '#f2ede4',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: 12,
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 999,
                      background: f.sauceHighlight,
                      flexShrink: 0,
                    }}
                  />
                  <span>{f.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div style={{ fontSize: 10, letterSpacing: '0.18em', opacity: 0.5, marginBottom: 10 }}>
            VIEW OPTIONS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Auto-rotate turntable', active: autoRotate, toggle: () => setAutoRotate((a) => !a) },
              { label: 'Show wireframe mesh', active: wireframe, toggle: () => setWireframe((w) => !w) },
              { label: 'Show source photo ref', active: compareRef, toggle: () => setCompareRef((c) => !c) },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.toggle}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: item.active ? 'rgba(255,255,255,0.12)' : 'transparent',
                  color: '#f2ede4',
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                <span>{item.label}</span>
                <span style={{ opacity: item.active ? 1 : 0.45 }}>{item.active ? 'ON' : 'OFF'}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            padding: 14,
            borderRadius: 12,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            fontSize: 12,
            lineHeight: 1.7,
          }}
        >
          <div style={{ fontSize: 10, letterSpacing: '0.18em', opacity: 0.5, marginBottom: 8 }}>
            PHYSICAL DIMENSIONS
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ opacity: 0.65 }}>Volume</span>
            <span>{BOTTLE_DIMS.volumeMl} ml / 9.5 fl oz</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ opacity: 0.65 }}>Height</span>
            <span>{BOTTLE_DIMS.physicalHeightMm} mm (8.0 in)</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ opacity: 0.65 }}>Diameter</span>
            <span>{BOTTLE_DIMS.physicalDiameterMm} mm (2.24 in)</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ opacity: 0.65 }}>Aspect Ratio</span>
            <span>3.563 : 1 (H / W)</span>
          </div>
        </div>

        <div style={{ fontSize: 11, opacity: 0.55, lineHeight: 1.6 }}>
          Built with 7 layered meshes: speckled sauce core, solid glass base cushion,
          outer flint glass shell with recessed punt &amp; neck bead ring, heel highlight,
          360° de-warped wraparound label, crinkled shrink neck band, and molded screw cap.
        </div>

        <a
          href="/"
          style={{
            marginTop: 'auto',
            textAlign: 'center',
            padding: '11px 14px',
            borderRadius: 10,
            background: '#f2ede4',
            color: '#181716',
            fontWeight: 700,
            fontSize: 12,
            textDecoration: 'none',
            letterSpacing: '0.06em',
          }}
        >
          ← BACK TO MAIN SITE
        </a>
      </aside>
    </div>
  );
}
