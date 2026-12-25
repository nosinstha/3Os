import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export function createGalaxyScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const sun = new THREE.DirectionalLight(0xffffff, 2.5);
  sun.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(0xa855f7, 5);
  rim.position.set(-4, 2, -3);
  const model = new THREE.Group();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2e1065, 2), sun, rim, model);

  let disposed = false;
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load("/models/player.glb", (gltf) => {
    if (disposed) return;
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const scale = 3.6 / Math.max(size.x, size.y, size.z);
    gltf.scene.scale.setScalar(scale);
    gltf.scene.position.copy(box.getCenter(new THREE.Vector3())).multiplyScalar(-scale);
    model.add(gltf.scene);
  }, undefined, (error) => console.error("Model failed to load", error));

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dragX = null;
  let spin = 0;
  const down = (e) => (dragX = e.clientX);
  const up = () => (dragX = null);
  const move = (e) => {
    if (dragX === null) return;
    spin += (e.clientX - dragX) * 0.01;
    dragX = e.clientX;
  };
  canvas.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);

  let width = 0;
  let height = 0;

  const render = (now) => {
    const t = still ? 0 : now / 1000;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const distance = 6 / Math.min(camera.aspect, 1);
    camera.position.set(0, distance * 0.4, distance);
    camera.lookAt(0, -0.55, 0);
    model.rotation.y = spin + Math.sin(t * 0.4) * 0.35;
    model.position.y = Math.sin(t * 1.2) * 0.12;
    renderer.render(scene, camera);
  };

  const observer = new IntersectionObserver(([entry]) => {
    renderer.setAnimationLoop(entry.isIntersecting ? render : null);
  });
  observer.observe(canvas);

  return () => {
    disposed = true;
    observer.disconnect();
    renderer.setAnimationLoop(null);
    canvas.removeEventListener("pointerdown", down);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    renderer.dispose();
  };
}