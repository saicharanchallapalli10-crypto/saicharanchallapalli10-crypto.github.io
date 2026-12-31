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
    let frame=0
    let previous=0
    let progress=0
    let start=0
    let travel=1
    const title=section.querySelector('h2')!
    function sync(){
      clearTimeout(timer)
      if(!visible || motion.matches || (mobile.matches && progress<.8)){
        player.pause()
        return
      }
      if(!section.classList.contains('running')){
        section.classList.add('running')
        readyAt=performance.now()+(mobile.matches?360:2750)
      }
      timer=window.setTimeout(()=>{
        if(!player.src || Array.from(document.querySelectorAll<HTMLVideoElement>('#bagalong video')).some(v=>!v.paused))return
        player.play().catch(()=>{})
      },Math.max(0,readyAt-performance.now()))
    }
    function move(now:number){
      frame=0
      const target=Math.min(1,Math.max(0,(window.scrollY-start)/travel))
      const dt=previous?Math.min(40,now-previous):16
      previous=now
      // Follow slow gestures closely. Limit the distance a fling can cover per frame.
      const delta=target-progress
      const limit=dt/760
      const step=delta*(1-Math.exp(-dt/105))
      progress=Math.abs(delta)<.001?target:progress+Math.max(-limit,Math.min(limit,step))
      title.style.setProperty('--lift',String(1-progress))
      const reveal=Math.min(1,Math.max(0,(progress-.76)/.24))
      section.style.setProperty('--media-opacity',String(reveal*reveal*(3-2*reveal)))
      if(progress>=.8 && !section.classList.contains('running') && visible)sync()
      if(progress<.8 && section.classList.contains('running')){
        section.classList.remove('running')
        sync()
      }
      if(progress!==target)frame=requestAnimationFrame(move)
      else previous=0
    }
    function schedule(){
      if(!frame)frame=requestAnimationFrame(move)
    }
    const size=new ResizeObserver(()=>{
      // The section uses svh. Cache its geometry outside the scroll handler.
      start=section.offsetTop-section.offsetHeight*.44
      travel=section.offsetHeight*.38
      schedule()
    })
    function configure(){
      size.disconnect()
      window.removeEventListener('scroll',schedule)
      cancelAnimationFrame(frame)
      frame=previous=0
      title.style.removeProperty('--lift')
      section.style.removeProperty('--media-opacity')
      if(mobile.matches && !motion.matches){
        size.observe(section)
        const about=document.getElementById('about')
        if(about)size.observe(about)
        window.addEventListener('scroll',schedule,{passive:true})
      }
      sync()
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
    configure()
    mobile.addEventListener('change',configure)
    motion.addEventListener('change',configure)
    return ()=>{
      clearTimeout(timer)
      observer.disconnect()
      size.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',schedule)
      mobile.removeEventListener('change',configure)
      motion.removeEventListener('change',configure)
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
