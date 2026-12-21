import * as THREE from 'three';

/**
 * Custom GLSL Fresnel + Studio Strip Softbox Glass Shader.
 *
 * Unlike standard transparent PBR materials (which look milky/plastic across
 * the front face of a bottle over an HTML backdrop), real flint glass is:
 *   • Crystal clear dead-center facing the viewer
 *   • Sharply reflective and slightly cool-tinted along grazing silhouette edges
 *   • Painted with elongated vertical studio softbox highlight ribbons
 *   • Extra thick and luminous along the bottom optical glass heel
 */
export function createPremiumGlassMaterial(bottleHeight: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uHeight: { value: bottleHeight },
      uOpacity: { value: 1.0 },
      uTint: { value: new THREE.Color('#d6e5dd') }, // authentic flint glass green-grey optical tint
      uWarmHighlight: { value: new THREE.Color('#fff9f0') },
      uCoolHighlight: { value: new THREE.Color('#eef4ff') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying float vLocalY;

      void main() {
        vLocalY = position.y;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uHeight;
      uniform float uOpacity;
      uniform vec3 uTint;
      uniform vec3 uWarmHighlight;
      uniform vec3 uCoolHighlight;

      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying float vLocalY;

      // Soft vertical studio strip light lobe in reflection space
      float stripLight(vec3 r, float cx, float width, float yMin, float yMax, float sharpness) {
        float az = atan(r.x, r.z);
        float dx = abs(az - cx);
        float hMask = smoothstep(yMin - 0.18, yMin + 0.12, r.y) * (1.0 - smoothstep(yMax - 0.12, yMax + 0.18, r.y));
        float lobe = exp(-pow(dx / width, sharpness));
        return lobe * hMask;
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 3.0);
        float edgeSharp = pow(1.0 - ndv, 6.0);

        float vNorm = clamp(vLocalY / uHeight, 0.0, 1.0);

        // Reflection vector for tall commercial product-photo softbox strips
        vec3 R = reflect(-V, N);

        // Left primary tall softbox ribbon (warm)
        float keyStrip = stripLight(R, -0.78, 0.22, -0.55, 0.85, 2.6);
        // Left razor kicker edge
        float leftRim = stripLight(R, -1.28, 0.09, -0.65, 0.9, 3.2);
        // Right softer cool fill strip
        float fillStrip = stripLight(R, 0.88, 0.34, -0.5, 0.78, 2.2) * 0.52;
        // Right thin specular kicker
        float rightRim = stripLight(R, 1.32, 0.08, -0.6, 0.88, 3.2) * 0.78;
        // Shoulder & neck curved overhead glint
        float shoulderGlint = pow(max(0.0, dot(R, normalize(vec3(-0.32, 0.72, 0.62)))), 42.0) * 0.9;
        // Small pinpoint key light specular sparkle
        float sparkle = pow(max(0.0, dot(R, normalize(vec3(-0.38, 0.42, 0.82)))), 140.0) * 1.4;

        // Thick optical glass bottom heel (bright refracted edge below sauce meniscus)
        float baseBand = 1.0 - smoothstep(0.015, 0.052, vNorm);
        float bottomMeniscus = exp(-pow((vNorm - 0.04) / 0.012, 2.0)) * 0.72;
        // Upper sauce fill meniscus line right at v=0.725 (visible inside empty neck)
        float topMeniscus = exp(-pow((vNorm - 0.726) / 0.008, 2.0)) * 0.78;
        // Empty clear glass headspace zone (v=0.726..0.835) catches crisp extra sheen
        float headspace = smoothstep(0.72, 0.735, vNorm) * (1.0 - smoothstep(0.825, 0.84, vNorm));

        // Dark negative-fill edge line right inside the outer Fresnel rim (gives weight!)
        float innerEdgeDark = exp(-pow((ndv - 0.22) / 0.08, 2.0)) * 0.28;

        // Combine studio reflections
        vec3 reflColor =
          uWarmHighlight * (keyStrip * 0.92 + leftRim * 1.1 + shoulderGlint * 1.1 + sparkle * 1.15 + topMeniscus * 0.55) +
          uCoolHighlight * (fillStrip * 1.05 + rightRim * 1.08) +
          uTint * (fresnel * 0.58 + baseBand * 0.68 + bottomMeniscus + headspace * 0.26);

        // Darken slightly for heavy glass wall thickness contrast
        reflColor *= (1.0 - innerEdgeDark * 0.52);

        float alpha =
          fresnel * 0.58 +
          edgeSharp * 0.44 +
          keyStrip * 0.5 +
          leftRim * 0.64 +
          fillStrip * 0.3 +
          rightRim * 0.46 +
          shoulderGlint * 0.58 +
          sparkle * 0.88 +
          baseBand * 0.52 +
          bottomMeniscus * 0.46 +
          topMeniscus * 0.44 +
          headspace * 0.14;

        // Keep matte paper label band (v=0.112..0.556) 100% reflection-free so
        // the label reads as pure uncoated matte paper wrapped over glossy glass.
        float belowLabel = 1.0 - smoothstep(0.106, 0.118, vNorm);
        float aboveLabel = smoothstep(0.550, 0.562, vNorm);
        float glassOnlyMask = clamp(belowLabel + aboveLabel, 0.0, 1.0);

        alpha = clamp(alpha, 0.0, 0.94) * glassOnlyMask * uOpacity;

        gl_FragColor = vec4(reflColor, alpha);
      }
    `,
  });
}
