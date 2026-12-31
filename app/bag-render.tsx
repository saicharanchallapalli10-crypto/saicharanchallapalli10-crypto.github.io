'use client'
import {useEffect} from 'react'
import {mobileMedia,useFilm} from './use-film'

export default function BagRender(){
  const video=useFilm('highlights')
  useEffect(()=>{
    const player=video.current!
    const section=player.parentElement!
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const mobile=matchMedia(mobileMedia)
    let readyAt=0
    let visible=false
    let timer:number|undefined
    function sync(){
      clearTimeout(timer)
      if(!visible || motion.matches){
        player.pause()
        return
      }
      if(!section.classList.contains('running')){
        section.classList.add('running')
        readyAt=performance.now()+(mobile.matches?920:2450)
      }
      timer=window.setTimeout(()=>{
        if(!player.src || Array.from(document.querySelectorAll<HTMLVideoElement>('#bagalong video')).some(v=>!v.paused))return
        player.play().catch(()=>{})
      },Math.max(0,readyAt-performance.now()))
    }
    const observer=new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1]
      visible=entry.isIntersecting && entry.intersectionRatio>=(mobile.matches ? .1 : .5)
      if(!entry.isIntersecting){
        if(!mobile.matches)section.classList.remove('running')
        if(player.currentTime)player.currentTime=0
      }
      sync()
    },{threshold:[0,.1,.5]})
    observer.observe(mobile.matches?player:section)
    motion.addEventListener('change',sync)
    return ()=>{
      clearTimeout(timer)
      observer.disconnect()
      motion.removeEventListener('change',sync)
      player.pause()
    }
  },[video])
  return <section className="bag-video" aria-labelledby="bag-title">
    <h2 id="bag-title">BagAlong</h2>
    <p>A Forge Hardware Product Lab project with 8 members</p>
    <video ref={video} muted loop playsInline preload="metadata"
      aria-label="BagAlong introduction, automatic following, scissor lift and electronics demonstration"/>
    <div className="render-credit">Render produced by BagAlong Mechanical Team</div>
    <svg className="bag-scroll" aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v17m-7-7 7 7 7-7"/>
    </svg>
  </section>
}
