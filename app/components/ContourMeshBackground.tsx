'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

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

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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
      color: 0xfdba74,
      size: 0.09,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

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
    };
    window.addEventListener('resize', handleResize);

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
      renderer.render(scene, camera);
    };

    const animate = (now: number) => {
      if (!document.hidden) renderScene((now - startTime) * 0.001);
      rafId = requestAnimationFrame(animate);
    };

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
      terrainGeo.dispose();
      terrainMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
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
