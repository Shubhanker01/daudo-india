'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const STAR_VERTEX_SHADER = `
  attribute float aTrack;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSize;
  attribute float aOpacity;
  uniform float uTime;
  uniform float uHalfWidth;
  uniform float uHalfHeight;
  uniform float uDepth;
  uniform float uPixelRatio;
  uniform float uAspect;
  uniform float uPointerActive;
  uniform vec2 uPointer;
  varying float vOpacity;

  void main() {
    float startY = max(0.0, -aTrack);
    float endY = min(1.0, 1.0 - aTrack);
    float progress = fract(aPhase + uTime * aSpeed);
    float y = mix(startY - 0.08, endY + 0.08, progress);
    float x = y + aTrack;

    vec2 pointerDelta = vec2((x - uPointer.x) * uAspect, y - uPointer.y);
    float pointerDistance = length(pointerDelta);
    float pointerInfluence =
      (1.0 - smoothstep(0.0, 0.16, pointerDistance)) * uPointerActive;
    vec2 escapeDirection = pointerDistance > 0.001
      ? pointerDelta / pointerDistance
      : vec2(cos(aPhase * 6.28318), sin(aPhase * 6.28318));
    vec2 scatter =
      escapeDirection * pointerInfluence * 0.11 +
      vec2(
        sin(uTime * 7.0 + aPhase * 23.0),
        cos(uTime * 6.0 + aPhase * 19.0)
      ) * pointerInfluence * 0.025;
    x += scatter.x / uAspect;
    y += scatter.y;

    vec3 cameraPosition = vec3(
      (x * 2.0 - 1.0) * uHalfWidth,
      (1.0 - y * 2.0) * uHalfHeight,
      -uDepth
    );
    vec4 viewPosition = modelViewMatrix * vec4(cameraPosition, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = aSize * uPixelRatio * (uDepth / -viewPosition.z);
    vOpacity =
      smoothstep(0.0, 0.08, progress) *
      (1.0 - smoothstep(0.92, 1.0, progress)) *
      aOpacity;
  }
`;

const STAR_FRAGMENT_SHADER = `
  varying float vOpacity;

  void main() {
    vec2 point = gl_PointCoord * 2.0 - 1.0;
    float along = (point.x + point.y) * 0.7071;
    float across = abs(point.x - point.y) * 0.7071;
    float trail =
      smoothstep(-1.0, -0.7, along) *
      (1.0 - smoothstep(-0.1, 0.65, along)) *
      exp(-across * 9.0);
    float head =
      exp(-pow((along - 0.78) * 7.0, 2.0)) *
      exp(-across * 18.0);
    float alpha = (trail * 0.55 + head) * vOpacity;

    if (alpha < 0.015) discard;

    gl_FragColor = vec4(vec3(1.0), alpha);
  }
`;

export function ContourMeshBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020617, 0.032);

    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    );
    camera.position.set(0, 7.5, 17);
    scene.add(camera);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const terrainGeo = new THREE.PlaneGeometry(56, 56, 72, 72);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const baseCoords = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      baseCoords[i * 2] = posAttr.getX(i);
      baseCoords[i * 2 + 1] = posAttr.getZ(i);
    }

    const terrainMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.y = -2.2;
    scene.add(terrainMesh);

    const particleCount = 110;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 44;
      particlePositions[i * 3 + 1] = Math.random() * 6 - 1;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xf8fafc,
      size: 0.09,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const starCount = Math.min(
      220,
      Math.max(90, Math.round((container.clientWidth * container.clientHeight) / 6000))
    );
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(starCount * 3), 3));

    const tracks = new Float32Array(starCount);
    const phases = new Float32Array(starCount);
    const speeds = new Float32Array(starCount);
    const sizes = new Float32Array(starCount);
    const opacities = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      tracks[i] = Math.random() * 2 - 1;
      phases[i] = Math.random();
      speeds[i] = 0.07 + Math.random() * 0.09;
      sizes[i] = 15 + Math.random() * 19;
      opacities[i] = 0.28 + Math.random() * 0.48;
    }
    starGeometry.setAttribute('aTrack', new THREE.BufferAttribute(tracks, 1));
    starGeometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    starGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    starGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    starGeometry.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1));

    const starDepth = 23;
    const starHalfHeight = starDepth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const starMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uHalfWidth: { value: starHalfHeight * camera.aspect },
        uHalfHeight: { value: starHalfHeight },
        uDepth: { value: starDepth },
        uPixelRatio: { value: pixelRatio },
        uAspect: { value: camera.aspect },
        uPointerActive: { value: 0 },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      },
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeometry, starMaterial);
    stars.frustumCulled = false;
    stars.renderOrder = 10;
    camera.add(stars);

    let scrollProgress = 0;
    let targetMouseX = 0;
    let currentMouseX = 0;

    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleMouseMove = (event: MouseEvent) => {
      targetMouseX = (event.clientX / window.innerWidth - 0.5) * 1.6;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const handleResize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      starMaterial.uniforms.uHalfWidth.value =
        starMaterial.uniforms.uHalfHeight.value * camera.aspect;
      starMaterial.uniforms.uAspect.value = camera.aspect;
    };
    window.addEventListener('resize', handleResize);

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      starMaterial.uniforms.uPointer.value.set(
        event.clientX / window.innerWidth,
        event.clientY / window.innerHeight
      );
      starMaterial.uniforms.uPointerActive.value = 1;
    };
    const handlePointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) starMaterial.uniforms.uPointerActive.value = 0;
    };
    if (!prefersReducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerout', handlePointerOut);
    }

    const computeElevation = (x: number, z: number, time: number, amplitudeScale: number) => {
      const primaryRidge =
        Math.sin(x * 0.16 + time * 0.35) * Math.cos(z * 0.14 - time * 0.25) * 2.1;
      const secondaryUndulation = Math.sin((x + z) * 0.28 + time * 0.4) * 0.75;
      const microDetail = Math.cos(x * 0.55 - z * 0.45) * 0.25;
      return (primaryRidge + secondaryUndulation + microDetail) * amplitudeScale;
    };

    let rafId = 0;
    const startTime = performance.now();

    const renderScene = (elapsedSeconds: number) => {
      const amplitudeScale = 1 - scrollProgress * 0.35;

      for (let i = 0; i < posAttr.count; i++) {
        const x = baseCoords[i * 2];
        const z = baseCoords[i * 2 + 1];
        posAttr.setY(i, computeElevation(x, z, elapsedSeconds, amplitudeScale));
      }
      posAttr.needsUpdate = true;

      currentMouseX += (targetMouseX - currentMouseX) * 0.04;
      camera.position.x = currentMouseX + Math.sin(scrollProgress * Math.PI) * 2.2;
      camera.position.y = 7.5 - scrollProgress * 2.4;
      camera.position.z = 17 - scrollProgress * 3.5;
      camera.lookAt(0, -1.2, -4);

      terrainMat.opacity = 0.17 - scrollProgress * 0.05;
      particles.rotation.y = elapsedSeconds * 0.025;
      starMaterial.uniforms.uTime.value = elapsedSeconds;
      renderer.render(scene, camera);
    };

    const animate = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      renderScene((now - startTime) * 0.001);
      rafId = requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (prefersReducedMotion) return;
      if (document.hidden) {
        starMaterial.uniforms.uPointerActive.value = 0;
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (prefersReducedMotion) {
      renderScene(0);
    } else {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      terrainGeo.dispose();
      terrainMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      starGeometry.dispose();
      starMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen overflow-hidden"
    />
  );
}
