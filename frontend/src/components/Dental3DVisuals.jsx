import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';

/**
 * Builds a watertight, organic, studio-quality 3D molar tooth using MarchingCubes metaballs:
 * - 4 rounded occlusal cusps with a natural central fossa
 * - Smooth cervical waist
 * - 2 thick, rounded, gracefully tapering roots with a clean arch gap (zero stretched web)
 */
function createMolarGeometry() {
  const resolution = 56;
  const dummyMat = new THREE.MeshBasicMaterial();
  const mc = new MarchingCubes(resolution, dummyMat, false, false, 60000);
  mc.isolation = 80;
  mc.reset();

  const add = (x, y, z, strength, subtract = 12) => {
    // MarchingCubes coordinates are in [0, 1]
    mc.addBall(0.5 + x * 0.34, 0.52 + y * 0.34, 0.5 + z * 0.34, strength, subtract);
  };

  // 4 rounded crown cusps (upper molar)
  add(-0.27,  0.34,  0.22, 0.52, 12);
  add( 0.27,  0.34,  0.22, 0.52, 12);
  add(-0.27,  0.34, -0.22, 0.52, 12);
  add( 0.27,  0.34, -0.22, 0.52, 12);

  // Mid-crown & cervical body
  add(-0.18,  0.12,  0.0,  0.54, 12);
  add( 0.18,  0.12,  0.0,  0.54, 12);
  add( 0.0,   0.04,  0.0,  0.46, 12);

  // Left root (curved & tapering smoothly)
  add(-0.30, -0.18,  0.0,  0.34, 12);
  add(-0.35, -0.40,  0.0,  0.26, 12);
  add(-0.37, -0.62,  0.0,  0.19, 12);
  add(-0.35, -0.80,  0.0,  0.13, 12);

  // Right root (curved & tapering smoothly)
  add( 0.30, -0.18,  0.0,  0.34, 12);
  add( 0.35, -0.40,  0.0,  0.26, 12);
  add( 0.37, -0.62,  0.0,  0.19, 12);
  add( 0.35, -0.80,  0.0,  0.13, 12);

  mc.update();

  // Extract clean BufferGeometry scaled to unit size
  const geo = mc.geometry.clone();
  // Trim unused buffer vertices
  const count = mc.count;
  if (count > 0) {
    const posAttr = geo.getAttribute('position');
    const normAttr = geo.getAttribute('normal');
    const trimmedPos = new Float32Array(posAttr.array.buffer, 0, count * 3).slice();
    const trimmedNorm = new Float32Array(normAttr.array.buffer, 0, count * 3).slice();
    const cleanGeo = new THREE.BufferGeometry();
    cleanGeo.setAttribute('position', new THREE.BufferAttribute(trimmedPos, 3));
    cleanGeo.setAttribute('normal', new THREE.BufferAttribute(trimmedNorm, 3));
    cleanGeo.scale(1.85, 2.05, 1.85);
    cleanGeo.center();
    dummyMat.dispose();
    geo.dispose();
    return cleanGeo;
  }

  dummyMat.dispose();
  return geo;
}

/**
 * 1. Hero 3D Molar Tooth + Orbital Halo Ring (Scroll-Linked)
 */
export function HeroTooth3D({ scrollProgress = 0 }) {
  const mountRef = useRef(null);
  const groupRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 5.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(3.5, 5, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.1);
    fillLight.position.set(-4, 1, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.25);
    rimLight.position.set(0, 3, -4);
    scene.add(rimLight);

    const group = new THREE.Group();
    groupRef.current = group;

    // Sculpted Tooth
    const toothGeo = createMolarGeometry();
    const toothMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      reflectivity: 0.85,
    });
    const toothMesh = new THREE.Mesh(toothGeo, toothMat);
    toothMesh.scale.set(1.08, 1.08, 1.08);
    toothMesh.position.y = 0.08;
    group.add(toothMesh);

    // Translucent orbital ring
    const ringGeo = new THREE.TorusGeometry(1.75, 0.022, 24, 128);
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.72,
      roughness: 0.1,
      metalness: 0.1,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.42;
    ringMesh.rotation.y = -0.18;
    ringMesh.position.y = 0.12;
    group.add(ringMesh);

    group.rotation.y = -0.25;
    group.rotation.x = 0.08;
    scene.add(group);

    let animId;
    const render = () => {
      renderer.render(scene, camera);
    };
    render();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 460;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      render();
    };
    window.addEventListener('resize', handleResize);

    // Store render function for scroll updates
    group.userData.render = render;

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      toothGeo.dispose();
      toothMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Gentle scroll-linked rotation and position
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    group.rotation.y = -0.25 + scrollProgress * 0.55;
    group.rotation.x = 0.08 - scrollProgress * 0.14;
    group.position.y = -scrollProgress * 0.22;
    if (group.userData.render) group.userData.render();
  }, [scrollProgress]);

  return (
    <div
      ref={mountRef}
      aria-label="3D dental tooth centerpiece"
      style={{
        width: '100%',
        height: '440px',
        maxWidth: '460px',
        margin: '0 auto',
      }}
    />
  );
}

/**
 * 2. Step 2 — 3D Wireframe Tooth Mesh inside Optical Scan Brackets
 */
export function MeshTooth3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 200;
    const height = container.clientHeight || 190;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 4.9);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const toothGeo = createMolarGeometry();

    // Soft translucent inner core
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xeff6ff,
      transparent: true,
      opacity: 0.72,
    });
    const coreMesh = new THREE.Mesh(toothGeo, coreMat);
    scene.add(coreMesh);

    // Crisp blue wireframe overlay
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const wireMesh = new THREE.Mesh(toothGeo, wireMat);
    wireMesh.scale.set(1.005, 1.005, 1.005);
    scene.add(wireMesh);

    scene.rotation.y = 0.28;
    scene.rotation.x = 0.1;

    renderer.render(scene, camera);

    return () => {
      toothGeo.dispose();
      coreMat.dispose();
      wireMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} style={{ width: '190px', height: '180px' }} />;
}

/**
 * 3. Section 05 — 3D Blue Security Shield with Padlock & Pedestal
 */
export function PrivacyShield3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 300;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbfdbfe, 1.0);
    fillLight.position.set(-4, 2, 3);
    scene.add(fillLight);

    const group = new THREE.Group();

    // Shield shape
    const shape = new THREE.Shape();
    shape.moveTo(0, 1.25);
    shape.quadraticCurveTo(0.65, 1.22, 1.05, 0.98);
    shape.quadraticCurveTo(1.08, -0.25, 0, -1.25);
    shape.quadraticCurveTo(-1.08, -0.25, -1.05, 0.98);
    shape.quadraticCurveTo(-0.65, 1.22, 0, 1.25);

    const shieldGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.08,
      bevelSegments: 8,
    });
    shieldGeo.center();

    const shieldMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8,
      roughness: 0.2,
      metalness: 0.12,
      clearcoat: 0.8,
      clearcoatRoughness: 0.15,
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldMesh.position.y = 0.22;
    group.add(shieldMesh);

    // White padlock body
    const lockBodyGeo = new THREE.BoxGeometry(0.62, 0.52, 0.2);
    const lockMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.18,
      clearcoat: 0.6,
    });
    const lockBody = new THREE.Mesh(lockBodyGeo, lockMat);
    lockBody.position.set(0, 0.08, 0.24);
    group.add(lockBody);

    // White padlock shackle
    const shackleGeo = new THREE.TorusGeometry(0.2, 0.055, 16, 48, Math.PI);
    const shackle = new THREE.Mesh(shackleGeo, lockMat);
    shackle.position.set(0, 0.34, 0.24);
    group.add(shackle);

    // Keyhole (dark navy)
    const holeGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.22, 16);
    const holeMat = new THREE.MeshBasicMaterial({ color: 0x0c1a2d });
    const hole = new THREE.Mesh(holeGeo, holeMat);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(0, 0.08, 0.25);
    group.add(hole);

    // Pedestal disc
    const pedGeo = new THREE.CylinderGeometry(1.15, 1.25, 0.22, 64);
    const pedMat = new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      roughness: 0.35,
    });
    const ped = new THREE.Mesh(pedGeo, pedMat);
    ped.position.set(0, -1.22, 0);
    group.add(ped);

    // Orbital glass rings
    const ringGeo = new THREE.TorusGeometry(1.62, 0.02, 16, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI * 0.44;
    ring1.rotation.y = 0.25;
    ring1.position.y = 0.08;
    group.add(ring1);

    group.rotation.y = 0.24;
    scene.add(group);
    renderer.render(scene, camera);

    return () => {
      shieldGeo.dispose();
      shieldMat.dispose();
      lockBodyGeo.dispose();
      lockMat.dispose();
      shackleGeo.dispose();
      holeGeo.dispose();
      holeMat.dispose();
      pedGeo.dispose();
      pedMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="3D privacy shield with padlock"
      style={{ width: '320px', height: '300px', margin: '0 auto' }}
    />
  );
}

/**
 * 4. Bottom Banner — Clean Porcelain Tooth on Dark Navy
 */
export function FooterTooth3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = 200;
    const height = 200;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 4.9);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.position.set(3, 4, 4);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x93c5fd, 1.1);
    rim.position.set(-3, 2, -3);
    scene.add(rim);

    const toothGeo = createMolarGeometry();
    const toothMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.18,
      clearcoat: 0.85,
    });
    const mesh = new THREE.Mesh(toothGeo, toothMat);
    mesh.rotation.y = -0.3;
    scene.add(mesh);

    renderer.render(scene, camera);

    return () => {
      toothGeo.dispose();
      toothMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} style={{ width: '200px', height: '200px' }} />;
}
