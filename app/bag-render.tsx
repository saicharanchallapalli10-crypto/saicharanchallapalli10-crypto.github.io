'use client'
import {useEffect,useRef} from 'react'

export default function BagRender(){
  const video = useRef<HTMLVideoElement>(null)
  useEffect(()=>{
    const player=video.current!
    player.defaultPlaybackRate=0.85
    player.playbackRate=0.85
    const section=player.parentElement!
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let visible=false
    let introEndsAt=0
    let timer:number | undefined
    function sync(){
      window.clearTimeout(timer)
      const active=visible && !motion.matches
      // Keep the compact layout through the exit fade.
      if(visible && !section.classList.contains('running')){
        section.classList.add('running')
        if(active){
          const hold=Number(getComputedStyle(section).getPropertyValue('--intro-hold'))
          introEndsAt=performance.now()+2450+hold
          // Buffer during the mobile title hold instead of waiting for the fade to finish.
          if(hold && player.preload==='none')player.preload='auto'
        }
      }
      if(!active){
        player.pause()
        return
      }
      timer=window.setTimeout(()=>{
        const videos=document.querySelectorAll<HTMLVideoElement>('#bagalong video')
        if(Array.from(videos).every(v=>v.paused)) player.play().catch(()=>{})
      },Math.max(0,introEndsAt-performance.now()))
    }
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting){
        section.classList.remove('running')
        introEndsAt=0
        if(player.currentTime>0)player.currentTime=0
      }
      const available=Math.min(entry.boundingClientRect.height,entry.rootBounds?.height??innerHeight)
      const threshold=innerWidth<=900 ? .68 : .5
      const next=entry.isIntersecting && entry.intersectionRect.height>=available*threshold
      if(next!==visible){
        visible=next
        sync()
      }
    },{threshold:Array.from({length:51},(_,i)=>i/50)})
    observer.observe(section)
    motion.addEventListener('change',sync)
    return ()=>{
      window.clearTimeout(timer)
      observer.disconnect()
      motion.removeEventListener('change',sync)
      player.pause()
    }
  },[])
  return <section className="bag-video" aria-labelledby="bag-title">
    <h2 id="bag-title">BagAlong</h2>
    <p>A Forge Hardware Product Lab project with 8 members</p>
    <video ref={video} muted loop playsInline preload="none" poster="/bagalong/highlights.jpg"
      aria-label="BagAlong introduction, automatic following, scissor lift and electronics demonstration">
      <source src="/bagalong/highlights.mp4" type="video/mp4"/>
      <source src="/bagalong/highlights.webm" type="video/webm"/>
    </video>
    <div className="render-credit">Render produced by BagAlong Mechanical Team</div>
    <svg className="bag-scroll" aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v17m-7-7 7 7 7-7"/>
    </svg>
  </section>
}
