import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RotateCcw, Box } from 'lucide-react';

interface SceneCanvasProps {
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  showGrid?: boolean;
  showReflections?: boolean;
  isDark: boolean;
  gridY?: number;
  resetSignal?: number;
  emptyLabel?: string;
  isEmpty?: boolean;
}

const detectSoftwareGl = (): boolean => {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
};

function StudioEnvironment({ enabled }: { enabled: boolean }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    if (!enabled) {
      scene.environment = null;
      return;
    }
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const renderTarget = pmrem.fromScene(room, 0.04);
    scene.environment = renderTarget.texture;
    room.dispose();
    pmrem.dispose();

    return () => {
      if (scene.environment === renderTarget.texture) {
        scene.environment = null;
      }
      renderTarget.dispose();
    };
  }, [gl, scene, enabled]);

  return null;
}

function CameraRig({
  controlsRef,
  defaultPosition,
  defaultTarget,
  resetSignal,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  defaultPosition: [number, number, number];
  defaultTarget: [number, number, number];
  resetSignal: number;
}) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...defaultPosition);
    if (controlsRef.current) {
      controlsRef.current.target.set(...defaultTarget);
      controlsRef.current.update();
    }
  }, [camera, controlsRef, resetSignal, defaultPosition, defaultTarget]);

  return null;
}

function WebGLContextWatcher({
  onContextLost,
  onContextRestored,
}: {
  onContextLost: () => void;
  onContextRestored: () => void;
}) {
  const { gl } = useThree();

  useEffect(() => {
    const dom = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      onContextLost();
    };
    const handleRestored = () => {
      onContextRestored();
    };
    dom.addEventListener('webglcontextlost', handleLost);
    dom.addEventListener('webglcontextrestored', handleRestored);
    return () => {
      dom.removeEventListener('webglcontextlost', handleLost);
      dom.removeEventListener('webglcontextrestored', handleRestored);
    };
  }, [gl, onContextLost, onContextRestored]);

  return null;
}

export const SceneCanvas: React.FC<SceneCanvasProps> = ({
  children,
  cameraPosition = [0, 2.2, 9.5],
  cameraTarget = [0, 0.2, 0],
  showGrid = true,
  showReflections = true,
  isDark,
  gridY = -1.65,
  resetSignal = 0,
  emptyLabel,
  isEmpty = false,
}) => {
  const isSoftwareGl = useMemo(() => detectSoftwareGl(), []);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [localReset, setLocalReset] = useState(0);
  const [contextLost, setContextLost] = useState(false);

  const bgColor = isDark ? '#060a18' : '#eef3fa';
  const fogColor = isDark ? '#060a18' : '#eef3fa';

  return (
    <div className="relative w-full h-full min-h-[280px] sm:min-h-[340px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800/90 bg-slate-100 dark:bg-[#060a18]">
      {contextLost ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-slate-900/95 text-slate-200 z-20">
          <Box className="w-10 h-10 text-cyan-400" />
          <p className="text-sm font-medium">3D WebGL context paused by browser</p>
          <button
            type="button"
            onClick={() => setContextLost(false)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
          >
            Restore 3D Viewport
          </button>
        </div>
      ) : null}

      {isEmpty && emptyLabel ? (
        <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
          <div className="px-5 py-4 rounded-xl border border-slate-300/70 dark:border-slate-700/80 bg-white/90 dark:bg-[#0b1124]/92 text-center max-w-xs">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Empty Structure</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{emptyLabel}</p>
          </div>
        </div>
      ) : null}

      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        camera={{ fov: 42, near: 0.1, far: 120, position: cameraPosition }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, 18, 44]} />

        <StudioEnvironment enabled={showReflections} />

        {/* Three-point studio lighting rig */}
        <hemisphereLight
          args={[isDark ? '#7dd3fc' : '#ffffff', isDark ? '#0f172a' : '#cbd5e1', isDark ? 0.65 : 0.9]}
        />
        <directionalLight
          position={[6, 10, 8]}
          intensity={isDark ? 1.55 : 1.35}
          color="#fff7ed"
          castShadow={!isSoftwareGl}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />
        <directionalLight
          position={[-7, 4, -6]}
          intensity={isDark ? 0.85 : 0.45}
          color="#818cf8"
        />
        <pointLight position={[0, 4.5, 4]} intensity={isDark ? 0.6 : 0.25} color="#22d3ee" />

        {showGrid && (
          <Grid
            position={[0, gridY, 0]}
            args={[34, 34]}
            cellSize={1}
            cellThickness={0.55}
            cellColor={isDark ? '#1e293b' : '#cbd5e1'}
            sectionSize={4}
            sectionThickness={1}
            sectionColor={isDark ? '#164e63' : '#94a3b8'}
            fadeDistance={24}
            fadeStrength={1.2}
          />
        )}

        {children}

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping={!isSoftwareGl}
          dampingFactor={0.06}
          minDistance={4}
          maxDistance={24}
          maxPolarAngle={Math.PI * 0.52}
          minPolarAngle={Math.PI * 0.12}
          target={cameraTarget}
        />

        <CameraRig
          controlsRef={controlsRef}
          defaultPosition={cameraPosition}
          defaultTarget={cameraTarget}
          resetSignal={resetSignal + localReset}
        />

        <WebGLContextWatcher
          onContextLost={() => setContextLost(true)}
          onContextRestored={() => setContextLost(false)}
        />
      </Canvas>

      {/* Minimal top-right camera reset button */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setLocalReset((n) => n + 1)}
          title="Reset 3D camera"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white/90 dark:bg-[#0b1124]/90 text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="whitespace-nowrap">Reset View</span>
        </button>
      </div>

      {/* Subtle bottom-left interaction hint */}
      <div className="absolute bottom-3 left-3 z-10 pointer-events-none hidden sm:block">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Drag to orbit · Scroll to zoom · Right-drag to pan
        </span>
      </div>
    </div>
  );
};
