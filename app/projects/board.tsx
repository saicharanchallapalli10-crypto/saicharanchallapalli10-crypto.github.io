import PhotoImage from '../photo'
import {Canvas,useThree} from '@react-three/fiber'
import {OrbitControls,useGLTF} from '@react-three/drei'
import {Suspense,useLayoutEffect,useMemo,useState} from 'react'
import {useRef} from 'react'
import {Box3,Vector3,Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,PerspectiveCamera} from 'three'

function Object3D({src,onReady}:{src:string,onReady:()=>void}){
  const {scene}=useGLTF(src)
  const model=useMemo(()=>{
    const object=scene.clone()
    const materials=new Map<MeshStandardMaterial,MeshBasicMaterial>()
    const accents=new Map<MeshStandardMaterial,MeshBasicMaterial>()
    function unlit(m:MeshStandardMaterial,mesh:Mesh){
      // Separate the raised XIAO parts and encoder shaft by local CAD height (metres).
      const bounds=mesh.geometry.boundingBox
      const xiao=/\/powersense(-mobile)?\.glb$/.test(src)
      const encoder=/\/audiosense(-mobile)?\.glb$/.test(src)
      const raised=bounds && ((xiao && bounds.max.y>.00121) ||
        (encoder && bounds.min.z<-.00681))
      const palette=raised?accents:materials
      const cached=palette.get(m)
      if(cached)return cached
      const ink=m.transparent && m.color.r>.99 && m.color.g>.99 && m.color.b>.99
      // The XIAO and PEC12R meshes have no material in the exported GLBs.
      const barePart=!m.name && !m.transparent && !m.map && m.color.getHex()===0xffffff
      const tint=xiao?(raised?'#858b92':'#272a30'):
        encoder?(raised?'#32353a':'#92979e'):undefined
      const flat=new MeshBasicMaterial({
        color:barePart && tint?tint:m.color,map:m.map,vertexColors:m.vertexColors,side:m.side,
        transparent:!ink && m.transparent,opacity:ink?1:m.opacity,
        depthWrite:ink || m.depthWrite,toneMapped:false,
        polygonOffset:ink,polygonOffsetFactor:-1,polygonOffsetUnits:-2
      })
      palette.set(m,flat)
      return flat
    }
    object.traverse(child=>{
      if(child instanceof Mesh)child.material=Array.isArray(child.material)
        ?child.material.map(m=>unlit(m,child)):unlit(child.material,child)
    })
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
    return {object,materials:[...materials.values(),...accents.values()],scale:Math.min(2.8/width,1.65/height),rotation,yaw}
  },[scene,src])
  useLayoutEffect(()=>()=>model.materials.forEach(m=>m.dispose()),[model])
  const invalidate=useThree(state=>state.invalidate)
  useLayoutEffect(()=>{onReady(); invalidate()},[invalidate,onReady])
  const pivot=useRef<Group>(null)
  const canvas=useThree(state=>state.gl.domElement)
  useLayoutEffect(()=>{
    const box=canvas.closest('.board-view')
    if(!box || !box.closest('#projects #nuli,#projects #power-meter'))return
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0, visible=false
    const target=box as HTMLElement
    const step=(now:number)=>{
      if(!pivot.current)return
      const phase=(1-Math.cos(2*Math.PI*now/3200))/2
      pivot.current.rotation.y=.14*phase
      target.style.setProperty('--drag',phase.toString())
      invalidate()
    }
    function stop(){
      cancelAnimationFrame(frame)
      target.classList.remove('hint')
      if(pivot.current)pivot.current.rotation.y=0
      invalidate()
    }
    function sync(){
      stop()
      if(!visible || motion.matches || (matchMedia('(hover:hover)').matches && target.matches(':hover')))return
      target.classList.add('hint')
      const start=performance.now()
      function tick(now:number){
        step(now-start)
        frame=requestAnimationFrame(tick)
      }
      frame=requestAnimationFrame(tick)
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      sync()
    })
    observer.observe(target)
    target.addEventListener('pointerenter',stop)
    target.addEventListener('pointerleave',sync)
    target.addEventListener('focusin',stop)
    target.addEventListener('focusout',sync)
    motion.addEventListener('change',sync)
    return ()=>{
      stop()
      observer.disconnect()
      target.removeEventListener('pointerenter',stop)
      target.removeEventListener('pointerleave',sync)
      target.removeEventListener('focusin',stop)
      target.removeEventListener('focusout',sync)
      motion.removeEventListener('change',sync)
    }
  },[canvas,invalidate])
  return <group ref={pivot}><group scale={model.scale} rotation={[model.rotation+Math.PI,model.yaw,0]}>
    <primitive object={model.object} dispose={null}/>
  </group></group>
}

export default function Board({src,poster,name}:{src:string,poster:string,name:string}){
  const container=useRef<HTMLDivElement>(null)
  const [visible,setVisible]=useState(false)
  useLayoutEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
    observer.observe(container.current!)
    return ()=>observer.disconnect()
  },[])
  const [loaded,setLoaded]=useState(false)
  const controls=useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const view=useRef<{camera:PerspectiveCamera,draw:()=>void}|null>(null)
  const pinch=useRef(0)
  function zoom(factor:number){
    if(!view.current)return
    const {camera,draw}=view.current
    camera.zoom=factor?Math.min(5,Math.max(.65,camera.zoom*factor)):1
    camera.updateProjectionMatrix()
    draw()
  }
  return <div ref={container} onTouchMove={e=>{
    if(e.touches.length!==2)return
    const [a,b]=[e.touches[0],e.touches[1]]
    const distance=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
    if(pinch.current)zoom(distance/pinch.current)
    pinch.current=distance
  }} onTouchEnd={()=>pinch.current=0} onTouchCancel={()=>pinch.current=0} className="board-view" data-loaded={loaded}>
    <Canvas gl={{alpha:true}} frameloop={visible?"demand":"never"} dpr={[1,1.5]} camera={{position:[.5,-.8,3],fov:40,near:.2,far:12}} onCreated={({camera,invalidate})=>{view.current={camera:camera as PerspectiveCamera,draw:invalidate}}} fallback={<PhotoImage src={poster} alt={name}/>}>
      <OrbitControls ref={controls} enableDamping={false} makeDefault enableZoom={false} enablePan={false}/>
      <Suspense fallback={null}><Object3D src={src} onReady={()=>setLoaded(true)}/></Suspense>
    </Canvas>
    {loaded && <div className="pcb-tools">
      <button aria-label="Zoom out" type="button" onClick={()=>zoom(1/1.25)}>−</button>
      <button aria-label="Zoom in" type="button" onClick={()=>zoom(1.25)}>+</button>
      <button className="reset-view" type="button" aria-label={'Reset view of '+name}
      onClick={()=>{controls.current?.reset();zoom(0)}}><span aria-hidden="true">↺</span> Reset view</button></div>}
  </div>
}
