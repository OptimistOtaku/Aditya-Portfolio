'use client';
import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loadSandworm } from '@/lib/sandworm';
import { createSurfaceUniforms, deformTerrain, deformWorm, surfaceGLSL } from '@/lib/desert-surface';
import { sampleSolarDay } from '@/lib/solar.mjs';

type Props = { light: MutableRefObject<ReturnType<typeof sampleSolarDay>> };

export default function DesertWorld({ light }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = mount.current, hero = document.getElementById('home');
    if (!host || !hero) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); }
    catch { return; }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.style.display = '';
    host.appendChild(renderer.domElement);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#8e704d', 48, 115);
    const camera = new THREE.OrthographicCamera(-30, 30, 10, -10, .1, 160);
    camera.position.set(0, 12, 32); camera.lookAt(0, 0, -12);
    const ambient = new THREE.HemisphereLight('#ecd6ae', '#30271c', 1.3);
    const sun = new THREE.DirectionalLight('#ffe4b4', 2);
    sun.position.set(-25, 28, 10); scene.add(ambient, sun);
    const uniforms = createSurfaceUniforms();

    // Static geometry, GPU displacement and analytic normals: no per-frame
    // vertex uploads, CPU normal rebuilds, shadow maps or frame-skipping cap.
    const initialMobile = innerWidth < 700;
    const terrainGeo = new THREE.PlaneGeometry(120, 80, initialMobile ? 162 : 240, initialMobile ? 76 : 112);
    terrainGeo.rotateX(-Math.PI / 2); terrainGeo.translate(0, 0, -12);
    const sandMaterial = new THREE.MeshStandardMaterial({ color: '#9e784b', roughness: 1 });
    deformTerrain(sandMaterial, uniforms);
    const terrain = new THREE.Mesh(terrainGeo, sandMaterial); terrain.frustumCulled = false; scene.add(terrain);
    const assets = new AbortController();
    let worm: THREE.Group | undefined;
    const disposeWorm = (mesh: THREE.Object3D) => {
      mesh.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => material.dispose());
      });
    };
    let loadStarted = false;
    const prepareWorm = () => {
      if (reduced.matches || loadStarted) return;
      loadStarted = true;
      void loadSandworm(assets.signal).then(model => {
        if (assets.signal.aborted) { disposeWorm(model); return; }
        model.traverse(object => {
          if (!(object instanceof THREE.Mesh)) return;
          object.frustumCulled = false;
          deformWorm(object.material as THREE.Material, uniforms);
        });
        model.visible = false;
        scene.add(model);
        // Prepare the material when the asset arrives instead of on the first breach frame.
        renderer.compile(model, camera, scene);
        worm = model;
      }).catch(() => { /* Keep the landscape visible if the asset is unavailable. */ });
    };
    prepareWorm();
    reduced.addEventListener('change', prepareWorm);

    const count = initialMobile ? 98 : 208;
    const seeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 3; j++) {
        const hash = Math.sin((i + 1) * 127.1 + j * 311.7) * 43758.5453;
        seeds[i * 3 + j] = hash - Math.floor(hash);
      }
    }
    const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
    const dustUniforms = {
      ...uniforms, uTime: { value: 0 }, uMotion: { value: 0 },
      uPointScale: { value: 24 }, uDustColor: { value: new THREE.Color('#c49d69') },
    };
    const dustMaterial = new THREE.ShaderMaterial({
      uniforms: dustUniforms, transparent: true, depthWrite: false,
      vertexShader: /* glsl */ `
        ${surfaceGLSL}
        uniform float uTime;
        uniform float uMotion;
        uniform float uPointScale;
        varying float vAlpha;
        void main() {
          float age = fract(position.z + uTime * (0.21 + position.x * 0.07));
          // Let grains fall away from the shell and linger over the wake.
          float x = uHeadX + (0.9 - position.x * 18.0 - age * (2.5 + uMotion)) * uScale;
          float side = position.y < 0.5 ? -1.0 : 1.0;
          float z = pathZ(x) + side * uScale * (0.7 + age * (3.0 + position.y * 2.0));
          float centerY = wormCenter(x).y - duneHeight(vec2(x, pathZ(x)));
          float aboveSand = smoothstep(-0.8, 1.5, centerY);
          float cascade = max(0.0, centerY + 1.2 * uScale) * aboveSand * (1.0 - age * age);
          float crossing = 1.0 - smoothstep(0.3, 2.3, abs(centerY));
          float y = sandHeight(vec2(x, z)) + 0.1 + cascade
            + sin(age * 3.14159265) * (0.28 + crossing * 2.8 * uScale + uMotion * 0.45);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, z, 1.0);
          gl_PointSize = uPointScale * (position.y < 0.27 ? 0.09 : 0.8 + age * 1.4) * (0.7 + position.x * 0.7);
          vAlpha = sin(age * 3.14159265) * uWake * (0.025 + crossing * 0.34 + aboveSand * 0.095 + uMotion * 0.055);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uDustColor;
        varying float vAlpha;
        void main() {
          vec2 p = gl_PointCoord - 0.5;
          float distance2 = dot(p, p);
          float alpha = exp(-distance2 * 16.0) * (1.0 - smoothstep(0.17, 0.25, distance2)) * vAlpha;
          gl_FragColor = vec4(uDustColor, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const dust = new THREE.Points(dustGeo, dustMaterial); dust.frustumCulled = false; scene.add(dust);

    gsap.registerPlugin(ScrollTrigger);
    const driver = { progress: 0 };
    const scroll = gsap.to(driver, {
      progress: 1, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: () => `+=${hero.offsetHeight * .62}`, scrub: .2 },
    });
    let frame = 0, lastTime = performance.now(), lastLight: Props["light"]["current"] | undefined, previousProgress = 0, motion = 0;
    let failed = false, visible = true, halfWidth = 30;
    const resize = () => {
      const width = host.clientWidth, height = host.clientHeight;
      if (!width || !height) return;
      lastLight = undefined;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25, Math.sqrt(1_100_000 / (width * height))));
      renderer.setSize(width, height, false);
      halfWidth = 10 * width / height;
      camera.left = -halfWidth; camera.right = halfWidth; camera.updateProjectionMatrix();
      uniforms.uScale.value = THREE.MathUtils.clamp(halfWidth / 13, .6, 1.06);
      uniforms.uCrest.value = Math.min(halfWidth * .32, 10);
      uniforms.uBreachSpan.value = THREE.MathUtils.clamp(halfWidth * .55, 5.5, 12);
      dustUniforms.uPointScale.value = Math.min(44, height / 14 * renderer.getPixelRatio());
    };
    const setRGB = (color: THREE.Color, values: number[]) => color.setRGB(values[0] / 255, values[1] / 255, values[2] / 255, THREE.SRGBColorSpace);
    const rgb = new THREE.Color();
    function draw(now: number) {
      frame = 0;
      if (document.hidden || !visible || failed) return;
      frame = requestAnimationFrame(draw);
      const delta = Math.min((now - lastTime) / 1000, .05); lastTime = now;

      const progress = reduced.matches ? 0 : driver.progress;
      // The sky ticks at 10 Hz. Only animate at display rate during motion or airborne dust.
      if (lastLight === light.current && progress === previousProgress && !dust.visible) return;
      lastLight = light.current;
      const speed = Math.min(1, Math.abs(progress - previousProgress) / Math.max(delta, .001) * 3);
      motion = THREE.MathUtils.damp(motion, speed, 4, delta); previousProgress = progress;
      const wake = THREE.MathUtils.smoothstep(progress, .015, .10) * (1 - THREE.MathUtils.smoothstep(progress, .88, 1));
      // Spend most of the scroll on the breach. Ease through the turn
      // toward camera, where a small lateral step covers much more depth.
      const t = progress * 2 - 1;
      const distance = uniforms.uBreachSpan.value + (t < 0 ? 8 : 24) * uniforms.uScale.value;
      const headX = uniforms.uCrest.value + t * (6 * uniforms.uScale.value +
        (distance - 6 * uniforms.uScale.value) * t * t);
      uniforms.uHeadX.value = headX;
      uniforms.uProgress.value = progress;
      uniforms.uWake.value = worm ? wake : 0;
      dustUniforms.uMotion.value = motion;
      if (!reduced.matches) dustUniforms.uTime.value += delta;
      dust.visible = !!worm && !reduced.matches && wake > .001;
      if (worm) {
        const { uCrest, uBreachSpan, uScale } = uniforms;
        worm.visible = !reduced.matches && headX > uCrest.value - uBreachSpan.value - 2
          && headX - 24 * uScale.value < uCrest.value + uBreachSpan.value + 2;
      }
      const day = light.current;
      setRGB(rgb, day.horizon); sandMaterial.color.copy(rgb).multiplyScalar(.72);
      scene.fog!.color.copy(rgb).multiplyScalar(.6);
      setRGB(sun.color, day.sun); sun.intensity = .12 + day.light * .7 * day.sunVisibility;
      setRGB(ambient.color, day.sun); ambient.intensity = .65 + day.light * .4;
      sun.position.x = (day.x - 50) * .7;
      dustUniforms.uDustColor.value.copy(sandMaterial.color).multiplyScalar(1.65);
      renderer.render(scene, camera);
    }
    const resume = () => { lastTime = performance.now(); if (!document.hidden && visible && !frame && !failed) frame = requestAnimationFrame(draw); };
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; resume(); }); observer.observe(host);
    const sizeObserver = new ResizeObserver(resize); sizeObserver.observe(host);
    const loss = (event: Event) => { event.preventDefault(); failed = true; host.style.display = 'none'; };
    renderer.domElement.addEventListener('webglcontextlost', loss);
    document.addEventListener('visibilitychange', resume);
    resize(); frame = requestAnimationFrame(draw);
    return () => {
      failed = true; assets.abort(); cancelAnimationFrame(frame); observer.disconnect(); sizeObserver.disconnect();
      scroll.scrollTrigger?.kill(); scroll.kill();
      reduced.removeEventListener('change', prepareWorm);
      document.removeEventListener('visibilitychange', resume);
      renderer.domElement.removeEventListener('webglcontextlost', loss);
      const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          geometries.add(object.geometry);
          (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => materials.add(material));
        }
      });
      geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose());
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [light]);
  return <div className="desert-sandworm" ref={mount} aria-hidden="true"/>;
}
