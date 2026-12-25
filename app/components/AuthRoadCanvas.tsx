'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function AuthRoadCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020617, 0.032);

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    );
    camera.position.set(0, 2.6, 8);
    camera.lookAt(0, 0.4, -20);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 3D Ground / Grass Terrain Grid
    const groundGeo = new THREE.PlaneGeometry(80, 90, 40, 45);
    groundGeo.rotateX(-Math.PI / 2);

    // Subtle rolling terrain elevation on the sides, flat along the center road
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const distFromRoad = Math.max(0, Math.abs(x) - 3.2);
      const hill =
        Math.sin(x * 0.25) * Math.cos(z * 0.18) * 0.55 * Math.min(1, distFromRoad / 6);
      posAttr.setY(i, hill - 0.05);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.z = -30;
    worldGroup.add(groundMesh);

    // Road surface
    const roadGeo = new THREE.PlaneGeometry(5.2, 90);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMat = new THREE.MeshBasicMaterial({
      color: 0x090d16,
      transparent: true,
      opacity: 0.92,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.position.set(0, 0.01, -30);
    worldGroup.add(roadMesh);

    // Glowing road edge lines
    const edgeGeo = new THREE.PlaneGeometry(0.08, 90);
    edgeGeo.rotateX(-Math.PI / 2);
    const edgeMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.75,
    });

    const leftEdge = new THREE.Mesh(edgeGeo, edgeMat);
    leftEdge.position.set(-2.5, 0.02, -30);
    worldGroup.add(leftEdge);

    const rightEdge = new THREE.Mesh(edgeGeo, edgeMat);
    rightEdge.position.set(2.5, 0.02, -30);
    worldGroup.add(rightEdge);

    // Animated center dashed lane markings
    const dashGeo = new THREE.PlaneGeometry(0.12, 2.2);
    dashGeo.rotateX(-Math.PI / 2);
    const dashMat = new THREE.MeshBasicMaterial({
      color: 0xfdba74,
      transparent: true,
      opacity: 0.85,
    });

    const dashCount = 16;
    const dashSpacing = 5.5;
    const dashes: THREE.Mesh[] = [];
    for (let i = 0; i < dashCount; i++) {
      const dash = new THREE.Mesh(dashGeo, dashMat);
      dash.position.set(0, 0.025, 10 - i * dashSpacing);
      worldGroup.add(dash);
      dashes.push(dash);
    }

    // Subtle roadside distance posts
    const postGeo = new THREE.BoxGeometry(0.08, 0.45, 0.08);
    const postMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.6,
    });
    const posts: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const side = i % 2 === 0 ? -3.1 : 3.1;
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(side, 0.22, 8 - i * 7);
      worldGroup.add(post);
      posts.push(post);
    }

    // Horizon glow disc
    const sunGeo = new THREE.CircleGeometry(6, 32);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.14,
    });
    const horizonGlow = new THREE.Mesh(sunGeo, sunMat);
    horizonGlow.position.set(0, 2.5, -68);
    scene.add(horizonGlow);

    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.8;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener('mousemove', onMouseMove);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let frameId: number;
    const totalLength = dashCount * dashSpacing;
    const postSpan = 12 * 7;

    const animate = () => {
      frameId = requestAnimationFrame(animate);

      // Scroll dashes and roadside markers toward camera
      for (const dash of dashes) {
        dash.position.z += 0.16;
        if (dash.position.z > 12) {
          dash.position.z -= totalLength;
        }
      }

      for (const post of posts) {
        post.position.z += 0.16;
        if (post.position.z > 12) {
          post.position.z -= postSpan;
        }
      }

      camera.position.x += (mouseX - camera.position.x) * 0.04;
      camera.position.y += (2.6 - mouseY - camera.position.y) * 0.04;
      camera.lookAt(0, 0.4, -20);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      groundGeo.dispose();
      groundMat.dispose();
      roadGeo.dispose();
      roadMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      dashGeo.dispose();
      dashMat.dispose();
      postGeo.dispose();
      postMat.dispose();
      sunGeo.dispose();
      sunMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0 -z-10 h-full w-full" />;
}
