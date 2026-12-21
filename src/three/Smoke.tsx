import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three';
import { sceneState } from './sceneState';

const vertex = `
  uniform float uTime;
  attribute float aScale;
  varying float vAlpha;
  void main() {
    vec3 pos = position;
    pos.y += mod(uTime * 0.12 + aScale, 2.4);
    pos.x += sin(uTime * 0.3 + position.y) * 0.12;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * 28.0 * (1.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
    vAlpha = 0.28;
  }
`;

const fragment = `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float strength = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(0.86, 0.78, 0.72, strength * vAlpha);
  }
`;

export function Smoke({ mobile }: { mobile: boolean }) {
  const points = useRef<Points>(null);
  const count = mobile ? 40 : 90;

  const { geometry, material } = useMemo(() => {
    const geo = new BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 3.4;
      positions[i * 3 + 1] = Math.random() * 2.2 - 0.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
      scales[i] = 0.6 + Math.random() * 1.4;
    }
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new BufferAttribute(scales, 1));
    const mat = new ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
    });
    return { geometry: geo, material: mat };
  }, [count]);

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = sceneState.reducedMotion ? 0 : clock.elapsedTime;
    if (points.current) {
      points.current.visible = sceneState.progress < 0.9;
    }
  });

  return <points ref={points} geometry={geometry} material={material} />;
}
