import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import type { NodeHighlightState } from '../../types/dsa';

export interface HighlightTheme {
  body: string;
  trim: string;
  emissive: string;
  emissiveIntensity: number;
  text: string;
  opacity: number;
}

export function getHighlightTheme(state: NodeHighlightState, isDark: boolean): HighlightTheme {
  switch (state) {
    case 'active':
      return {
        body: '#0284c7',
        trim: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 0.65,
        text: '#ffffff',
        opacity: 1,
      };
    case 'comparing':
      return {
        body: '#d97706',
        trim: '#fbbf24',
        emissive: '#f59e0b',
        emissiveIntensity: 0.72,
        text: '#ffffff',
        opacity: 1,
      };
    case 'swapping':
      return {
        body: '#7c3aed',
        trim: '#c084fc',
        emissive: '#a855f7',
        emissiveIntensity: 0.8,
        text: '#ffffff',
        opacity: 1,
      };
    case 'found':
    case 'sorted':
      return {
        body: '#059669',
        trim: '#34d399',
        emissive: '#10b981',
        emissiveIntensity: 0.7,
        text: '#ffffff',
        opacity: 1,
      };
    case 'inserted':
      return {
        body: '#0891b2',
        trim: '#22d3ee',
        emissive: '#06b6d4',
        emissiveIntensity: 0.85,
        text: '#ffffff',
        opacity: 1,
      };
    case 'deleted':
      return {
        body: '#dc2626',
        trim: '#fb7185',
        emissive: '#ef4444',
        emissiveIntensity: 0.8,
        text: '#ffffff',
        opacity: 0.9,
      };
    case 'visited':
      return {
        body: isDark ? '#312e81' : '#6366f1',
        trim: '#818cf8',
        emissive: '#4f46e5',
        emissiveIntensity: 0.35,
        text: '#e0e7ff',
        opacity: 1,
      };
    case 'eliminated':
      return {
        body: isDark ? '#1e293b' : '#cbd5e1',
        trim: isDark ? '#334155' : '#94a3b8',
        emissive: '#000000',
        emissiveIntensity: 0,
        text: isDark ? '#64748b' : '#64748b',
        opacity: 0.42,
      };
    default:
      return {
        body: isDark ? '#14203b' : '#334155',
        trim: isDark ? '#38bdf8' : '#60a5fa',
        emissive: isDark ? '#0c4a6e' : '#1e40af',
        emissiveIntensity: isDark ? 0.22 : 0.08,
        text: '#f8fafc',
        opacity: 1,
      };
  }
}

interface DsaBlock3DProps {
  value: number;
  indexLabel?: string;
  indexLabelSide?: 'bottom' | 'left';
  targetPosition: [number, number, number];
  size?: [number, number, number];
  highlight: NodeHighlightState;
  isDark: boolean;
  onClick?: () => void;
  elevateOnHighlight?: boolean;
}

export const DsaBlock3D: React.FC<DsaBlock3DProps> = ({
  value,
  indexLabel,
  indexLabelSide = 'bottom',
  targetPosition,
  size = [1.18, 1.18, 1.18],
  highlight,
  isDark,
  onClick,
  elevateOnHighlight = true,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const theme = useMemo(() => getHighlightTheme(highlight, isDark), [highlight, isDark]);
  const [w, h, d] = size;

  const isHighlighted = highlight !== 'default' && highlight !== 'eliminated';
  const yBoost = elevateOnHighlight && isHighlighted ? 0.28 : 0;
  const targetScale = highlight === 'deleted' ? 0.85 : isHighlighted ? 1.07 : 1;

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const dampSpeed = 10;
    g.position.x = THREE.MathUtils.damp(g.position.x, targetPosition[0], dampSpeed, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, targetPosition[1] + yBoost, dampSpeed, delta);
    g.position.z = THREE.MathUtils.damp(g.position.z, targetPosition[2], dampSpeed, delta);
    const s = THREE.MathUtils.damp(g.scale.x, targetScale, dampSpeed, delta);
    g.scale.set(s, s, s);
  });

  const indexLabelPos: [number, number, number] =
    indexLabelSide === 'left'
      ? [-w * 0.5 - 0.56, 0, d * 0.25]
      : [0, -h * 0.5 - 0.34, d * 0.3];

  return (
    <group
      ref={groupRef}
      position={[targetPosition[0], targetPosition[1], targetPosition[2]]}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* 1. Ground pedestal base plate */}
      <mesh position={[0, -h * 0.5 - 0.05, 0]} receiveShadow>
        <boxGeometry args={[w * 1.04, 0.08, d * 1.04]} />
        <meshStandardMaterial
          color={isDark ? '#0f172a' : '#94a3b8'}
          metalness={0.85}
          roughness={0.3}
          transparent={theme.opacity < 1}
          opacity={theme.opacity}
        />
      </mesh>

      {/* 2. Primary anodized block body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshPhysicalMaterial
          color={theme.body}
          metalness={0.45}
          roughness={0.28}
          clearcoat={0.75}
          clearcoatRoughness={0.18}
          emissive={theme.emissive}
          emissiveIntensity={theme.emissiveIntensity}
          transparent={theme.opacity < 1}
          opacity={theme.opacity}
        />
      </mesh>

      {/* 3. Glowing top bezel cap */}
      <mesh position={[0, h * 0.5 + 0.03, 0]}>
        <boxGeometry args={[w * 0.9, 0.05, d * 0.9]} />
        <meshStandardMaterial
          color={theme.trim}
          emissive={theme.trim}
          emissiveIntensity={isHighlighted ? 0.95 : 0.35}
          metalness={0.7}
          roughness={0.18}
          transparent={theme.opacity < 1}
          opacity={theme.opacity}
        />
      </mesh>

      {/* 4. Front value faceplate */}
      <mesh position={[0, 0, d * 0.5 + 0.015]}>
        <boxGeometry args={[w * 0.78, h * 0.58, 0.02]} />
        <meshStandardMaterial
          color={isDark ? '#090f20' : '#1e293b'}
          metalness={0.3}
          roughness={0.55}
          transparent={theme.opacity < 1}
          opacity={theme.opacity}
        />
      </mesh>

      {/* Value label */}
      <Text
        position={[0, 0, d * 0.5 + 0.04]}
        fontSize={Math.min(w, h) * 0.36}
        color={theme.text}
        anchorX="center"
        anchorY="middle"
        fontWeight={700}
      >
        {String(value)}
      </Text>

      {/* Optional index label */}
      {indexLabel !== undefined && (
        <Text
          position={indexLabelPos}
          fontSize={0.23}
          color={isHighlighted ? theme.trim : isDark ? '#94a3b8' : '#475569'}
          anchorX={indexLabelSide === 'left' ? 'right' : 'center'}
          anchorY="middle"
        >
          {indexLabel}
        </Text>
      )}
    </group>
  );
};

interface PointerMarker3DProps {
  label: string;
  targetPosition: [number, number, number];
  color?: string;
  direction?: 'down' | 'left';
}

export const PointerMarker3D: React.FC<PointerMarker3DProps> = ({
  label,
  targetPosition,
  color = '#22d3ee',
  direction = 'down',
}) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const bob = Math.sin(state.clock.elapsedTime * 3.2) * 0.06;
    const tx = targetPosition[0] + (direction === 'left' ? bob : 0);
    const ty = targetPosition[1] + (direction === 'down' ? bob : 0);
    g.position.x = THREE.MathUtils.damp(g.position.x, tx, 10, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, ty, 10, delta);
    g.position.z = THREE.MathUtils.damp(g.position.z, targetPosition[2], 10, delta);
  });

  return (
    <group ref={groupRef} position={targetPosition}>
      {direction === 'down' ? (
        <>
          <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.16, 0.32, 16]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.28, 12]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
          </mesh>
          <Text
            position={[0, 0.62, 0]}
            fontSize={0.24}
            color={color}
            anchorX="center"
            anchorY="middle"
            fontWeight={700}
          >
            {label}
          </Text>
        </>
      ) : (
        <>
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.15, 0.3, 16]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.25, 12]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
          </mesh>
          <Text
            position={[0.72, 0, 0]}
            fontSize={0.24}
            color={color}
            anchorX="left"
            anchorY="middle"
            fontWeight={700}
          >
            {label}
          </Text>
        </>
      )}
    </group>
  );
};
