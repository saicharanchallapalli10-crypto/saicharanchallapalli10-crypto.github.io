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
    let timer:number | undefined
    function sync(){
      window.clearTimeout(timer)
      const active=visible && !motion.matches
      section.classList.toggle('running',active)
      if(!active){
        player.pause()
        if(player.currentTime) player.currentTime=0
        return
      }
      // Let the heading settle before starting the original title sequence.
      timer=window.setTimeout(()=>{if(Array.from(document.querySelectorAll<HTMLVideoElement>('#bagalong video')).every(v=>v.paused)) player.play().catch(()=>{})},2450)
    }
    const observer=new IntersectionObserver(([entry])=>{
      const next=entry.intersectionRatio>=0.5
      if(next!==visible){
        visible=next
        sync()
      }
    },{threshold:[0,0.5]})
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
    <h2 id="bag-title">BAG ALONG</h2>
    <p>A Forge Hardware Product Lab project with 8 members</p>
    <video ref={video} muted loop playsInline preload="none" poster="/bagalong/highlights.jpg"
      aria-label="BagAlong introduction, automatic following, scissor lift and electronics demonstration">
      <source src="/bagalong/highlights.mp4" type="video/mp4"/>
      <source src="/bagalong/highlights.webm" type="video/webm"/>
    </video>
    <div className="render-credit">Render produced by a member of the BagAlong mechanical team.</div>
    <svg className="bag-scroll" aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v17m-7-7 7 7 7-7"/>
    </svg>
  </section>
}
