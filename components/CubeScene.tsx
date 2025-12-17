import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { TimerState } from '../types';

// Fix for "Property does not exist on type 'JSX.IntrinsicElements'"
// This usually happens when @react-three/fiber types are not automatically picked up
declare global {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      mesh: any;
      boxGeometry: any;
      meshStandardMaterial: any;
      coneGeometry: any;
      dodecahedronGeometry: any;
      ambientLight: any;
      directionalLight: any;
      hemisphereLight: any;
    }
  }
}

interface CubeSceneProps {
  timerState: TimerState;
  progress: number;
}

type Season = 'spring' | 'summer' | 'autumn' | 'winter';

// --- Quadrant Base ---
const QuadrantBase = ({ 
  position, 
  season 
}: { 
  position: [number, number, number], 
  season: Season 
}) => {
  const grassColors = {
    spring: '#A5D6A7', // Light fresh green
    summer: '#66BB6A', // Vibrant green
    autumn: '#C5E1A5', // Yellowish green
    winter: '#E0E0E0'  // Light gray
  };

  return (
    <group position={position}>
      {/* Grass Top */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[6, 0.3, 6]} />
        <meshStandardMaterial color={grassColors[season]} roughness={0.9} flatShading />
      </mesh>
      {/* Dirt Base */}
      <mesh position={[0, -0.85, 0]} receiveShadow>
        <boxGeometry args={[6, 1.7, 6]} />
        <meshStandardMaterial color="#A1887F" roughness={1} />
      </mesh>
    </group>
  );
};

// --- Dividing Lines ---
const DividingLines = () => (
  <group position={[0, 0.31, 0]}>
    {/* Horizontal line */}
    <mesh>
      <boxGeometry args={[12, 0.05, 0.15]} />
      <meshStandardMaterial color="#8D6E63" flatShading />
    </mesh>
    {/* Vertical line */}
    <mesh>
      <boxGeometry args={[0.15, 0.05, 12]} />
      <meshStandardMaterial color="#8D6E63" flatShading />
    </mesh>
  </group>
);

// --- Seasonal Tree ---
const SeasonalTree = ({ 
  position, 
  scale = 1, 
  rotation = 0,
  season = 'spring'
}: { 
  position: [number, number, number], 
  scale?: number, 
  rotation?: number,
  season?: Season
}) => {
  const colors = {
    spring: ['#81C784', '#66BB6A', '#4CAF50'], // Fresh green
    summer: ['#2E7D32', '#388E3C', '#43A047'], // Deep green
    autumn: ['#FF6F00', '#FF8F00', '#FFA726'], // Orange/Yellow
    winter: ['#ECEFF1', '#CFD8DC', '#B0BEC5']  // White/Gray snow
  };

  const leafColors = colors[season];

  return (
    <group position={position} scale={scale} rotation={[0, rotation, 0]}>
      {/* Trunk */}
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[0.15, 0.7, 0.15]} />
        <meshStandardMaterial color="#6D4C41" flatShading />
      </mesh>
      {/* Leaves */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <coneGeometry args={[0.6, 1.0, 4]} />
        <meshStandardMaterial color={leafColors[0]} flatShading />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <coneGeometry args={[0.45, 0.8, 4]} />
        <meshStandardMaterial color={leafColors[1]} flatShading />
      </mesh>
      <mesh position={[0, 1.9, 0]} castShadow>
        <coneGeometry args={[0.3, 0.6, 4]} />
        <meshStandardMaterial color={leafColors[2]} flatShading />
      </mesh>
    </group>
  );
};

const Rock = ({ position, scale = 1 }: { position: [number, number, number], scale?: number }) => (
  <mesh position={position} scale={scale} castShadow rotation={[Math.random(), Math.random(), Math.random()]}>
    <dodecahedronGeometry args={[0.15, 0]} />
    <meshStandardMaterial color="#BCAAA4" flatShading />
  </mesh>
);

const Bush = ({ position, color = '#43A047' }: { position: [number, number, number], color?: string }) => (
  <mesh position={position} castShadow>
    <dodecahedronGeometry args={[0.25, 0]} />
    <meshStandardMaterial color={color} flatShading />
  </mesh>
);

// --- Floating Particles ---
const FloatingParticle = ({ offset, season, quadrant }: { offset: number, season: Season, quadrant: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const particleColors = {
    spring: '#FFB6C1', // Pink petals
    summer: '#FFEB3B', // Yellow butterflies
    autumn: '#FF8F00', // Orange leaves
    winter: '#FFFFFF'  // Snowflakes
  };
  
  // Define bounds for each quadrant
  const bounds = [
    { x: [-5.5, -0.5], z: [0.5, 5.5] },   // Spring (top-left)
    { x: [0.5, 5.5], z: [0.5, 5.5] },     // Summer (top-right)
    { x: [0.5, 5.5], z: [-5.5, -0.5] },   // Autumn (bottom-right)
    { x: [-5.5, -0.5], z: [-5.5, -0.5] }  // Winter (bottom-left)
  ];
  
  const bound = bounds[quadrant];
  
  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * 0.5 + offset;
    const xRange = bound.x[1] - bound.x[0];
    const zRange = bound.z[1] - bound.z[0];
    meshRef.current.position.x = bound.x[0] + (Math.sin(t * 0.7) * 0.5 + 0.5) * xRange;
    meshRef.current.position.y = 2 + Math.sin(t) * 1.5;
    meshRef.current.position.z = bound.z[0] + (Math.cos(t * 0.5) * 0.5 + 0.5) * zRange;
    meshRef.current.rotation.x = t * 2;
    meshRef.current.rotation.y = t * 3;
  });
  
  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[0.12, 0.12, 0.02]} />
      <meshStandardMaterial 
        color={particleColors[season]} 
        transparent 
        opacity={0.8}
        flatShading
      />
    </mesh>
  );
};

// --- Label ---
const SeasonLabel = ({ position, text, color }: { position: [number, number, number], text: string, color: string }) => {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.2, 0.3, 0.05]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.08, 0.15, 0.08]} />
        <meshStandardMaterial color="#8D6E63" flatShading />
      </mesh>
    </group>
  );
};

// --- Main Scene ---
export const CubeScene: React.FC<CubeSceneProps> = ({ timerState }) => {
  const isRunning = timerState === TimerState.RUNNING;

  const particles = useMemo(() => {
    const result: Array<{offset: number, season: Season, quadrant: number}> = [];
    const seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
    seasons.forEach((season, quadrant) => {
      for (let i = 0; i < 5; i++) {
        result.push({ offset: i * 2 + quadrant * 10, season, quadrant });
      }
    });
    return result;
  }, []);

  return (
    <div className="w-full h-full bg-white overflow-hidden relative">
      <div className="absolute top-4 left-4 z-10 text-gray-400 text-xs uppercase tracking-widest font-bold pointer-events-none">
        /// FOUR SEASONS FOREST
      </div>
      
      {/* Season indicators */}
      <div className="absolute top-4 right-4 z-10 text-xs font-bold space-y-1 pointer-events-none">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{backgroundColor: '#81C784'}}></div>
          <span className="text-gray-400">SPRING (Xuân)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{backgroundColor: '#2E7D32'}}></div>
          <span className="text-gray-400">SUMMER (Hạ)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{backgroundColor: '#FF8F00'}}></div>
          <span className="text-gray-400">AUTUMN (Thu)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{backgroundColor: '#CFD8DC'}}></div>
          <span className="text-gray-400">WINTER (Đông)</span>
        </div>
      </div>
      
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 14, 14]} fov={50} />
        
        {/* Lighting */}
        <ambientLight intensity={0.8} color="#FFFFFF" />
        <directionalLight 
            position={[8, 12, 6]} 
            intensity={1.3} 
            castShadow 
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-10}
            shadow-camera-right={10}
            shadow-camera-top={10}
            shadow-camera-bottom={-10}
            color="#FFFFFF"
        />
        <hemisphereLight args={['#FFFFFF', '#8BC34A', 0.4]} />

        <group position={[0, 0, 0]}>
            {/* Four Quadrant Bases */}
            <QuadrantBase position={[-3, 0, 3]} season="spring" />
            <QuadrantBase position={[3, 0, 3]} season="summer" />
            <QuadrantBase position={[3, 0, -3]} season="autumn" />
            <QuadrantBase position={[-3, 0, -3]} season="winter" />
            
            {/* Dividing Lines */}
            <DividingLines />
            
            {/* SPRING QUADRANT (Top-Left) */}
            <SeasonalTree position={[-4.5, 0.15, 4.5]} scale={1.2} rotation={0.3} season="spring" />
            <SeasonalTree position={[-3.5, 0.15, 4.8]} scale={1.0} rotation={-0.5} season="spring" />
            <SeasonalTree position={[-4.8, 0.15, 3.5]} scale={1.1} rotation={0.8} season="spring" />
            <SeasonalTree position={[-3, 0.15, 3.8]} scale={0.9} rotation={-0.2} season="spring" />
            <SeasonalTree position={[-4.2, 0.15, 2.5]} scale={1.15} rotation={0.6} season="spring" />
            <SeasonalTree position={[-2.5, 0.15, 4.5]} scale={0.95} rotation={-0.4} season="spring" />
            <SeasonalTree position={[-1.5, 0.15, 3.5]} scale={1.05} rotation={0.7} season="spring" />
            <Bush position={[-3.5, 0.3, 3]} color="#81C784" />
            <Bush position={[-2, 0.3, 4]} color="#66BB6A" />
            <Rock position={[-4, 0.25, 4]} scale={0.9} />
            <SeasonLabel position={[-3, 0.15, 5.3]} text="SPRING" color="#81C784" />
            
            {/* SUMMER QUADRANT (Top-Right) */}
            <SeasonalTree position={[4.5, 0.15, 4.5]} scale={1.3} rotation={-0.7} season="summer" />
            <SeasonalTree position={[3.5, 0.15, 4.8]} scale={0.95} rotation={0.4} season="summer" />
            <SeasonalTree position={[4.8, 0.15, 3.5]} scale={1.1} rotation={-0.3} season="summer" />
            <SeasonalTree position={[3, 0.15, 3.8]} scale={1.0} rotation={0.9} season="summer" />
            <SeasonalTree position={[4.2, 0.15, 2.5]} scale={1.2} rotation={-0.6} season="summer" />
            <SeasonalTree position={[2.5, 0.15, 4.5]} scale={0.9} rotation={0.5} season="summer" />
            <SeasonalTree position={[1.5, 0.15, 3.5]} scale={1.05} rotation={-0.8} season="summer" />
            <Bush position={[3.5, 0.3, 3]} color="#2E7D32" />
            <Bush position={[2, 0.3, 4]} color="#388E3C" />
            <Rock position={[4, 0.25, 4]} scale={0.9} />
            <SeasonLabel position={[3, 0.15, 5.3]} text="SUMMER" color="#2E7D32" />
            
            {/* AUTUMN QUADRANT (Bottom-Right) */}
            <SeasonalTree position={[4.5, 0.15, -4.5]} scale={1.1} rotation={0.5} season="autumn" />
            <SeasonalTree position={[3.5, 0.15, -4.8]} scale={1.2} rotation={-0.4} season="autumn" />
            <SeasonalTree position={[4.8, 0.15, -3.5]} scale={0.9} rotation={0.7} season="autumn" />
            <SeasonalTree position={[3, 0.15, -3.8]} scale={1.0} rotation={-0.1} season="autumn" />
            <SeasonalTree position={[4.2, 0.15, -2.5]} scale={1.15} rotation={0.8} season="autumn" />
            <SeasonalTree position={[2.5, 0.15, -4.5]} scale={0.95} rotation={-0.6} season="autumn" />
            <SeasonalTree position={[1.5, 0.15, -3.5]} scale={1.05} rotation={0.3} season="autumn" />
            <Bush position={[3.5, 0.3, -3]} color="#FF8F00" />
            <Bush position={[2, 0.3, -4]} color="#FFA726" />
            <Rock position={[4, 0.25, -4]} scale={0.9} />
            <SeasonLabel position={[3, 0.15, -5.3]} text="AUTUMN" color="#FF8F00" />
            
            {/* WINTER QUADRANT (Bottom-Left) */}
            <SeasonalTree position={[-4.5, 0.15, -4.5]} scale={1.2} rotation={-0.6} season="winter" />
            <SeasonalTree position={[-3.5, 0.15, -4.8]} scale={1.0} rotation={0.3} season="winter" />
            <SeasonalTree position={[-4.8, 0.15, -3.5]} scale={1.1} rotation={-0.5} season="winter" />
            <SeasonalTree position={[-3, 0.15, -3.8]} scale={0.95} rotation={0.7} season="winter" />
            <SeasonalTree position={[-4.2, 0.15, -2.5]} scale={1.25} rotation={-0.2} season="winter" />
            <SeasonalTree position={[-2.5, 0.15, -4.5]} scale={0.9} rotation={0.6} season="winter" />
            <SeasonalTree position={[-1.5, 0.15, -3.5]} scale={1.05} rotation={-0.7} season="winter" />
            <Bush position={[-3.5, 0.3, -3]} color="#CFD8DC" />
            <Bush position={[-2, 0.3, -4]} color="#B0BEC5" />
            <Rock position={[-4, 0.25, -4]} scale={0.9} />
            <SeasonLabel position={[-3, 0.15, -5.3]} text="WINTER" color="#CFD8DC" />
            
            {/* Floating particles when running */}
            {isRunning && particles.map((p, i) => (
              <FloatingParticle key={i} offset={p.offset} season={p.season} quadrant={p.quadrant} />
            ))}
        </group>
        
        <OrbitControls 
            enableZoom={true} 
            enablePan={false}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2.2}
            minDistance={12}
            maxDistance={20}
            autoRotate={isRunning}
            autoRotateSpeed={1.0}
        />
      </Canvas>
    </div>
  );
};

// Demo wrapper
export default function App() {
  const [timerState, setTimerState] = React.useState<TimerState>(TimerState.IDLE);
  
  return (
    <div className="w-full h-screen flex flex-col">
      <div className="flex-1">
        <CubeScene timerState={timerState} progress={0} />
      </div>
      <div className="p-4 bg-white border-t flex gap-2 justify-center">
        <button 
          onClick={() => setTimerState(timerState === TimerState.RUNNING ? TimerState.IDLE : TimerState.RUNNING)}
          className="px-6 py-2 bg-gradient-to-r from-green-400 via-yellow-400 to-blue-400 text-white rounded-lg hover:opacity-90 transition-all font-medium shadow-lg"
        >
          {timerState === TimerState.RUNNING ? 'Pause Animation' : 'Start 4 Seasons'}
        </button>
      </div>
    </div>
  );
}