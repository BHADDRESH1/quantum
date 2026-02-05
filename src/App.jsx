import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, PerspectiveCamera, ContactShadows } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import Model from './Model'

function App() {
  return (
    <>
      <Canvas shadows gl={{ antialias: true, toneMappingExposure: 1.1 }}>
        <color attach="background" args={['#1a1a1a']} />

        <PerspectiveCamera makeDefault position={[3, 4, 5]} fov={45} />
        <OrbitControls makeDefault autoRotate autoRotateSpeed={0.5} maxPolarAngle={Math.PI / 2.1} minPolarAngle={0} target={[0.5, 0.5, 0]} />

        {/* Bright Studio Lighting */}
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[5, 10, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0001}
        />
        <pointLight position={[-3, 5, 2]} intensity={0.6} />

        <Suspense fallback={null}>
          <Environment preset="studio" />
          <group position={[0, -0.5, 0]}>
            <Model />
          </group>
          {/* Subtle Shadow */}
          <ContactShadows resolution={1024} scale={10} blur={2} opacity={0.4} far={10} color="#888" />
        </Suspense>

        {/* Minimal bloom for the bulb/piezo glow */}
        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={1} mipmapBlur intensity={0.8} radius={0.5} />
        </EffectComposer>

      </Canvas>

      {/* Title */}
      <div style={{
        position: 'absolute',
        top: 40,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        fontFamily: 'Segoe UI, sans-serif',
        textAlign: 'center',
        width: '100%',
        textShadow: '0 2px 4px rgba(0,0,0,0.5)'
      }}>
        <h1 style={{ margin: 0, fontSize: '3rem', color: '#fff', fontWeight: 'bold', letterSpacing: '2px' }}>QUANTUM FRICTION HARVESTER</h1>
        <p style={{ margin: '10px 0 0', color: '#e0e0e0', fontSize: '1.2rem', fontWeight: '300' }}>
          Heat & Vibration Energy Recovery (Direct Drive)
        </p>
      </div>

    </>
  )
}

export default App
