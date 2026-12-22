import {Canvas,useThree} from '@react-three/fiber'
import {OrbitControls,useGLTF} from '@react-three/drei'
import {Suspense,useLayoutEffect,useMemo,useState} from 'react'
import {Box3,Vector3} from 'three'

function Object3D({src,onReady}:{src:string,onReady:()=>void}){
  const {scene}=useGLTF(src)
  const model=useMemo(()=>{
    const object=scene.clone()
    const box=new Box3().setFromObject(object,true)
    const size=box.getSize(new Vector3())
    const center=box.getCenter(new Vector3())
    object.position.sub(center)
    // Face the broad side of each PCB toward the camera, regardless of export units.
    const sideways=size.y<size.x && size.y<size.z
    const width=sideways?size.x:Math.max(size.x,size.z)
    const height=sideways?size.z:size.y
    const rotation=sideways?-Math.PI/2:0
    const yaw=!sideways && size.x<size.z?Math.PI/2:0
    return {object,scale:Math.min(2.8/width,1.65/height),rotation,yaw}
  },[scene])
  const invalidate=useThree(state=>state.invalidate)
  useLayoutEffect(()=>{onReady(); invalidate()},[invalidate,onReady])
  return <group scale={model.scale} rotation={[model.rotation+Math.PI,model.yaw,0]}>
    <primitive object={model.object} dispose={null}/>
  </group>
}

export default function Board({src,poster,name}:{src:string,poster:string,name:string}){
  const [loaded,setLoaded]=useState(false)
  return <div className="board-view" data-loaded={loaded}>
    <Canvas gl={{alpha:true}} frameloop="demand" dpr={[1,1.5]} camera={{position:[.5,-.8,3],fov:40,near:.01}} fallback={<img src={poster} alt={name}/>}>
      <ambientLight intensity={1.65}/><directionalLight position={[3,6,4]} intensity={2}/>
      <OrbitControls makeDefault enableZoom={false} enablePan={false}/>
      <Suspense fallback={null}><Object3D src={src} onReady={()=>setLoaded(true)}/></Suspense>
    </Canvas>
  </div>
}
