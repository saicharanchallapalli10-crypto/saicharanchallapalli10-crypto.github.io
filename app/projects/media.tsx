'use client'
import {Component,type ReactNode,useEffect,useRef,useState} from 'react'
import dynamic from 'next/dynamic'

const Board = dynamic(()=>import('./board'),{ssr:false})

class ModelFallback extends Component<{children:ReactNode,poster:string,name:string}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    return this.state.failed?<img src={this.props.poster} alt={this.props.name}/>:this.props.children
  }
}

export function Model({src,poster,name}:{src:string,poster:string,name:string}){
  const box=useRef<HTMLDivElement>(null)
  const [near,setNear]=useState(false)
  useEffect(()=>{
    // Warm up each WebGL viewer shortly before it scrolls into view.
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      setNear(true)
      observer.disconnect()
    },{rootMargin:'1200px 0px'})
    observer.observe(box.current!)
    return ()=>observer.disconnect()
  },[])
  return <div ref={box} className="model" aria-label={name+' 3D model'}>
    {near && <ModelFallback poster={poster} name={name}>
      <Board src={src} poster={poster} name={name}/>
    </ModelFallback>}
  </div>
}

export function Film({render=false,detail}:{render?:boolean,detail:boolean}){
  const ref=useRef<HTMLVideoElement>(null)
  const file=render?'bagalong':'drive'
  const title=render?'Render':'Video of Prototype'
  useEffect(()=>{
    const player=ref.current!
    player.defaultPlaybackRate=player.playbackRate=render?0.85:1
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) player.pause()
    })
    observer.observe(player)
    return ()=>observer.disconnect()
  },[])
  return <figure className={render?undefined:'prototype-film'}>
    <video ref={ref} controls playsInline
      onPlay={event=>{
        const active=event.currentTarget
        document.querySelectorAll<HTMLVideoElement>('video').forEach(other=>{
          if(other!==active)other.pause()
        })
      }} muted={!detail||render}
      preload={detail?'metadata':'none'} aria-label={title}
      poster={render?'/bagalong/poster.jpg':'/bagalong/drive.jpg'}>
      {['mobile','desktop'].flatMap(size=>['mp4','webm'].map(format=>
        <source key={size+format} media={size==='mobile'?'(max-width: 760px)':undefined}
          src={'/bagalong/'+file+(size==='mobile'?'-mobile':'')+'.'+format} type={'video/'+format}/>
      ))}
    </video>
    <figcaption>{title}{render && <span>Render produced by BagAlong Mechanical Team</span>}</figcaption>
  </figure>
}
