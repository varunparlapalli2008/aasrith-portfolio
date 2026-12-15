import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  decayPeelTrails,
  sampleTriangleSurfacePoints,
  type PeelTrailNode,
} from '../utils/monogram3dMath';

export type MonogramLetter = 'D' | 'A' | 'V' | 'K';
export const MONOGRAM_LETTER_OPTIONS: MonogramLetter[] = ['D', 'A', 'V', 'K'];

const TRAIL_COUNT = 10;

interface HeroPebbleMonogram3DProps {
  letter: MonogramLetter;
  waveTrigger?: number;
  className?: string;
}

/**
 * Builds monumental, thick-limbed architectural 2D vector Shapes with cutouts
 * for procedural 3D ExtrudeGeometry (zero external font files, zero 404s).
 */
function buildLetterShape(letter: MonogramLetter): THREE.Shape {
  const shape = new THREE.Shape();

  if (letter === 'D') {
    const rCorner = 0.22;
    shape.moveTo(-1.12, -1.56 + rCorner);
    shape.lineTo(-1.12, 1.56 - rCorner);
    shape.quadraticCurveTo(-1.12, 1.56, -1.12 + rCorner, 1.56);
    shape.lineTo(0.14, 1.56);
    shape.bezierCurveTo(1.14, 1.56, 1.38, 0.98, 1.38, 0.0);
    shape.bezierCurveTo(1.38, -0.98, 1.14, -1.56, 0.14, -1.56);
    shape.lineTo(-1.12 + rCorner, -1.56);
    shape.quadraticCurveTo(-1.12, -1.56, -1.12, -1.56 + rCorner);

    const hole = new THREE.Path();
    const hr = 0.15;
    hole.moveTo(-0.34, -0.86 + hr);
    hole.lineTo(-0.34, 0.86 - hr);
    hole.quadraticCurveTo(-0.34, 0.86, -0.34 + hr, 0.86);
    hole.lineTo(0.06, 0.86);
    hole.bezierCurveTo(0.45, 0.86, 0.56, 0.52, 0.56, 0.0);
    hole.bezierCurveTo(0.56, -0.52, 0.45, -0.86, 0.06, -0.86);
    hole.lineTo(-0.34 + hr, -0.86);
    hole.quadraticCurveTo(-0.34, -0.86, -0.34, -0.86 + hr);
    shape.holes.push(hole);
    return shape;
  }

  if (letter === 'A') {
    shape.moveTo(-1.38, -1.54);
    shape.lineTo(-0.42, 1.54);
    shape.lineTo(0.42, 1.54);
    shape.lineTo(1.38, -1.54);
    shape.lineTo(0.62, -1.54);
    shape.lineTo(0.42, -0.84);
    shape.lineTo(-0.42, -0.84);
    shape.lineTo(-0.62, -1.54);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.24, -0.2);
    hole.lineTo(0.24, -0.2);
    hole.lineTo(0.0, 0.7);
    hole.closePath();
    shape.holes.push(hole);
    return shape;
  }

  if (letter === 'V') {
    shape.moveTo(-1.36, 1.54);
    shape.lineTo(-0.6, 1.54);
    shape.lineTo(0.0, -0.54);
    shape.lineTo(0.6, 1.54);
    shape.lineTo(1.36, 1.54);
    shape.lineTo(0.42, -1.54);
    shape.lineTo(-0.42, -1.54);
    shape.closePath();
    return shape;
  }

  // 'K'
  shape.moveTo(-1.18, -1.54);
  shape.lineTo(-1.18, 1.54);
  shape.lineTo(-0.42, 1.54);
  shape.lineTo(-0.42, 0.36);
  shape.lineTo(0.48, 1.54);
  shape.lineTo(1.34, 1.54);
  shape.lineTo(0.28, 0.12);
  shape.lineTo(1.38, -1.54);
  shape.lineTo(0.48, -1.54);
  shape.lineTo(-0.42, -0.22);
  shape.lineTo(-0.42, -1.54);
  shape.closePath();
  return shape;
}

/**
 * Procedural craggy dark volcanic stone texture for the foreground basalt ledge.
 */
function createRockBumpTexture(maxAnisotropy: number) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#787878';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 2 + Math.random() * 14;
    const h = 2 + Math.random() * 10;
    const v = Math.round(28 + Math.random() * 200);
    ctx.fillStyle = `rgba(${v},${v},${v},0.38)`;
    ctx.fillRect(x, y, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Soft radial twilight mist sprite behind the sculpture that dissolves cleanly
 * to 0% alpha well before the canvas perimeter so there is NEVER a visible box seam.
 */
function createSoftDuskGlowTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(
    size * 0.54,
    size * 0.58,
    18,
    size * 0.5,
    size * 0.52,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(16, 185, 129, 0.34)');
  grad.addColorStop(0.32, 'rgba(5, 150, 105, 0.24)');
  grad.addColorStop(0.65, 'rgba(6, 78, 59, 0.14)');
  grad.addColorStop(1, 'rgba(4, 11, 9, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-detail craggy dark emerald-basalt rock ledge emerging softly from the lower-left
 * of the 3D letter, dissolving smoothly into #040B09 at its base & outer edges.
 */
function createBasaltCliff(rockBump: THREE.Texture): THREE.Group {
  const group = new THREE.Group();

  const rockMat = new THREE.MeshStandardMaterial({
    color: '#0D241D',
    roughness: 0.86,
    metalness: 0.1,
    bumpMap: rockBump,
    bumpScale: 0.32,
  });

  // Softly fade the rock's lower skirt & far-left edge into #040B09 so it blends seamlessly with Hero floor
  rockMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRockWorld;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvRockWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;'
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRockWorld;')
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        float bottomFade = smoothstep(-1.72, -0.78, vRockWorld.y);
        float leftFade = smoothstep(-0.55, 0.85, vRockWorld.x);
        float edgeBlend = clamp(bottomFade * leftFade, 0.0, 1.0);
        gl_FragColor.rgb = mix(vec3(0.0157, 0.0431, 0.0353), gl_FragColor.rgb, edgeBlend);`
      );
  };

  // Sculpted high-subdivision craggy promontory (no clunky low-poly triangles)
  const mainGeo = new THREE.IcosahedronGeometry(1.52, 4);
  const pos = mainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Multi-octave rocky crags & flat plateau top matching the reference video cliff
    const n1 = Math.sin(x * 2.8 + y * 1.9) * Math.cos(z * 2.6) * 0.14;
    const n2 = Math.cos(x * 6.5 - z * 5.2 + y * 3.1) * 0.065;
    const n3 = Math.sin(x * 13.0 + z * 11.4) * 0.025;
    const crag = 1 + n1 + n2 + n3;
    const ny = y > 0.32 ? 0.32 + (y - 0.32) * 0.28 : y;
    pos.setXYZ(i, x * 1.24 * crag, ny * 0.78 * crag, z * 0.94 * crag);
  }
  mainGeo.computeVertexNormals();
  const mainRock = new THREE.Mesh(mainGeo, rockMat);
  group.add(mainRock);

  const spurGeo = new THREE.IcosahedronGeometry(0.86, 3);
  const sPos = spurGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const y = sPos.getY(i);
    const z = sPos.getZ(i);
    const crag = 1 + Math.sin(x * 5.2 + z * 4.7) * 0.12;
    sPos.setXYZ(i, x * 1.3 * crag, y * 0.72 * crag, z * 0.9 * crag);
  }
  spurGeo.computeVertexNormals();
  const spur = new THREE.Mesh(spurGeo, rockMat);
  spur.position.set(0.62, -0.68, 0.44);
  spur.rotation.set(0.25, -0.4, 0.15);
  group.add(spur);

  return group;
}

/**
 * Shared GLSL snippet computing coherent 3D curl-noise swirl + localized peel
 * wake from the 10 decaying cursor-trail nodes and the diagonal sweeping wave.
 */
const PEEL_GLSL_COMMON = /* glsl */ `
  uniform float uTime;
  uniform vec4 uTrails[${TRAIL_COUNT}];
  uniform vec2 uTrailDirs[${TRAIL_COUNT}];
  uniform float uWaveFront;
  uniform float uWaveActive;
  uniform float uWaveDir;

  vec3 curlField3D(vec3 p, float t) {
    float fx = sin(p.y * 1.75 + t * 1.9) * cos(p.z * 1.5 - t * 1.1)
             + 0.45 * cos(p.y * 3.1 - p.x * 1.3 + t * 2.2);
    float fy = cos(p.x * 1.65 - t * 1.4) * sin(p.z * 1.8 + t * 1.0)
             + 0.45 * sin(p.x * 2.8 + p.y * 1.2 - t * 1.8);
    float fz = sin(p.x * 1.55 + p.y * 1.45 + t * 1.3) * 0.9
             + 0.4 * cos(p.y * 2.4 - t * 1.5);
    return vec3(fx, fy, fz);
  }

  // Returns vec4(peelIntensity [0..1], pushDirX, pushDirY, ridgeRibbon)
  vec4 evaluatePeel(vec3 localPos) {
    float maxPeel = 0.0;
    vec2 flowDir = vec2(0.0);

    for (int i = 0; i < ${TRAIL_COUNT}; i++) {
      float str = uTrails[i].z;
      if (str > 0.004) {
        vec2 delta = localPos.xy - uTrails[i].xy;
        float dist = length(delta);
        float radius = 1.08 + uTrails[i].w * 0.48;
        float m = smoothstep(radius, 0.06, dist) * str;
        if (m > 0.001) {
          maxPeel = max(maxPeel, m);
          vec2 radial = delta / max(dist, 0.08);
          flowDir += (uTrailDirs[i] * 0.72 + radial * 0.55) * m;
        }
      }
    }

    // Sweeping wavy peel ribbon wave across the 3D letter
    if (uWaveActive > 0.5) {
      float waveNoise = sin(localPos.x * 2.4 - localPos.y * 1.8 + uTime * 2.4) * 0.24;
      float proj = localPos.x * 0.38 + localPos.y * 0.92 + waveNoise;
      float wDist = abs(proj - uWaveFront);
      float wMask = smoothstep(0.95, 0.06, wDist);
      if (wMask > maxPeel) {
        maxPeel = wMask;
      }
      flowDir += vec2(0.55 * uWaveDir, 0.65 * uWaveDir) * wMask;
    }

    // Layered ribbon folds inside the peeled zone (gives the video's sculpted wavy stripes)
    float stripe = 0.5 + 0.5 * sin(localPos.y * 12.5 + localPos.x * 5.2 - uTime * 3.8);
    return vec4(clamp(maxPeel, 0.0, 1.0), flowDir.x, flowDir.y, stripe);
  }
`;

/**
 * Full-bleed Seamless 3D Pebble-Shell Monogram Sculpture built with Three.js + GLSL.
 * - Inner 3D extruded beveled core renders dense tri-planar Voronoi micro-pebbles:
 *   deep velvet twilight-purple where covered (zero gray gaps!) and blazing icy-cyan
 *   crystalline snow where peeled open.
 * - Outer 18,000 GPU-driven analytic 3D sphere-impostor micro-pebbles lift off in
 *   cohesive curling ribbons & sparkling 3D trails with zero box borders or seams.
 */
export function HeroPebbleMonogram3D({
  letter,
  waveTrigger = 0,
  className = '',
}: HeroPebbleMonogram3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<MonogramLetter>(letter);
  const rebuildLetterRef = useRef<((next: MonogramLetter) => void) | null>(null);
  const triggerWaveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (letterRef.current !== letter) {
      letterRef.current = letter;
      rebuildLetterRef.current?.(letter);
    }
  }, [letter]);

  useEffect(() => {
    if (waveTrigger > 0) {
      triggerWaveRef.current?.();
    }
  }, [waveTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;

    const scene = new THREE.Scene();
    // Exact Emerald Tech obsidian ground so there is ZERO rectangular box transition
    scene.background = new THREE.Color('#040B09');

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 45);
    camera.position.set(0, 0.08, 7.75);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Procedural Environment Map for the basalt rock
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Lighting for emerald-basalt cliff & dynamic emerald bounce illumination
    const hemiLight = new THREE.HemisphereLight('#34D399', '#04120E', 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#E6FFF6', 1.45);
    keyLight.position.set(-3.5, 4.5, 5.5);
    scene.add(keyLight);

    const coreBounceLight = new THREE.PointLight('#10B981', 1.4, 11, 1.35);
    scene.add(coreBounceLight);

    // Stage Root Anchor (positions the entire diorama seamlessly in the Hero right half on desktop, centered on mobile)
    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    const updateStagePlacement = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      if (w >= 1024) {
        // Place sculpture gracefully in the upper-right Hero space with generous breathing room
        // below the fixed header and cleanly above the controls & 4-column metric strip
        stageRoot.position.set(Math.min(1.88, aspect * 1.02), 0.36, 0);
        stageRoot.scale.setScalar(0.75);
      } else {
        stageRoot.position.set(0.12, 0.06, 0);
        stageRoot.scale.setScalar(0.84);
      }
      coreBounceLight.position.set(stageRoot.position.x - 0.15, stageRoot.position.y, 1.55);
    };
    updateStagePlacement(width, height);

    // Soft radial twilight mist directly behind the sculpture (zero rectangular borders)
    const duskTex = createSoftDuskGlowTexture();
    const duskSprite = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 6.4),
      new THREE.MeshBasicMaterial({
        map: duskTex,
        transparent: true,
        depthWrite: false,
      })
    );
    duskSprite.position.set(0.1, -0.35, -2.6);
    stageRoot.add(duskSprite);

    // Subtle deep-space ambient dust stars floating around the right Hero zone
    const starCount = 110;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 9.5;
      starPositions[i * 3 + 1] = (Math.random() - 0.45) * 6.5;
      starPositions[i * 3 + 2] = -1.6 - Math.random() * 2.2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#D1FAE5',
      size: 0.036,
      transparent: true,
      opacity: 0.44,
      sizeAttenuation: true,
      depthWrite: false,
    });
    stageRoot.add(new THREE.Points(starGeo, starMat));

    // Sculpted dark volcanic rock cliff anchored bottom-left of the sculpture (dissolves cleanly before metrics)
    const rockBumpTex = createRockBumpTexture(maxAniso);
    const basaltCliff = createBasaltCliff(rockBumpTex);
    basaltCliff.position.set(-1.58, -1.72, 0.55);
    basaltCliff.scale.setScalar(0.66);
    basaltCliff.rotation.set(0.08, 0.24, -0.06);
    stageRoot.add(basaltCliff);

    // Shared shader uniforms driving BOTH the Voronoi micro-pebbled core AND the 18,000 peeling GPU spheres
    const trailUniformVec4s = Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector4(0, 0, 0, 0));
    const trailUniformDirs = Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector2(0, 0));

    const sharedUniforms = {
      uTime: { value: 0 },
      uTrails: { value: trailUniformVec4s },
      uTrailDirs: { value: trailUniformDirs },
      uWaveFront: { value: -2.4 },
      uWaveActive: { value: 1.0 },
      uWaveDir: { value: 1.0 },
      uViewportHeight: { value: height * renderer.getPixelRatio() },
    };

    // 1. Inner Core Material: Procedural 3D Voronoi Micro-Pebble Relief!
    // Covered surface = velvety dark-purple micro-pebbles (ZERO gray gaps!)
    // Peeled surface = blazing frosty icy-cyan granular crystal core!
    const coreShaderMat = new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vLocalPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewPos;

        void main() {
          vLocalPos = position;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec3 vLocalPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewPos;

        ${PEEL_GLSL_COMMON}

        vec3 hash33(vec3 p) {
          p = fract(p * vec3(0.1031, 0.1030, 0.0973));
          p += dot(p, p.yxz + 33.33);
          return fract((p.xxy + p.yxx) * p.zyx);
        }

        // Fast 3D cellular pebble dome height & normal perturbation
        vec2 voronoiPebble(vec3 x) {
          vec3 n = floor(x);
          vec3 f = fract(x);
          float md = 8.0;
          float md2 = 8.0;
          for (int k = -1; k <= 1; k++) {
            for (int j = -1; j <= 1; j++) {
              for (int i = -1; i <= 1; i++) {
                vec3 g = vec3(float(i), float(j), float(k));
                vec3 o = hash33(n + g);
                vec3 r = g + o * 0.78 - f;
                float d = dot(r, r);
                if (d < md) {
                  md2 = md;
                  md = d;
                } else if (d < md2) {
                  md2 = d;
                }
              }
            }
          }
          float edge = sqrt(md2) - sqrt(md);
          float dome = clamp(1.0 - sqrt(md) * 1.15, 0.0, 1.0);
          return vec2(dome, smoothstep(0.0, 0.22, edge));
        }

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(vViewPos);
          vec4 peelInfo = evaluatePeel(vLocalPos);
          float peel = peelInfo.x;

          // Ultra-fine tightly packed pebble grain matching the reference video
          vec2 cell = voronoiPebble(vLocalPos * 12.8);
          float dome = cell.x;
          float creviceAO = 0.42 + 0.58 * cell.y;

          // Moody studio lighting on the covered velvet twilight-purple pebble skin
          vec3 keyDir = normalize(vec3(-0.55, 0.68, 0.78));
          vec3 rimDir = normalize(vec3(0.75, -0.35, 0.45));
          float diff = max(dot(N, keyDir), 0.0);
          float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4);
          float backRim = max(dot(N, rimDir), 0.0);

          vec3 forestShadow = vec3(0.015, 0.14, 0.11);
          vec3 forestMid = vec3(0.028, 0.34, 0.25);
          vec3 emeraldHi = vec3(0.065, 0.62, 0.44);
          vec3 coveredColor = mix(forestShadow, forestMid, 0.35 + diff * 0.65);
          coveredColor = mix(coveredColor, emeraldHi, dome * (0.28 + diff * 0.45));
          coveredColor *= creviceAO;
          coveredColor += vec3(0.04, 0.42, 0.30) * rim * 0.48;
          coveredColor += vec3(0.02, 0.28, 0.21) * backRim * 0.32;

          // Incandescent crystalline mint-emerald core exposed where outer shell peels open
          vec3 emDeep = vec3(0.03, 0.62, 0.44);
          vec3 emCore = vec3(0.16, 0.86, 0.62);
          vec3 emFrost = vec3(0.92, 0.99, 0.98);
          vec3 exposedColor = mix(emDeep, emCore, 0.42 + dome * 0.58);
          exposedColor = mix(exposedColor, emFrost, smoothstep(0.46, 0.95, dome) * 0.72 + rim * 0.55);
          exposedColor *= (0.78 + 0.32 * cell.y);

          // Crisp glowing emerald edge rim along the peeling tear boundary
          float tearGlow = smoothstep(0.06, 0.28, peel);
          vec3 finalColor = mix(coveredColor, exposedColor, tearGlow);

          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
    });

    // 2. Outer 18,000 GPU Micro-Pebble Sheet Material (analytic 3D shaded spheres that peel in ribbons!)
    const outerPebbleMat = new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      transparent: false,
      depthTest: true,
      depthWrite: true,
      vertexShader: /* glsl */ `
        attribute vec3 aNormal;
        attribute float aScale;
        attribute float aTint;
        attribute float aPhase;

        uniform float uViewportHeight;

        varying float vPeel;
        varying float vTint;
        varying vec3 vMacroNormal;

        ${PEEL_GLSL_COMMON}

        void main() {
          vec3 basePos = position + aNormal * 0.018;
          vec4 peelInfo = evaluatePeel(position);
          float peel = peelInfo.x;
          vec2 flowDir = peelInfo.yz;
          float ribbonWave = peelInfo.w;

          // Only pebbles inside an active peel wake lift off in sweeping 3D curl-noise ribbons
          vec3 displaced = basePos;
          if (peel > 0.015) {
            float pCurve = smoothstep(0.015, 1.0, peel);
            vec3 curl = curlField3D(position * 1.45, uTime);

            // Coherent sheet lift + wavy ribbon undulation + flying outer dust scatter
            float dustFactor = smoothstep(0.55, 0.98, aTint) * pCurve;
            float liftAmt = pCurve * (0.58 + ribbonWave * 0.52) + dustFactor * 1.15;

            vec3 offset =
              aNormal * (liftAmt * 0.58) +
              curl * (liftAmt * 0.78) +
              vec3(flowDir.x, flowDir.y, 0.45 * pCurve) * (liftAmt * 0.62);

            // Subtle swirl arc lifting up & outward like the video's ribbon waves
            offset.y += sin(aPhase + uTime * 3.0) * dustFactor * 0.32;
            displaced += offset;
          }

          vPeel = peel;
          vTint = aTint;
          vMacroNormal = normalize(mat3(modelMatrix) * aNormal);

          vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
          gl_Position = projectionMatrix * mvPos;

          // Perspective-accurate micro-pebble diameter; outer flung dust shrinks slightly
          float baseRadius = mix(0.072, 0.098, aScale) * (1.0 - smoothstep(0.35, 1.0, peel) * 0.28 * aTint);
          float ptSize = baseRadius * (uViewportHeight * 0.58) / max(-mvPos.z, 1.0);
          gl_PointSize = clamp(ptSize, 2.0, 26.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;

        varying float vPeel;
        varying float vTint;
        varying vec3 vMacroNormal;

        void main() {
          // Analytic 3D sphere silhouette & normal per micro-pebble
          vec2 uv = gl_PointCoord * 2.0 - 1.0;
          float r2 = dot(uv, uv);
          if (r2 > 1.0) discard;

          float z = sqrt(max(0.0, 1.0 - r2));
          vec3 sphereN = normalize(vec3(uv.x, -uv.y, z));
          vec3 N = normalize(mix(vMacroNormal, sphereN, 0.68));

          vec3 keyDir = normalize(vec3(-0.55, 0.68, 0.82));
          vec3 rimDir = normalize(vec3(0.68, -0.35, 0.45));
          float diff = max(dot(N, keyDir), 0.0);
          float rim = pow(1.0 - z, 2.0);
          float back = max(dot(N, rimDir), 0.0);

          // Matte deep forest-emerald (#064E3B -> #059669 -> #10B981) pebble base
          vec3 darkForest = vec3(0.024, 0.24, 0.18);
          vec3 midEmerald = vec3(0.035, 0.48, 0.34);
          vec3 hiEmerald = vec3(0.12, 0.76, 0.55);

          vec3 baseCol = mix(darkForest, midEmerald, 0.35 + vTint * 0.38);
          vec3 litEmerald = baseCol * (0.42 + diff * 0.88) + hiEmerald * (pow(diff, 3.0) * 0.24 + rim * 0.18) + vec3(0.04, 0.36, 0.26) * back * 0.26;

          // Subtle ambient occlusion around each pebble's outer rim
          litEmerald *= (0.72 + 0.28 * z);

          // Lifted pebbles catch blazing #10B981 / #F8FAFC light from the exposed emerald core underneath
          vec3 coreGlow = mix(vec3(0.063, 0.725, 0.506), vec3(0.94, 0.99, 0.98), clamp(diff * 0.65 + vTint * 0.45, 0.0, 1.0));
          float coreMix = smoothstep(0.12, 0.88, vPeel) * (0.44 + 0.52 * vTint);

          vec3 finalColor = mix(litEmerald, coreGlow, coreMix);
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
    });

    // Root 3D letter group (tilts, floats, and responds dynamically to cursor velocity)
    const letterGroup = new THREE.Group();
    letterGroup.position.set(0.18, 0.08, 0);
    stageRoot.add(letterGroup);

    let coreMesh: THREE.Mesh | null = null;
    let outerPebbles: THREE.Points | null = null;

    const PEBBLE_COUNT = 16500;

    // Decaying cursor trail ring buffer (drives smooth fluid peel wakes)
    const trails: PeelTrailNode[] = Array.from({ length: TRAIL_COUNT }, () => ({
      x: 0,
      y: 0,
      strength: 0,
      age: 0,
      vx: 0,
      vy: 0,
    }));
    let trailCursor = 0;

    let waveActive = true;
    let waveFront = -2.35;
    let waveDirection = 1;

    const buildSculpture = (char: MonogramLetter) => {
      if (coreMesh) {
        letterGroup.remove(coreMesh);
        coreMesh.geometry.dispose();
        coreMesh = null;
      }
      if (outerPebbles) {
        letterGroup.remove(outerPebbles);
        outerPebbles.geometry.dispose();
        outerPebbles = null;
      }

      const shape = buildLetterShape(char);
      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.74,
        bevelEnabled: true,
        bevelThickness: 0.18,
        bevelSize: 0.16,
        bevelSegments: 5,
        curveSegments: 24,
      });
      extrudeGeo.center();
      extrudeGeo.computeVertexNormals();

      coreMesh = new THREE.Mesh(extrudeGeo, coreShaderMat);
      letterGroup.add(coreMesh);

      // Sample 16,500 uniformly area-weighted micro-pebbles over the entire 3D extruded surface
      const posAttr = extrudeGeo.attributes.position;
      const normAttr = extrudeGeo.attributes.normal;
      const idxAttr = extrudeGeo.index;
      const sampled = sampleTriangleSurfacePoints(
        posAttr.array,
        normAttr ? normAttr.array : null,
        idxAttr ? idxAttr.array : null,
        PEBBLE_COUNT,
        char.charCodeAt(0) * 197
      );

      const pPositions = new Float32Array(sampled.length * 3);
      const pNormals = new Float32Array(sampled.length * 3);
      const pScales = new Float32Array(sampled.length);
      const pTints = new Float32Array(sampled.length);
      const pPhases = new Float32Array(sampled.length);

      for (let i = 0; i < sampled.length; i++) {
        const s = sampled[i];
        pPositions[i * 3] = s.hx;
        pPositions[i * 3 + 1] = s.hy;
        pPositions[i * 3 + 2] = s.hz;
        pNormals[i * 3] = s.nx;
        pNormals[i * 3 + 1] = s.ny;
        pNormals[i * 3 + 2] = s.nz;
        pScales[i] = s.scale;
        pTints[i] = s.tint;
        pPhases[i] = s.phase;
      }

      const pointsGeo = new THREE.BufferGeometry();
      pointsGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
      pointsGeo.setAttribute('aNormal', new THREE.BufferAttribute(pNormals, 3));
      pointsGeo.setAttribute('aScale', new THREE.BufferAttribute(pScales, 1));
      pointsGeo.setAttribute('aTint', new THREE.BufferAttribute(pTints, 1));
      pointsGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhases, 1));

      outerPebbles = new THREE.Points(pointsGeo, outerPebbleMat);
      outerPebbles.frustumCulled = false;
      letterGroup.add(outerPebbles);

      // Kick off a subtle introductory peel sweep so the user sees the cyan core on arrival
      waveActive = true;
      waveFront = -2.35;
      waveDirection = 1;
    };

    buildSculpture(letterRef.current);
    rebuildLetterRef.current = buildSculpture;
    triggerWaveRef.current = () => {
      waveActive = true;
      waveDirection = waveDirection === 1 ? -1 : 1;
      waveFront = waveDirection === 1 ? -2.35 : 2.35;
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting & interactive sweep state (bound on parent hero section so sweeps work seamlessly across the entire hero)
    const _raycaster = new THREE.Raycaster();
    const _ndc = new THREE.Vector2();
    const _hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const _hitWorld = new THREE.Vector3();
    const _hitLocal = new THREE.Vector3();
    const _prevHitLocal = new THREE.Vector3();

    const pointer = {
      active: false,
      hasHit: false,
      ndcX: 0,
      ndcY: 0,
      velX: 0,
      velY: 0,
    };

    let clickSpinBoost = 0;
    let scrollFactor = 0;
    let idleTimer = 0;
    let isVisible = true;
    let disposed = false;
    let frameId = 0;
    let lastEmitX = 999;
    let lastEmitY = 999;

    const pushTrail = (lx: number, ly: number, vx: number, vy: number, strength: number) => {
      const node = trails[trailCursor];
      node.x = lx;
      node.y = ly;
      node.vx = THREE.MathUtils.clamp(vx, -3.5, 3.5);
      node.vy = THREE.MathUtils.clamp(vy, -3.5, 3.5);
      node.strength = strength;
      node.age = 0;
      trailCursor = (trailCursor + 1) % TRAIL_COUNT;
      lastEmitX = lx;
      lastEmitY = ly;
    };

    const handlePointer = (clientX: number, clientY: number, isClick: boolean) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;

      pointer.ndcX = nx;
      pointer.ndcY = ny;
      pointer.active = true;
      idleTimer = 0;

      _ndc.set(nx, ny);
      _raycaster.setFromCamera(_ndc, camera);
      if (_raycaster.ray.intersectPlane(_hitPlane, _hitWorld)) {
        _prevHitLocal.copy(_hitLocal);
        _hitLocal.copy(_hitWorld);
        letterGroup.worldToLocal(_hitLocal);

        const nearLetter = Math.abs(_hitLocal.x) < 2.35 && Math.abs(_hitLocal.y) < 2.35;
        if (pointer.hasHit) {
          pointer.velX = THREE.MathUtils.clamp((_hitLocal.x - _prevHitLocal.x) * 8.5, -6, 6);
          pointer.velY = THREE.MathUtils.clamp((_hitLocal.y - _prevHitLocal.y) * 8.5, -6, 6);
        }
        pointer.hasHit = true;

        if (nearLetter) {
          const moved = Math.hypot(_hitLocal.x - lastEmitX, _hitLocal.y - lastEmitY);
          if (isClick || moved > 0.16) {
            pushTrail(
              _hitLocal.x,
              _hitLocal.y,
              pointer.velX * 0.45,
              pointer.velY * 0.45,
              isClick ? 1.15 : 0.96
            );
          }
          if (isClick) {
            clickSpinBoost = Math.min(2.2, clickSpinBoost + 1.45);
          }
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => handlePointer(e.clientX, e.clientY, false);
    const onPointerDown = (e: PointerEvent) => handlePointer(e.clientX, e.clientY, true);
    const onPointerLeave = () => {
      pointer.active = false;
      pointer.hasHit = false;
      pointer.velX = 0;
      pointer.velY = 0;
    };

    const onScroll = () => {
      const vh = window.innerHeight || 900;
      scrollFactor = Math.min(1.1, Math.max(0, window.scrollY / (vh * 0.85)));
    };

    // Listen on the parent hero section if present so cursor tracking works seamlessly even near hero text
    const interactiveHost = container.parentElement ?? container;
    interactiveHost.addEventListener('pointermove', onPointerMove, { passive: true });
    interactiveHost.addEventListener('pointerdown', onPointerDown);
    interactiveHost.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      sharedUniforms.uViewportHeight.value = h * renderer.getPixelRatio();
      updateStagePlacement(w, h);
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function animate() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      if (isVisible) {
        if (!prefersReduced) {
          sharedUniforms.uTime.value = elapsed;

          idleTimer += dt;
          if (idleTimer > 7.5 && !waveActive) {
            idleTimer = 0;
            waveActive = true;
            waveDirection = waveDirection === 1 ? -1 : 1;
            waveFront = waveDirection === 1 ? -2.35 : 2.35;
          }

          if (waveActive) {
            waveFront += waveDirection * dt * 1.95;
            if ((waveDirection === 1 && waveFront > 2.55) || (waveDirection === -1 && waveFront < -2.55)) {
              waveActive = false;
            }
          }

          const maxTrailEnergy = decayPeelTrails(trails, dt, 1.55);

          for (let i = 0; i < TRAIL_COUNT; i++) {
            const tr = trails[i];
            trailUniformVec4s[i].set(tr.x, tr.y, tr.strength, tr.age);
            trailUniformDirs[i].set(tr.vx, tr.vy);
          }

          sharedUniforms.uWaveFront.value = waveFront;
          sharedUniforms.uWaveActive.value = waveActive ? 1.0 : 0.0;
          sharedUniforms.uWaveDir.value = waveDirection;

          // Dynamic cyan bounce illumination cast onto the foreground volcanic rock cliff
          const waveGlow = waveActive ? Math.max(0, 1 - Math.abs(waveFront) * 0.45) : 0;
          const totalGlow = Math.max(maxTrailEnergy, waveGlow);
          coreBounceLight.intensity = 0.7 + totalGlow * 7.8;

          // Smooth sculptural 3D tilt responding to sweep velocity & scroll
          clickSpinBoost = THREE.MathUtils.damp(clickSpinBoost, 0, 2.8, dt);
          const targetRotY =
            (pointer.active ? pointer.ndcX * 0.34 + pointer.velX * 0.03 : Math.sin(elapsed * 0.48) * 0.11) -
            0.16 +
            scrollFactor * 0.48 +
            clickSpinBoost * 0.28;
          const targetRotX =
            (pointer.active ? -pointer.ndcY * 0.24 - pointer.velY * 0.025 : Math.cos(elapsed * 0.38) * 0.05) +
            0.04 +
            scrollFactor * 0.2;

          letterGroup.rotation.y = THREE.MathUtils.damp(letterGroup.rotation.y, targetRotY, 4.0, dt);
          letterGroup.rotation.x = THREE.MathUtils.damp(letterGroup.rotation.x, targetRotX, 4.0, dt);
          letterGroup.position.y = 0.08 + Math.sin(elapsed * 1.05) * 0.055 - scrollFactor * 0.22;

          basaltCliff.rotation.y = THREE.MathUtils.damp(
            basaltCliff.rotation.y,
            0.22 + (pointer.active ? pointer.ndcX * 0.05 : 0),
            3.0,
            dt
          );

          pointer.velX *= 0.84;
          pointer.velY *= 0.84;
        }

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        frameId = requestAnimationFrame(animate);
      }
    }

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      io.disconnect();
      interactiveHost.removeEventListener('pointermove', onPointerMove);
      interactiveHost.removeEventListener('pointerdown', onPointerDown);
      interactiveHost.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
        }
      });
      coreShaderMat.dispose();
      outerPebbleMat.dispose();
      starMat.dispose();
      rockBumpTex.dispose();
      duskTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      data-monogram-letter={letter}
      aria-label={`Interactive 3D pebble-shell monogram ${letter} — sweep cursor or click to peel away velvet pebbles and reveal the glowing icy-cyan core`}
      className={`select-none cursor-crosshair ${className}`}
    />
  );
}
