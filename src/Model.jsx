import React, { useRef, useState, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Box, Cylinder, Sphere, RoundedBox, Html, Line } from '@react-three/drei'
import * as THREE from 'three'

// --- 1. MATERIALS (Vibrant & Solid) ---
const CardboardMaterial = () => <meshStandardMaterial color="#c19a6b" roughness={0.9} /> // Cardboard Brown
const HeatSinkMaterial = () => <meshStandardMaterial color="#1a1a1a" metalness={0.6} roughness={0.3} /> // Black/Dark Grey
const TEGMaterial = () => <meshStandardMaterial color="white" /> // White Ceramic
const TEGSideMaterial = () => <meshStandardMaterial color="#b87333" metalness={0.8} /> // Copper
const MetalPlateMaterial = () => <meshStandardMaterial color="#C0C0C0" metalness={0.9} roughness={0.2} /> // Silver Chrome
const PiezoMaterial = () => <meshStandardMaterial color="#00FFFF" toneMapped={false} emissive="#008B8B" emissiveIntensity={0.2} /> // Cyan
const PiezoBrassMaterial = () => <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.3} /> // Brass ring
const FrictionToolMaterial = () => <meshStandardMaterial color="#333" metalness={0.5} roughness={0.8} />

// --- 2. COMPONENTS ---

// Cardboard Box Container
const CardboardBox = ({ position }) => {
    return (
        <group position={position}>
            {/* Floor */}
            <Box args={[4, 0.1, 4]} position={[0, -0.05, 0]}>
                <CardboardMaterial />
            </Box>
            {/* Wall Back */}
            <Box args={[4, 1.5, 0.1]} position={[0, 0.7, -1.95]}>
                <CardboardMaterial />
            </Box>
            {/* Wall Left */}
            <Box args={[0.1, 1.5, 4]} position={[-1.95, 0.7, 0]}>
                <CardboardMaterial />
            </Box>
            {/* Wall Right */}
            <Box args={[0.1, 1.5, 4]} position={[1.95, 0.7, 0]}>
                <CardboardMaterial />
            </Box>
            {/* Wall Front (Lower visibility) */}
            <Box args={[4, 0.8, 0.1]} position={[0, 0.35, 1.95]}>
                <CardboardMaterial />
            </Box>

            <Label position={[-1.8, 1.5, -1.8]} offset={[0.5, 0.5, 0]} text="Cardboard Housing" color="#8b4513" />
        </group>
    )
}

// Heat Sink (Bottom Layer)
const HeatSink = ({ position }) => (
    <group position={position}>
        {/* Base Block */}
        <Box args={[2, 0.2, 2]} position={[0, 0.1, 0]}>
            <HeatSinkMaterial />
        </Box>
        {/* Fins */}
        {Array.from({ length: 8 }).map((_, i) => (
            <Box key={i} args={[0.1, 0.6, 2]} position={[-0.8 + i * 0.23, 0.5, 0]}>
                <HeatSinkMaterial />
            </Box>
        ))}
    </group>
)

// TEG Module (Middle Layer)
const TEGModule = ({ position }) => (
    <group position={position}>
        {/* Ceramic Top/Bottom */}
        <Box args={[1.2, 0.05, 1.2]} position={[0, 0.025, 0]}><TEGMaterial /></Box>
        <Box args={[1.2, 0.05, 1.2]} position={[0, 0.225, 0]}><TEGMaterial /></Box>
        {/* Inner Pellets */}
        <Box args={[1.1, 0.15, 1.1]} position={[0, 0.125, 0]}><TEGSideMaterial /></Box>
    </group>
)

// Piezo Disc
const PiezoDisc = ({ position }) => (
    <group position={position}>
        <Cylinder args={[0.4, 0.4, 0.02, 32]} position={[0, 0, 0]}>
            <PiezoBrassMaterial />
        </Cylinder>
        <Cylinder args={[0.25, 0.25, 0.04, 32]} position={[0, 0.02, 0]}>
            <PiezoMaterial />
        </Cylinder>
    </group>
)

// Friction Motion Source (Rubbing Block)
const FrictionSource = ({ position }) => {
    const ref = useRef()
    useFrame((state) => {
        if (ref.current) {
            // Reciprocating motion
            ref.current.position.x = Math.sin(state.clock.elapsedTime * 8) * 0.5
        }
    })
    return (
        <group position={position}>
            <Box ref={ref} args={[0.5, 0.2, 0.5]} position={[0, 0.1, 0]}>
                <FrictionToolMaterial />
            </Box>
            {/* Handle visual */}
            <Cylinder ref={ref} args={[0.05, 0.05, 1]} position={[0, 0.6, 0]}>
                <meshStandardMaterial color="#555" />
            </Cylinder>
        </group>
    )
}

// Glowing Bulb (Output) - CHANGED TO RED for contrast
const Bulb = ({ position }) => {
    const light = useRef()
    const mesh = useRef()
    useFrame((state) => {
        const t = state.clock.elapsedTime
        // Pulse brightness
        const b = 2 + Math.sin(t * 10) * 0.5
        if (light.current) light.current.intensity = b
        if (mesh.current) mesh.current.material.emissiveIntensity = b
    })
    return (
        <group position={position}>
            <mesh ref={mesh} position={[0, 0.4, 0]}>
                <sphereGeometry args={[0.35, 32, 32]} />
                <meshStandardMaterial
                    color="#ff0000"
                    emissive="#ff0000"
                    toneMapped={false}
                />
            </mesh>
            <Cylinder args={[0.15, 0.15, 0.2]} position={[0, 0.1, 0]}><meshStandardMaterial color="#333" /></Cylinder>
            <pointLight ref={light} color="#ff0000" distance={6} decay={2} />
        </group>
    )
}

// Solid Label with Connector
const Label = ({ position, text, color = "#222", offset = [0, 1, 0] }) => {
    const endPos = [position[0] + offset[0], position[1] + offset[1], position[2] + offset[2]]
    return (
        <group>
            <Line points={[position, endPos]} color="#222" lineWidth={1} />
            <mesh position={position}>
                <sphereGeometry args={[0.04]} />
                <meshBasicMaterial color={color} />
            </mesh>
            <Html position={endPos} center distanceFactor={10} zIndexRange={[100, 0]}>
                <div style={{
                    background: 'white',
                    color: '#000',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    border: '1px solid #999',
                    borderLeft: `5px solid ${color}`,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    fontFamily: 'Segoe UI, sans-serif',
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    opacity: 0.95
                }}>
                    {text}
                </div>
            </Html>
        </group>
    )
}

// Energy Flow Animation Path
const WireFlow = ({ points, color }) => {
    const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), [points])
    const ref = useRef()
    useFrame(() => {
        if (ref.current) ref.current.material.dashOffset -= 0.02
    })
    return (
        <mesh>
            <tubeGeometry args={[curve, 64, 0.02, 8, false]} />
            <meshStandardMaterial color={color} />
            <line ref={ref}>
                <bufferGeometry />
                <lineDashedMaterial color="white" dashSize={0.1} gapSize={0.1} scale={1} />
            </line>
        </mesh>
    )
}


export default function Model() {
    return (
        <group position={[0, -1, 0]}>

            {/* --- CONTAINER: CARDBOARD BOX --- */}
            <CardboardBox position={[0, 0, 0]} />

            {/* --- LAYER 1: HEAT SINK (BOTTOM) --- */}
            <group position={[0, 0.1, 0]}> {/* Lifted slightly locally */}
                <HeatSink position={[0, 0, 0]} />
                <Label position={[0.8, 0.4, 0.8]} offset={[1, 0, 0.5]} text="Heat Sink" color="black" />

                {/* --- LAYER 2: TEG (MIDDLE) --- */}
                <TEGModule position={[0, 0.8, 0]} />
                <Label position={[-0.6, 0.9, 0.6]} offset={[-1, 0.5, 0]} text="TEG" color="#b87333" />

                {/* HEAT FLOW ARROW (Downwards) */}
                <group position={[-1.2, 0.9, 0]}>
                    <Line points={[[0, 0.5, 0], [0, -0.5, 0]]} color="orange" lineWidth={3} />
                    <mesh position={[0, -0.6, 0]} rotation={[Math.PI, 0, 0]}>
                        <coneGeometry args={[0.1, 0.2, 16]} />
                        <meshBasicMaterial color="orange" />
                    </mesh>
                    <Label position={[0, 0, 0]} offset={[-0.8, 0, 0]} text="Heat Flow" color="orange" />
                </group>

                {/* --- LAYER 3: METAL PLATE (TOP) --- */}
                <group position={[0, 1.05, 0]}>
                    <Box args={[1.5, 0.1, 1.5]}>
                        <MetalPlateMaterial />
                    </Box>
                    <Label position={[-0.75, 0, -0.75]} offset={[-1, 0.5, 0]} text="Metal Plate" color="silver" />

                    {/* Heat Glow on Plate */}
                    <pointLight color="#ff4400" intensity={2} distance={2} position={[0, 0.2, 0]} />
                </group>

                {/* --- COMPONENTS ON PLATE --- */}

                {/* 1. PIEZO DISC */}
                <group position={[0.4, 1.12, 0.4]}>
                    <PiezoDisc position={[0, 0, 0]} />
                    <Label position={[0.1, 0, 0]} offset={[1, 0.5, 0.5]} text="Piezo Disc" color="#00FFFF" />
                </group>

                {/* 2. FRICTION AREA */}
                <group position={[-0.3, 1.1, -0.3]}>
                    <FrictionSource position={[0, 0, 0]} />
                    <Label position={[0, 0.2, 0]} offset={[-1, 0.8, -0.5]} text="Friction Area" color="#ff3333" />

                    {/* Vibration Waves Effect */}
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                        <ringGeometry args={[0.3, 0.35, 32]} />
                        <meshBasicMaterial color="#00FFFF" transparent opacity={0.5} />
                    </mesh>
                </group>
            </group> {/* End Internal Stack */}


            {/* --- OUTPUT BULB (Placed on Cardboard Floor or Wall) --- */}

            {/* Mounted on the back wall for visibility */}
            <group position={[1.5, 0.5, -1.5]}>
                <Bulb position={[0, 0, 0]} />
                <Label position={[0, 0.5, 0]} offset={[0, 0.8, 0]} text="RED ALERT: Power ON" color="#ff0000" />
            </group>

            {/* --- WIRING (Direct) --- */}

            {/* From Piezo -> Bulb */}
            <WireFlow points={[
                [0.4, 1.25, 0.4],
                [1.0, 1.2, -0.5],
                [1.5, 0.6, -1.5]
            ]} color="green" />

            {/* From TEG -> Bulb */}
            <WireFlow points={[
                [0.6, 1.0, 0],
                [1.2, 0.8, -0.8],
                [1.5, 0.6, -1.5]
            ]} color="green" />

        </group>
    )
}
