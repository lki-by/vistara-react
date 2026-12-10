import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { YEARBOOK_BOOK_SPEC, YEARBOOK_COVERS } from "./yearbookConfig";

const INITIAL_CAMERA_POS = new THREE.Vector3(0.45, 0.2, 4.6);
const INITIAL_TARGET = new THREE.Vector3(0, 0, 0);

/**
 * Menghasilkan tekstur bump/grain halus untuk permukaan hardcover & kertas
 * secara prosedural (tanpa mengubah warna atau desain cover asli).
 */
function createHardcoverGrainTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 120 + Math.floor(Math.random() * 32);
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  return tex;
}

/**
 * Menghasilkan tekstur pinggiran tumpukan halaman buku (fore-edge / top / bottom)
 * agar ketebalan ratusan halaman terlihat realistis dari segala sudut.
 */
function createPageEdgesTexture(vertical = false) {
  const w = 256;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ebe1cd";
  ctx.fillRect(0, 0, w, h);

  const count = 90;
  for (let i = 0; i < count; i++) {
    const pos = (i / count) * (vertical ? h : w);
    const shade = 212 + Math.floor(Math.sin(i * 1.7) * 14 + Math.random() * 14);
    ctx.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 26})`;
    if (vertical) {
      ctx.fillRect(0, pos, w, 1.4);
    } else {
      ctx.fillRect(pos, 0, 1.4, h);
    }
  }

  // Sedikit bayangan lembut di tepi dalam dekat sampul
  const grad = vertical
    ? ctx.createLinearGradient(0, 0, w, 0)
    : ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(40,30,22,0.18)");
  grad.addColorStop(0.15, "rgba(40,30,22,0)");
  grad.addColorStop(0.85, "rgba(40,30,22,0)");
  grad.addColorStop(1, "rgba(40,30,22,0.18)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Menghasilkan tekstur halaman judul dalam (terlihat saat animasi buku dibuka).
 */
function createInnerTitlePageTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 512, 720);
  bg.addColorStop(0, "#f5ecd9");
  bg.addColorStop(1, "#e8dcc2");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 720);

  // Bingkai garis emas halus
  ctx.strokeStyle = "#b98d57";
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 448, 656);
  ctx.strokeStyle = "rgba(185,141,87,0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, 428, 636);

  ctx.fillStyle = "#2c2726";
  ctx.textAlign = "center";
  ctx.font = "600 18px Georgia, serif";
  ctx.fillText("VISTARA · GEN 1", 256, 210);

  ctx.font = "700 38px Georgia, serif";
  ctx.fillText("A PEAK JOURNEY", 256, 330);

  ctx.fillStyle = "#6d2d38";
  ctx.font = "italic 18px Georgia, serif";
  ctx.fillText("Our Story, Our Memories", 256, 376);

  ctx.fillStyle = "#8a683a";
  ctx.font = "600 14px Georgia, serif";
  ctx.fillText("MAZI GIA PANTA", 256, 515);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEndpaperTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#1f1a19";
  ctx.fillRect(0, 0, 512, 720);
  ctx.strokeStyle = "rgba(219,181,129,0.4)";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 456, 664);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function loadSharpTexture(url, maxAnisotropy) {
  const loader = new THREE.TextureLoader();
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 4);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function BookMesh({
  isOpening,
  hovered,
  setHovered,
  onOpenTrigger,
}) {
  const { gl } = useThree();
  const maxAniso = gl.capabilities.getMaxAnisotropy();

  const rootRef = useRef();
  const frontCoverPivotRef = useRef();
  const leaf1PivotRef = useRef();
  const leaf2PivotRef = useRef();
  const openProgress = useRef(0);
  const pointerDownPos = useRef(null);

  const spec = YEARBOOK_BOOK_SPEC;
  const pageDepth = spec.thickness - spec.boardThickness * 2;
  const pageW = spec.width - spec.overhang;
  const pageH = spec.height - spec.overhang * 2;

  const textures = useMemo(() => {
    const front = loadSharpTexture(YEARBOOK_COVERS.front, maxAniso);
    const back = loadSharpTexture(YEARBOOK_COVERS.back, maxAniso);
    const spine = loadSharpTexture(YEARBOOK_COVERS.spine, maxAniso);
    const grain = createHardcoverGrainTexture();
    const edgeVert = createPageEdgesTexture(true);
    const edgeHoriz = createPageEdgesTexture(false);
    const innerTitle = createInnerTitlePageTexture();
    const endpaper = createEndpaperTexture();
    return { front, back, spine, grain, edgeVert, edgeHoriz, innerTitle, endpaper };
  }, [maxAniso]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t && t.dispose && t.dispose());
    };
  }, [textures]);

  const materials = useMemo(() => {
    const boardEdge = new THREE.MeshStandardMaterial({
      color: spec.boardColor,
      roughness: 0.72,
      metalness: 0.08,
      bumpMap: textures.grain,
      bumpScale: 0.005,
    });

    const endpaperMat = new THREE.MeshStandardMaterial({
      map: textures.endpaper,
      roughness: 0.85,
      metalness: 0.04,
    });

    const frontFaceMat = new THREE.MeshStandardMaterial({
      map: textures.front,
      roughness: 0.56,
      metalness: 0.1,
      bumpMap: textures.grain,
      bumpScale: 0.004,
    });

    const backFaceMat = new THREE.MeshStandardMaterial({
      map: textures.back,
      roughness: 0.56,
      metalness: 0.1,
      bumpMap: textures.grain,
      bumpScale: 0.004,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: textures.spine,
      roughness: 0.62,
      metalness: 0.08,
      bumpMap: textures.grain,
      bumpScale: 0.005,
      side: THREE.DoubleSide,
    });

    const foreEdgeMat = new THREE.MeshStandardMaterial({
      map: textures.edgeHoriz,
      roughness: 0.88,
      metalness: 0.02,
    });

    const topBotEdgeMat = new THREE.MeshStandardMaterial({
      map: textures.edgeVert,
      roughness: 0.88,
      metalness: 0.02,
    });

    const innerPageMat = new THREE.MeshStandardMaterial({
      map: textures.innerTitle,
      roughness: 0.84,
      metalness: 0.02,
    });

    const creamPageMat = new THREE.MeshStandardMaterial({
      color: spec.paperColor,
      roughness: 0.88,
      metalness: 0.01,
      side: THREE.DoubleSide,
    });

    const headbandMat = new THREE.MeshStandardMaterial({
      color: "#6d2d38",
      roughness: 0.75,
      metalness: 0.08,
    });

    const goldRibbonMat = new THREE.MeshStandardMaterial({
      color: "#d4ab6a",
      roughness: 0.36,
      metalness: 0.42,
      side: THREE.DoubleSide,
    });

    return {
      frontBoard: [boardEdge, boardEdge, boardEdge, boardEdge, frontFaceMat, endpaperMat],
      backBoard: [boardEdge, boardEdge, boardEdge, boardEdge, endpaperMat, backFaceMat],
      pageBlock: [foreEdgeMat, boardEdge, topBotEdgeMat, topBotEdgeMat, innerPageMat, creamPageMat],
      spineMat,
      boardEdge,
      creamPageMat,
      headbandMat,
      goldRibbonMat,
    };
  }, [spec, textures]);

  useEffect(() => {
    return () => {
      const seen = new Set();
      Object.values(materials).forEach((entry) => {
        const list = Array.isArray(entry) ? entry : [entry];
        list.forEach((m) => {
          if (m && !seen.has(m)) {
            seen.add(m);
            m.dispose();
          }
        });
      });
    };
  }, [materials]);

  // Geometries
  const spineRadius = spec.thickness * 0.5;
  const frontPivotX = -spec.width / 2;
  const frontPivotZ = pageDepth / 2 + spec.boardThickness / 2;
  const backZ = -pageDepth / 2 - spec.boardThickness / 2;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (rootRef.current) {
      // Animasi mengambang & hover halus
      const targetY = hovered && !isOpening ? 0.09 + Math.sin(t * 2.2) * 0.025 : Math.sin(t * 1.4) * 0.03;
      const targetScale = hovered && !isOpening ? 1.03 : 1.0;
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, dt * 6);
      const s = THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, dt * 6);
      rootRef.current.scale.setScalar(s);

      // Saat idle (sebelum dibuka), beri sedikit anggukan lembut
      if (!isOpening) {
        const targetRotZ = hovered ? -0.02 : 0;
        rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, targetRotZ, dt * 5);
      }
    }

    // Animasi membuka cover fisik saat isOpening aktif
    const targetOpen = isOpening ? 1 : 0;
    openProgress.current = THREE.MathUtils.lerp(openProgress.current, targetOpen, dt * (isOpening ? 3.2 : 6));
    const p = openProgress.current;

    if (frontCoverPivotRef.current) {
      // Ease out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      frontCoverPivotRef.current.rotation.y = -eased * Math.PI * 0.84;
    }
    if (leaf1PivotRef.current) {
      const p1 = Math.max(0, (p - 0.16) / 0.84);
      const e1 = 1 - Math.pow(1 - p1, 3);
      leaf1PivotRef.current.rotation.y = -e1 * Math.PI * 0.72;
    }
    if (leaf2PivotRef.current) {
      const p2 = Math.max(0, (p - 0.3) / 0.7);
      const e2 = 1 - Math.pow(1 - p2, 3);
      leaf2PivotRef.current.rotation.y = -e2 * Math.PI * 0.55;
    }
  });

  const handlePointerDown = (e) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e) => {
    if (!pointerDownPos.current) return;
    const dx = e.clientX - pointerDownPos.current.x;
    const dy = e.clientY - pointerDownPos.current.y;
    pointerDownPos.current = null;
    // Hanya buka buku jika benar-benar klik (bukan drag untuk memutar buku)
    if (Math.hypot(dx, dy) < 6 && !isOpening) {
      e.stopPropagation();
      onOpenTrigger?.();
    }
  };

  return (
    <group
      ref={rootRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {/* Sampul Belakang (Back Cover Board) */}
      <mesh
        position={[0, 0, backZ]}
        material={materials.backBoard}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[spec.width, spec.height, spec.boardThickness]} />
      </mesh>

      {/* Blok Halaman (Recessed Paper Stack dengan ketebalan & overhang realistis) */}
      <mesh
        position={[-spec.overhang * 0.45, 0, 0]}
        material={materials.pageBlock}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[pageW, pageH, pageDepth]} />
      </mesh>

      {/* Lembar dalam animasi (terangkat saat buku dibuka) */}
      <group ref={leaf1PivotRef} position={[frontPivotX + 0.02, 0, pageDepth / 2 + 0.004]}>
        <mesh position={[pageW / 2, 0, 0]} material={materials.creamPageMat} castShadow>
          <planeGeometry args={[pageW - 0.02, pageH - 0.01]} />
        </mesh>
      </group>
      <group ref={leaf2PivotRef} position={[frontPivotX + 0.02, 0, pageDepth / 2 + 0.002]}>
        <mesh position={[pageW / 2, 0, 0]} material={materials.creamPageMat} castShadow>
          <planeGeometry args={[pageW - 0.02, pageH - 0.01]} />
        </mesh>
      </group>

      {/* Punggung Buku Melengkung (Curved Spine dengan tekstur asli cover-spine.png) */}
      <group position={[frontPivotX, 0, 0]}>
        {/* Lengkung luar punggung buku */}
        <mesh
          scale={[0.36, 1, 1]}
          material={materials.spineMat}
          castShadow
          receiveShadow
        >
          <cylinderGeometry
            args={[spineRadius, spineRadius, spec.height, 24, 1, true, Math.PI, Math.PI]}
          />
        </mesh>
        {/* Pengisi dalam punggung buku agar solid dilihat dari atas/bawah */}
        <mesh position={[0.008, 0, 0]} material={materials.boardEdge} castShadow>
          <boxGeometry args={[0.025, spec.height - 0.004, spec.thickness - 0.01]} />
        </mesh>
        {/* Headband kain atas & bawah */}
        <mesh
          position={[0.03, spec.height / 2 - spec.overhang + 0.005, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.headbandMat}
        >
          <cylinderGeometry args={[0.024, 0.024, pageDepth - 0.02, 12]} />
        </mesh>
        <mesh
          position={[0.03, -spec.height / 2 + spec.overhang - 0.005, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.headbandMat}
        >
          <cylinderGeometry args={[0.024, 0.024, pageDepth - 0.02, 12]} />
        </mesh>
      </group>

      {/* Pita Pembatas Buku Emas (Bookmark Ribbon) */}
      <mesh
        position={[0.25, -spec.height / 2 - 0.06, 0.02]}
        rotation={[0.06, 0, -0.05]}
        material={materials.goldRibbonMat}
        castShadow
      >
        <planeGeometry args={[0.09, 0.24]} />
      </mesh>

      {/* Engsel French Groove halus */}
      <mesh position={[frontPivotX + 0.04, 0, frontPivotZ + 0.023]} material={materials.boardEdge}>
        <boxGeometry args={[0.018, spec.height - 0.01, 0.005]} />
      </mesh>
      <mesh position={[frontPivotX + 0.04, 0, backZ - 0.023]} material={materials.boardEdge}>
        <boxGeometry args={[0.018, spec.height - 0.01, 0.005]} />
      </mesh>

      {/* Sampul Depan Berengsel (berputar terbuka saat Open Yearbook) */}
      <group ref={frontCoverPivotRef} position={[frontPivotX, 0, frontPivotZ]}>
        <mesh
          position={[spec.width / 2, 0, 0]}
          material={materials.frontBoard}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[spec.width, spec.height, spec.boardThickness]} />
        </mesh>
      </group>
    </group>
  );
}

function getResponsiveCameraPos(basePos, size) {
  const aspect = size.width / Math.max(1, size.height);
  const scale = aspect < 0.8 ? Math.min(1.25, 0.78 / aspect) : 1;
  return basePos.clone().multiplyScalar(scale);
}

function CameraRig({ controlsRef, resetSignal, viewPreset, isOpening }) {
  const { camera, size } = useThree();
  const isResetting = useRef(false);
  const initialized = useRef(false);
  const targetCamPos = useRef(INITIAL_CAMERA_POS.clone());
  const targetLookAt = useRef(INITIAL_TARGET.clone());

  useEffect(() => {
    if (!initialized.current && size.width > 0) {
      initialized.current = true;
      const pos = getResponsiveCameraPos(INITIAL_CAMERA_POS, size);
      camera.position.copy(pos);
      targetCamPos.current.copy(pos);
      controlsRef.current?.update();
    }
  }, [camera, controlsRef, size]);

  useEffect(() => {
    if (resetSignal > 0) {
      targetCamPos.current.copy(getResponsiveCameraPos(INITIAL_CAMERA_POS, size));
      targetLookAt.current.copy(INITIAL_TARGET);
      isResetting.current = true;
    }
  }, [resetSignal, size]);

  useEffect(() => {
    if (!viewPreset || !viewPreset.id) return;
    const base = INITIAL_CAMERA_POS.clone();
    if (viewPreset.id === "front") {
      base.set(0.12, 0.08, 4.5);
    } else if (viewPreset.id === "spine") {
      base.set(-4.2, 0.2, 1.35);
    } else if (viewPreset.id === "back") {
      base.set(-0.15, 0.1, -4.5);
    }
    targetCamPos.current.copy(getResponsiveCameraPos(base, size));
    targetLookAt.current.copy(INITIAL_TARGET);
    isResetting.current = true;
  }, [viewPreset, size]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (isOpening) {
      const openCam = new THREE.Vector3(-0.3, 0.22, 3.05);
      const openLook = new THREE.Vector3(-0.35, 0, 0);
      camera.position.lerp(openCam, dt * 3.4);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(openLook, dt * 3.4);
        controlsRef.current.update();
      }
      return;
    }

    if (isResetting.current && controlsRef.current) {
      camera.position.lerp(targetCamPos.current, dt * 5.5);
      controlsRef.current.target.lerp(targetLookAt.current, dt * 5.5);
      controlsRef.current.update();
      if (camera.position.distanceTo(targetCamPos.current) < 0.025) {
        camera.position.copy(targetCamPos.current);
        controlsRef.current.target.copy(targetLookAt.current);
        controlsRef.current.update();
        isResetting.current = false;
      }
    }
  });

  return null;
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function YearbookBook3D({
  isOpening = false,
  resetSignal = 0,
  viewPreset = null,
  onOpenTrigger,
  onReady,
}) {
  const controlsRef = useRef();
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    onReady?.();
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [onReady]);

  const fallbackView = (
    <div className="yb-3d-fallback" onClick={onOpenTrigger} role="button" tabIndex={0}>
      <img src={YEARBOOK_COVERS.front} alt="VISTARA Yearbook Cover" />
      <span>Klik untuk membuka Yearbook</span>
    </div>
  );

  return (
    <WebGLErrorBoundary fallback={fallbackView}>
      <div className="yb-canvas-shell">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0.45, 0.2, 4.6], fov: 40, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          {/* Pencahayaan studio hangat + rim light untuk menonjolkan tekstur fisik */}
          <ambientLight intensity={0.48} color="#f5ead9" />
          <directionalLight
            position={[4.5, 5.5, 4.8]}
            intensity={1.65}
            color="#fff0d4"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[-4.5, 2.2, -3.5]} intensity={0.85} color="#9db4dc" />
          <pointLight position={[0, -2.5, 2.8]} intensity={0.45} color="#dbb581" />

          {/* Refleksi studio lokal tanpa network fetch eksternal */}
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#fff3dc"
              scale={[6, 4, 1]}
              position={[3, 4, 4]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#95a9cf"
              scale={[5, 4, 1]}
              position={[-4, 2, -3]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={0.9}
              color="#dbb581"
              scale={[4, 4, 1]}
              position={[0, 5, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            />
          </Environment>

          <Suspense fallback={null}>
            <BookMesh
              isOpening={isOpening}
              hovered={hovered}
              setHovered={setHovered}
              onOpenTrigger={onOpenTrigger}
            />
          </Suspense>

          <ContactShadows
            position={[0, -1.78, 0]}
            opacity={0.55}
            scale={7.5}
            blur={2.4}
            far={3.5}
            color="#070505"
          />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            enablePan={false}
            enableZoom={!isOpening}
            enableRotate={!isOpening}
            enableDamping
            dampingFactor={0.06}
            rotateSpeed={0.85}
            zoomSpeed={0.8}
            minDistance={2.35}
            maxDistance={6.6}
            minPolarAngle={0.18}
            maxPolarAngle={Math.PI - 0.18}
          />

          <CameraRig
            controlsRef={controlsRef}
            resetSignal={resetSignal}
            viewPreset={viewPreset}
            isOpening={isOpening}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
