
"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";

type Point = [number, number, number];

export type Mission = {
  id: string;
  active: boolean;
  robot: "Rover 1" | "Rover 2";
  ward: "Ward A" | "Ward B" | "Ward C";
};

function Block({
  position,
  size,
  color,
  emissive,
  opacity = 1,
}: {
  position: Point;
  size: Point;
  color: string;
  emissive?: string;
  opacity?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={0.65}
        emissive={emissive || "#000000"}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

function Sign({
  children,
  position,
  color = "#e6f8ff",
  size = 0.25,
}: {
  children: string;
  position: Point;
  color?: string;
  size?: number;
}) {
  return (
    <Text
      position={position}
      fontSize={size}
      color={color}
      anchorX="center"
      anchorY="middle"
      outlineWidth={0.015}
      outlineColor="#07111e"
    >
      {children}
    </Text>
  );
}

function Bed({ position }: { position: Point }) {
  return (
    <group position={position}>
      <Block position={[0, 0.22, 0]} size={[1.25, 0.12, 2.15]} color="#d4e5ed" />
      <Block position={[0, 0.34, 0]} size={[1.15, 0.13, 1.95]} color="#e8f3f7" />
      <Block position={[0, 0.45, -0.72]} size={[0.75, 0.12, 0.38]} color="#ffffff" />
      <Block position={[0, 0.44, 0.25]} size={[1.08, 0.06, 1.0]} color="#53b9d3" />

      {[-0.48, 0.48].map((x) =>
        [-0.85, 0.85].map((z) => (
          <Block
            key={`${x}-${z}`}
            position={[x, 0.09, z]}
            size={[0.09, 0.24, 0.09]}
            color="#91a9b8"
          />
        ))
      )}

      <Block position={[0, 0.65, -1.02]} size={[1.25, 0.55, 0.1]} color="#47788c" />
      <Block position={[0.85, 0.85, -0.7]} size={[0.32, 0.5, 0.28]} color="#263d52" />
      <Block position={[0.85, 0.91, -0.54]} size={[0.22, 0.22, 0.035]} color="#48d8ec" emissive="#147f99" />
    </group>
  );
}


function MedicalRoom({
  x,
  z,
  name,
  accent,
}: {
  x: number;
  z: number;
  name: string;
  accent: string;
}) {
  return (
    <group position={[x, 0, z]}>
      <Block position={[0, 0.06, 0]} size={[4.3, 0.12, 4.0]} color="#20394d" />

      {/* Rear wall split into two sections to create an entrance */}
      <Block position={[-1.38, 0.72, -1.95]} size={[1.54, 1.4, 0.14]} color="#456176" />
      <Block position={[1.38, 0.72, -1.95]} size={[1.54, 1.4, 0.14]} color="#456176" />

      {/* Side walls */}
      <Block position={[-2.08, 0.72, 0]} size={[0.14, 1.4, 3.9]} color="#456176" />
      <Block position={[2.08, 0.72, 0]} size={[0.14, 1.4, 3.9]} color="#456176" />

      {/* Front wall */}
      <Block position={[0, 1.38, -1.85]} size={[3.9, 0.12, 0.08]} color={accent} emissive={accent} />

      <Block position={[-1.1, 0.85, -1.86]} size={[1.1, 0.55, 0.04]} color="#75cce1" opacity={0.55} />
      <Block position={[1.1, 0.85, -1.86]} size={[1.1, 0.55, 0.04]} color="#75cce1" opacity={0.55} />

      <Bed position={[-0.65, 0.12, 0.15]} />

      <Block position={[1.25, 0.38, 0.7]} size={[0.55, 0.65, 0.55]} color="#a9c1cf" />
      <Block position={[1.25, 0.72, 0.7]} size={[0.58, 0.06, 0.58]} color="#d8edf3" />

      <Block position={[0, 1.55, 2.0]} size={[1.8, 0.4, 0.12]} color={accent} />
      <Sign position={[0, 1.57, 2.08]} size={0.22}>
        {name}
      </Sign>
    </group>
  );
}

function Pharmacy() {
  return (
    <group position={[0, 0, -4.1]}>
      <Block position={[0, 0.06, 0]} size={[5.2, 0.12, 2.6]} color="#234456" />
      <Block position={[0, 0.85, -1.23]} size={[5.2, 1.6, 0.14]} color="#31596c" />

      <Block position={[0, 1.7, -1.12]} size={[2.6, 0.48, 0.12]} color="#087e9b" emissive="#07516b" />
      <Sign position={[0, 1.72, -1.04]} size={0.3}>
        PHARMACY
      </Sign>

      {[-1.65, 0, 1.65].map((x) => (
        <group key={x} position={[x, 0, -0.8]}>
          <Block position={[0, 0.75, 0]} size={[1.15, 1.35, 0.38]} color="#668b9d" />

          {[0.35, 0.75, 1.12].map((y) => (
            <Block
              key={y}
              position={[0, y, 0.22]}
              size={[1.05, 0.045, 0.04]}
              color="#b4d8e4"
            />
          ))}

          {[-0.3, 0, 0.3].map((itemX, i) => (
            <Block
              key={itemX}
              position={[itemX, 0.53, 0.24]}
              size={[0.16, 0.25 + (i % 2) * 0.1, 0.13]}
              color={["#49c9e0", "#b18df3", "#f4b85c"][i]}
            />
          ))}
        </group>
      ))}

      <Block position={[0, 0.42, 0.75]} size={[3.8, 0.75, 0.55]} color="#9dbbc9" />
      <Block position={[0, 0.82, 0.75]} size={[3.95, 0.1, 0.65]} color="#d9edf2" />
      <Block position={[0, 1.02, 0.72]} size={[0.75, 0.38, 0.12]} color="#142b40" />
      <Block position={[0, 1.04, 0.65]} size={[0.6, 0.22, 0.025]} color="#4bd7ed" emissive="#147b91" />
    </group>
  );
}

function ChargingDock({
  position,
  color,
}: {
  position: Point;
  color: string;
}) {
  return (
    <group position={position}>
      <Block position={[0, 0.08, 0]} size={[1.15, 0.16, 1.0]} color="#243f56" />
      <Block position={[0, 0.2, -0.38]} size={[0.9, 0.25, 0.12]} color={color} emissive={color} />
      <Block position={[0, 0.35, -0.36]} size={[0.45, 0.07, 0.035]} color="#d7faff" emissive={color} />
      <Sign position={[0, 0.52, -0.36]} size={0.13} color={color}>
        CHARGING
      </Sign>
    </group>
  );
}

/* ANIMATED DELIVERY ROBOT */
function Robot({
  position,
  color,
  label,
  mission,
}: {
  position: Point;
  color: string;
  label: "Rover 1" | "Rover 2";
  mission: Mission | null;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const elapsed = useRef(0);

  const assigned = Boolean(
    mission?.active && mission.robot === label
  );

  const missionId = assigned ? mission?.id : null;

  useEffect(() => {
    elapsed.current = 0;

    if (groupRef.current) {
      groupRef.current.position.set(...position);
      groupRef.current.rotation.y = 0;
    }
  }, [missionId, position]);

  useFrame((_, delta) => {
    if (!groupRef.current || !assigned || !mission) return;

    // Move along three sections:
    // 1. Leave the charging dock.
    // 2. Travel along the main corridor.
    // 3. Turn into the destination ward.

    elapsed.current += delta;

    const wardX =
      mission.ward === "Ward A"
        ? -5.4
        : mission.ward === "Ward B"
          ? 0
          : 5.4;

    const startX = position[0];
    const startZ = position[2];

    const waypoints: Point[] = [
  [startX, position[1], startZ],
  [startX, position[1], -0.85],
  [wardX, position[1], -0.85],
  [wardX, position[1], 0.65],
  [wardX, position[1], 1.8],
];

    const totalDistance = waypoints.reduce((total, point, index) => {
      if (index === 0) return total;

      const previous = waypoints[index - 1];
      return total + Math.hypot(
        point[0] - previous[0],
        point[2] - previous[2]
      );
    }, 0);

    const speed = 2.5;
    const distanceTravelled = Math.min(
      elapsed.current * speed,
      totalDistance
    );

    let remaining = distanceTravelled;
    let currentPosition = waypoints[0];
    let nextPosition = waypoints[1];

    for (let i = 1; i < waypoints.length; i++) {
      const previous = waypoints[i - 1];
      const next = waypoints[i];

      const segmentLength = Math.hypot(
        next[0] - previous[0],
        next[2] - previous[2]
      );

      if (remaining <= segmentLength) {
        const t = segmentLength === 0 ? 1 : remaining / segmentLength;

        currentPosition = [
          THREE.MathUtils.lerp(previous[0], next[0], t),
          position[1],
          THREE.MathUtils.lerp(previous[2], next[2], t),
        ];

        nextPosition = next;
        break;
      }

      remaining -= segmentLength;
      currentPosition = next;
      nextPosition = next;
    }

    groupRef.current.position.set(
      currentPosition[0],
      currentPosition[1],
      currentPosition[2]
    );

    const directionX = nextPosition[0] - currentPosition[0];
    const directionZ = nextPosition[2] - currentPosition[2];

    if (Math.abs(directionX) + Math.abs(directionZ) > 0.001) {
      const targetRotation = Math.atan2(directionX, directionZ);

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotation,
        Math.min(delta * 5, 1)
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Main robot body */}
      <Block position={[0, 0.38, 0]} size={[0.72, 0.48, 0.8]} color={color} />

      {/* Top cover */}
      <Block position={[0, 0.65, 0]} size={[0.58, 0.08, 0.62]} color="#d9f7ff" />

      {/* Medicine storage compartment */}
      <Block position={[0, 0.82, -0.03]} size={[0.48, 0.32, 0.42]} color="#e7f6fa" />
      <Block position={[0, 0.83, 0.19]} size={[0.27, 0.18, 0.025]} color={color} />

      {/* Robot sensor */}
      <mesh position={[0, 1.08, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.17, 0.16, 24]} />
        <meshStandardMaterial
          color="#eafaff"
          emissive={color}
          emissiveIntensity={0.7}
        />
      </mesh>

      {/* Front camera */}
      <Block position={[0, 0.49, 0.42]} size={[0.3, 0.13, 0.035]} color="#12283b" />
      <Block position={[-0.09, 0.5, 0.45]} size={[0.055, 0.055, 0.025]} color="#65f1ff" emissive="#20dff5" />
      <Block position={[0.09, 0.5, 0.45]} size={[0.055, 0.055, 0.025]} color="#65f1ff" emissive="#20dff5" />

      {/* Four wheels */}
      {[-0.34, 0.34].map((x) =>
        [-0.25, 0.25].map((z) => (
          <mesh
            key={`${x}-${z}`}
            position={[x, 0.19, z]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.13, 0.13, 0.09, 20]} />
            <meshStandardMaterial color="#101a28" />
          </mesh>
        ))
      )}

      <Sign position={[0, 1.38, 0]} size={0.18} color="#ffffff">
        {label.toUpperCase()}
      </Sign>
    </group>
  );
}

function Corridor({ mission }: { mission: Mission | null }) {
  const wardX =
    mission?.ward === "Ward A"
      ? -5.4
      : mission?.ward === "Ward B"
        ? 0
        : 5.4;

  return (
    <group>
      <Block position={[0, 0.015, -0.85]} size={[15.5, 0.035, 1.25]} color="#152e43" />

      <Block position={[0, 0.045, -0.85]} size={[14.8, 0.025, 0.055]} color="#29cce8" emissive="#148da8" />

      {[-6, -3, 0, 3, 6].map((x) => (
        <Block
          key={x}
          position={[x, 0.06, -0.85]}
          size={[0.13, 0.035, 0.42]}
          color="#d5fbff"
          emissive="#42dff4"
        />
      ))}

      <Block position={[0, 0.05, -2.5]} size={[0.07, 0.025, 2.0]} color="#29cce8" emissive="#148da8" />

      {mission?.active && (
        <>
          {/* Highlight the selected ward's route */}
          <Block
            position={[wardX, 0.075, -0.1]}
            size={[0.09, 0.035, 1.5]}
            color="#a58aff"
            emissive="#875dff"
          />

          <Block
            position={[wardX, 0.075, 0.65]}
            size={[0.65, 0.035, 0.65]}
            color="#a58aff"
            emissive="#875dff"
          />
        </>
      )}
    </group>
  );
}

function HospitalEnvironment({
  mission,
}: {
  mission: Mission | null;
}) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={1.3} />
      <directionalLight position={[7, 12, 8]} intensity={2.2} castShadow />
      <pointLight position={[0, 4, -3]} intensity={1.5} color="#37c9e7" />

      {/* Hospital foundation */}
      <Block position={[0, -0.18, -0.4]} size={[17, 0.35, 12.2]} color="#101e30" />

      {/* Main hospital floor */}
      <Block position={[0, 0, -0.4]} size={[16.6, 0.08, 11.8]} color="#263d50" />

      <gridHelper
        args={[16, 16, "#43637a", "#314b62"]}
        position={[0, 0.055, -0.4]}
      />

      {/* Outer walls */}
      <Block position={[-8.1, 0.65, -0.4]} size={[0.18, 1.3, 11.8]} color="#354e65" />
      <Block position={[8.1, 0.65, -0.4]} size={[0.18, 1.3, 11.8]} color="#354e65" />
      <Block position={[0, 0.65, -6.2]} size={[16.2, 1.3, 0.18]} color="#354e65" />

      {/* Departments */}
      <Pharmacy />

      <MedicalRoom x={-5.4} z={2.8} name="WARD A" accent="#39bde0" />
      <MedicalRoom x={0} z={2.8} name="WARD B" accent="#b18df3" />
      <MedicalRoom x={5.4} z={2.8} name="WARD C" accent="#f0ae62" />

      {/* Robot corridor */}
      <Corridor mission={mission} />

      {/* Robot charging docks */}
      <ChargingDock position={[-1.4, 0, -1.55]} color="#28cce7" />
      <ChargingDock position={[1.4, 0, -1.55]} color="#ad8af4" />

      {/* Animated delivery robots */}
      <Robot
        position={[-1.4, 0.1, -1.5]}
        color="#20bcd9"
        label="Rover 1"
        mission={mission}
      />

      <Robot
        position={[1.4, 0.1, -1.5]}
        color="#9d7be9"
        label="Rover 2"
        mission={mission}
      />

      {/* Main entrance */}
      <Block position={[0, 0.1, 5.95]} size={[2.5, 0.18, 0.3]} color="#3a657a" />
      <Sign position={[0, 0.45, 5.7]} size={0.22} color="#63dff1">
        MEDLINK HOSPITAL
      </Sign>

      {/* Exterior lights */}
      {[-7, -4, 0, 4, 7].map((x) => (
        <Block
          key={x}
          position={[x, 0.09, -5.85]}
          size={[0.45, 0.04, 0.08]}
          color="#42d8f0"
          emissive="#1d8da8"
        />
      ))}
    </>
  );
}

export default function HospitalScene({
  mission = null,
}: {
  mission?: Mission | null;
}) {
  return (
    <div style={{ width: "100%", height: "480px" }}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{
          position: [12, 13, 15],
          fov: 42,
        }}
      >
        <color attach="background" args={["#091525"]} />
        <fog attach="fog" args={["#091525", 22, 38]} />

        <HospitalEnvironment mission={mission} />

        <OrbitControls
          enablePan
          enableZoom
          minDistance={10}
          maxDistance={25}
          minPolarAngle={0.35}
          maxPolarAngle={Math.PI / 2.15}
          target={[0, 0, -0.4]}
        />
      </Canvas>
    </div>
  );
}
