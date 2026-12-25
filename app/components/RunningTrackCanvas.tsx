'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function RunningTrackCanvas() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
            45,
            container.clientWidth / container.clientHeight,
            0.1,
            100
        );
        camera.position.set(0, 7.5, 11.5);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        const trackGroup = new THREE.Group();
        trackGroup.rotation.x = -0.15;
        scene.add(trackGroup);

        // Helper to create stadium-oval geometry (straightaways + semicircular curves)
        const createStadiumCurve = (straightLen: number, radius: number, yOffset = 0) => {
            const pts: THREE.Vector3[] = [];
            const segments = 120;
            const halfS = straightLen / 2;

            for (let i = 0; i <= segments; i++) {
                const t = (i / segments) * Math.PI * 2;
                let x = 0;
                let z = 0;
                if (t < Math.PI / 2) {
                    const a = t * 2 - Math.PI / 2;
                    x = halfS + Math.cos(a) * radius;
                    z = Math.sin(a) * radius;
                } else if (t < Math.PI) {
                    const u = (t - Math.PI / 2) / (Math.PI / 2);
                    x = halfS - u * straightLen;
                    z = radius;
                } else if (t < (3 * Math.PI) / 2) {
                    const a = (t - Math.PI) * 2 + Math.PI / 2;
                    x = -halfS + Math.cos(a) * radius;
                    z = Math.sin(a) * radius;
                } else {
                    const u = (t - (3 * Math.PI) / 2) / (Math.PI / 2);
                    x = -halfS + u * straightLen;
                    z = -radius;
                }
                pts.push(new THREE.Vector3(x, yOffset, z));
            }
            return new THREE.CatmullRomCurve3(pts, true);
        };

        // 6 concentric stadium lanes representing 1600m -> 42.2K
        const laneColors = [0xf97316, 0xfb923c, 0x38bdf8, 0x34d399, 0xa78bfa, 0xf43f5e];
        const curves: THREE.CatmullRomCurve3[] = [];

        laneColors.forEach((color, idx) => {
            const radius = 2.1 + idx * 0.48;
            const curve = createStadiumCurve(4.4, radius, idx * 0.04);
            curves.push(curve);

            const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(160));
            const material = new THREE.LineBasicMaterial({
                color,
                transparent: true,
                opacity: idx === 0 ? 0.9 : 0.45,
            });
            const laneLine = new THREE.LineLoop(geometry, material);
            trackGroup.add(laneLine);
        });

        // Helper to build a stylized articulated 3D runner
        const createRunner = () => {
            const group = new THREE.Group();
            const bodyMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
            const accentMat = new THREE.MeshBasicMaterial({ color: 0xfdba74 });

            // Tilted torso root so the runner leans naturally forward
            const bodyPivot = new THREE.Group();
            bodyPivot.rotation.x = 0.28;
            group.add(bodyPivot);

            // Head
            const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), accentMat);
            head.position.y = 1.08;
            bodyPivot.add(head);

            // Torso
            const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.34, 6, 12), bodyMat);
            torso.position.y = 0.72;
            bodyPivot.add(torso);

            // Limbs helper (shoulder/hip pivot -> upper -> knee/elbow pivot -> lower)
            const createLimb = (
                upperLen: number,
                lowerLen: number,
                radius: number,
                material: THREE.MeshBasicMaterial
            ) => {
                const hipOrShoulder = new THREE.Group();
                const upper = new THREE.Mesh(
                    new THREE.CapsuleGeometry(radius, upperLen, 4, 8),
                    material
                );
                upper.position.y = -upperLen / 2;
                hipOrShoulder.add(upper);

                const joint = new THREE.Group();
                joint.position.y = -upperLen;
                const lower = new THREE.Mesh(
                    new THREE.CapsuleGeometry(radius * 0.85, lowerLen, 4, 8),
                    material
                );
                lower.position.y = -lowerLen / 2;
                joint.add(lower);
                hipOrShoulder.add(joint);

                return { root: hipOrShoulder, joint };
            };

            const leftArm = createLimb(0.22, 0.2, 0.04, accentMat);
            leftArm.root.position.set(-0.15, 0.86, 0);
            bodyPivot.add(leftArm.root);

            const rightArm = createLimb(0.22, 0.2, 0.04, accentMat);
            rightArm.root.position.set(0.15, 0.86, 0);
            bodyPivot.add(rightArm.root);

            const leftLeg = createLimb(0.28, 0.26, 0.052, bodyMat);
            leftLeg.root.position.set(-0.08, 0.5, 0);
            bodyPivot.add(leftLeg.root);

            const rightLeg = createLimb(0.28, 0.26, 0.052, bodyMat);
            rightLeg.root.position.set(0.08, 0.5, 0);
            bodyPivot.add(rightLeg.root);

            return { group, bodyPivot, leftArm, rightArm, leftLeg, rightLeg };
        };

        // Single runner running along the inner lane
        const runner = createRunner();
        const runnerCurve = curves[0];
        let runnerProgress = 0;
        const runnerSpeed = 0.0022;
        let stridePhase = 0;
        trackGroup.add(runner.group);

        // Subtle glowing trail dot on ground under the runner
        const shadowGeo = new THREE.RingGeometry(0.12, 0.24, 24);
        const shadowMat = new THREE.MeshBasicMaterial({
            color: 0xf97316,
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide,
        });
        const runnerShadow = new THREE.Mesh(shadowGeo, shadowMat);
        runnerShadow.rotation.x = -Math.PI / 2;
        trackGroup.add(runnerShadow);

        // Subtle ambient particle field
        const particleCount = 140;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 22;
            positions[i + 1] = (Math.random() - 0.5) * 8;
            positions[i + 2] = (Math.random() - 0.5) * 18;
        }
        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const particles = new THREE.Points(
            particleGeo,
            new THREE.PointsMaterial({ color: 0xfdba74, size: 0.06, transparent: true, opacity: 0.5 })
        );
        scene.add(particles);

        let mouseX = 0;
        let mouseY = 0;
        const onMouseMove = (e: MouseEvent) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 0.3;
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
        const animate = () => {
            frameId = requestAnimationFrame(animate);

            runnerProgress = (runnerProgress + runnerSpeed) % 1;
            stridePhase += 0.27;

            const pos = runnerCurve.getPointAt(runnerProgress);
            const tangent = runnerCurve.getTangentAt(runnerProgress);

            // Position runner and orient along track direction in local trackGroup space
            runner.group.position.copy(pos);
            runner.group.rotation.y = Math.atan2(tangent.x, tangent.z);

            // Ground ring marker stays flat on the lane beneath the runner
            runnerShadow.position.set(pos.x, pos.y + 0.02, pos.z);

            // Running stride bounce, wider leg drive, and higher tucked arm angle
            const swing = Math.sin(stridePhase);
            runner.bodyPivot.position.y = Math.abs(Math.cos(stridePhase)) * 0.15;

            runner.leftLeg.root.rotation.x = -swing * 1.05;
            runner.leftLeg.joint.rotation.x = Math.max(0, swing * 1.15) + 0.2;

            runner.rightLeg.root.rotation.x = swing * 1.05;
            runner.rightLeg.joint.rotation.x = Math.max(0, -swing * 1.15) + 0.2;

            runner.leftArm.root.rotation.x = swing * 0.95 - 0.15;
            runner.leftArm.joint.rotation.x = -1.35 - Math.max(0, swing * 0.3);

            runner.rightArm.root.rotation.x = -swing * 0.95 - 0.15;
            runner.rightArm.joint.rotation.x = -1.35 - Math.max(0, -swing * 0.3);

            trackGroup.rotation.y += (mouseX - trackGroup.rotation.y) * 0.05;
            trackGroup.rotation.x += (-0.15 + mouseY - trackGroup.rotation.x) * 0.05;
            particles.rotation.y += 0.0008;

            renderer.render(scene, camera);
        };
        animate();

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('resize', onResize);
            renderer.dispose();
            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, []);

    return <div ref={containerRef} className="absolute inset-0 -z-10 h-full w-full" />;
}