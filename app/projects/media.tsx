'use client'
import PhotoImage from '../photo'
import {Component,type ReactNode,useEffect,useRef,useState} from 'react'
import {useFilm,mobileMedia} from '../use-film'
import dynamic from 'next/dynamic'

const Board = dynamic(()=>import('./board'),{ssr:false})

class ModelFallback extends Component<{children:ReactNode,poster:string,name:string}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    return this.state.failed?<PhotoImage src={this.props.poster} alt={this.props.name}/>:this.props.children
  }
}

export function Model({src,poster,name}:{src:string,poster:string,name:string}){
  const box=useRef<HTMLDivElement>(null)
  const [model,setModel]=useState<string>()
  useEffect(()=>{
    // Warm up each WebGL viewer shortly before it scrolls into view.
    const mobile=matchMedia(mobileMedia).matches
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      const batched=/\/(aeropcb|powersense|audiosense)\.glb$/.test(src)
      setModel(mobile && batched?src.replace('.glb','-mobile.glb'):src)
      observer.disconnect()
    },{rootMargin:mobile?'480px 0px':'1200px 0px'})
    observer.observe(box.current!)
    return ()=>observer.disconnect()
  },[src])
  return <div ref={box} className="model" aria-label={name+' 3D model'}>
    {model && <ModelFallback poster={poster} name={name}>
      <Board src={model} poster={poster} name={name}/>
    </ModelFallback>}
  </div>
}

export function Film({render=false,detail}:{render?:boolean,detail:boolean}){
  const ref=useFilm(render?'bagalong':'drive')
  const title=render?'Full Render video':'Video of Prototype'
  return <figure className={render?undefined:'prototype-film'}>
    <video ref={ref} controls playsInline muted={!detail||render} preload="metadata" aria-label={title}/>
    <figcaption>{title}{render && <span>Render produced by BagAlong Mechanical Team</span>}</figcaption>
  </figure>
}
