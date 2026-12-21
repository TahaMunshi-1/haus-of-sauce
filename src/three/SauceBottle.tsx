import { useEffect, useMemo, useState } from 'react';
import { CanvasTexture, DoubleSide, MeshStandardMaterial } from 'three';
import {
  baseGlassGeometry,
  BOTTLE_DIMS,
  capGeometry,
  glassGeometry,
  innerNeckGeometry,
  labelCenterY,
  labelGeometry,
  neckBandGeometry,
  sauceGeometry,
} from './bottleGeometry';
import {
  BOTTLE_FLAVORS,
  createPaperBump,
  createSauceTextures,
  createShrinkWrapBump,
  createWrapLabelTexture,
} from './bottleTextures';
import { createPremiumGlassMaterial } from './glassMaterial';

type SauceBottleProps = {
  mobile?: boolean;
  flavorId?: string;
  wireframe?: boolean;
};

export function SauceBottle({
  mobile = false,
  flavorId = 'chili',
  wireframe = false,
}: SauceBottleProps) {
  const flavor = useMemo(
    () => BOTTLE_FLAVORS.find((f) => f.id === flavorId) ?? BOTTLE_FLAVORS[0],
    [flavorId],
  );

  const [labelMap, setLabelMap] = useState<CanvasTexture | null>(null);

  useEffect(() => {
    let active = true;
    let built: CanvasTexture | null = null;
    createWrapLabelTexture(flavor)
      .then((tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        built = tex;
        setLabelMap((prev) => {
          prev?.dispose();
          return tex;
        });
      })
      .catch(() => {
        // Ignore transient texture load issues
      });
    return () => {
      active = false;
      if (built) built.dispose();
    };
  }, [flavor]);

  const sauceTextures = useMemo(() => createSauceTextures(flavor), [flavor]);
  const shrinkBump = useMemo(() => createShrinkWrapBump(), []);
  const paperBump = useMemo(() => createPaperBump(), []);

  useEffect(() => {
    return () => {
      sauceTextures.map.dispose();
      sauceTextures.bumpMap.dispose();
    };
  }, [sauceTextures]);

  useEffect(() => {
    return () => {
      shrinkBump.dispose();
      paperBump.dispose();
    };
  }, [shrinkBump, paperBump]);

  const premiumGlassMat = useMemo(() => createPremiumGlassMaterial(BOTTLE_DIMS.height), []);

  useEffect(() => {
    return () => {
      premiumGlassMat.dispose();
    };
  }, [premiumGlassMat]);

  const mobileGlassMat = useMemo(
    () =>
      mobile
        ? new MeshStandardMaterial({
            color: '#fff9f2',
            roughness: 0.08,
            metalness: 0.02,
            transparent: true,
            opacity: 0.28,
            wireframe,
          })
        : null,
    [mobile, wireframe],
  );

  useEffect(() => {
    return () => {
      mobileGlassMat?.dispose();
    };
  }, [mobileGlassMat]);

  return (
    <group dispose={null} name="haus-sauce-bottle">
      {/* 1. Inner sauce liquid core with speckled spice texture */}
      <mesh geometry={sauceGeometry} castShadow={!mobile} receiveShadow={!mobile} name="sauce-core">
        <meshPhysicalMaterial
          map={sauceTextures.map}
          bumpMap={sauceTextures.bumpMap}
          bumpScale={0.011}
          roughness={0.34}
          metalness={0.0}
          clearcoat={0.42}
          clearcoatRoughness={0.26}
          sheen={0.22}
          sheenColor={flavor.sauceHighlight}
          emissive={flavor.sauceDark}
          emissiveIntensity={0.03}
          wireframe={wireframe}
        />
      </mesh>

      {/* 2. Solid thick clear glass base cushion visible at bottom heel */}
      <mesh geometry={baseGlassGeometry} name="glass-base-cushion">
        <meshPhysicalMaterial
          color="#dce6e0"
          roughness={0.05}
          metalness={0.06}
          transparent
          opacity={0.52}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          envMapIntensity={2.6}
          depthWrite={false}
          wireframe={wireframe}
        />
      </mesh>

      {/* 3. Outer clear flint glass vessel (custom Fresnel + vertical studio strips) */}
      {mobile && mobileGlassMat ? (
        <mesh geometry={glassGeometry} material={mobileGlassMat} name="glass-shell-mobile" />
      ) : (
        <mesh geometry={glassGeometry} material={premiumGlassMat} name="glass-shell" />
      )}

      {/* 3b. Inner glass neck wall visible inside empty headspace above sauce line */}
      <mesh geometry={innerNeckGeometry} name="glass-inner-neck">
        <meshPhysicalMaterial
          color="#e6f0ea"
          roughness={0.08}
          metalness={0.04}
          transparent
          opacity={0.28}
          side={DoubleSide}
          envMapIntensity={2.2}
          depthWrite={false}
          wireframe={wireframe}
        />
      </mesh>

      {/* 4. Subtle glass rim highlight ring at the bottom edge */}
      <mesh
        position={[0, BOTTLE_DIMS.height * 0.013, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        name="glass-heel-ring"
      >
        <torusGeometry args={[0.458, 0.012, 16, 72]} />
        <meshPhysicalMaterial
          color="#e9ece8"
          roughness={0.08}
          metalness={0.08}
          transparent
          opacity={0.55}
          envMapIntensity={2.4}
          wireframe={wireframe}
        />
      </mesh>

      {/* 5. 360° wraparound matte paper label (rotate PI so u=0.5 faces +Z camera) */}
      <mesh
        geometry={labelGeometry}
        position={[0, labelCenterY, 0]}
        rotation={[0, Math.PI, 0]}
        castShadow={!mobile}
        receiveShadow={!mobile}
        name="wrap-label"
      >
        <meshStandardMaterial
          map={labelMap ?? undefined}
          color={labelMap ? '#ffffff' : '#1b1b1c'}
          bumpMap={paperBump}
          bumpScale={0.0045}
          roughness={1.0}
          metalness={0.0}
          envMapIntensity={0.12}
          side={DoubleSide}
          wireframe={wireframe}
        />
      </mesh>

      {/* 6. Black heat-shrink tamper-evident neck band */}
      <mesh geometry={neckBandGeometry} castShadow={!mobile} name="neck-shrink-band">
        <meshPhysicalMaterial
          color="#141416"
          bumpMap={shrinkBump}
          bumpScale={0.016}
          roughness={0.36}
          metalness={0.08}
          clearcoat={0.42}
          clearcoatRoughness={0.28}
          wireframe={wireframe}
        />
      </mesh>

      {/* 7. Black molded screw cap */}
      <mesh geometry={capGeometry} castShadow={!mobile} name="screw-cap">
        <meshPhysicalMaterial
          color="#151517"
          roughness={0.28}
          metalness={0.12}
          clearcoat={0.48}
          clearcoatRoughness={0.22}
          wireframe={wireframe}
        />
      </mesh>

      {/* Subtle recessed collar ring separating cap from shrink sleeve */}
      <mesh
        position={[0, BOTTLE_DIMS.height * 0.923, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        name="cap-collar-groove"
      >
        <torusGeometry args={[0.328, 0.007, 12, 64]} />
        <meshStandardMaterial color="#09090a" roughness={0.5} metalness={0.12} wireframe={wireframe} />
      </mesh>
    </group>
  );
}
