'use client'
import {useEffect} from 'react'
import {mobileMedia,useFilm} from './use-film'
import {followScroll} from './follow-scroll'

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
    let progress=0
    let stop=()=>{}
    const title=section.querySelector('h2')!
    function sync(){
      clearTimeout(timer)
      if(!visible || motion.matches || (mobile.matches && progress<1)){
        player.pause()
        return
      }
      if(!section.classList.contains('running')){
        section.classList.add('running')
        readyAt=performance.now()+(mobile.matches?480:3250)
      }
      timer=window.setTimeout(()=>{
        if(!player.src || Array.from(document.querySelectorAll<HTMLVideoElement>('#bagalong video')).some(v=>!v.paused))return
        player.play().catch(()=>{})
      },Math.max(0,readyAt-performance.now()))
    }
    function move(value:number){
      progress=value
      title.style.setProperty('--lift',String(1-progress))
      // The centered heading passes directly over the caption on its way up.
      if(progress===1 && !section.classList.contains('running') && visible)sync()
      if(progress<1 && section.classList.contains('running')){
        section.classList.remove('running')
        sync()
      }
    }
    function configure(){
      stop()
      title.style.removeProperty('--lift')
      if(mobile.matches && !motion.matches){
        // Finish at roughly 63% in view. Reset only after backing out below 42%.
        stop=followScroll(section,.44,.38,move,{enter:.18,leave:-.37,replayFromBelow:true})
      }
      sync()
    }
    const observer=new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1]
      visible=entry.isIntersecting && (mobile.matches || entry.intersectionRatio>=.45)
      if(!entry.isIntersecting){
        if(!mobile.matches)section.classList.remove('running')
        if(player.currentTime)player.currentTime=0
      }
      sync()
    },{threshold:[0,.45]})
    observer.observe(mobile.matches?player:section)
    configure()
    mobile.addEventListener('change',configure)
    motion.addEventListener('change',configure)
    return ()=>{
      clearTimeout(timer)
      observer.disconnect()
      stop()
      mobile.removeEventListener('change',configure)
      motion.removeEventListener('change',configure)
      player.pause()
    }
  },[video])
  return <section className="bag-video" aria-labelledby="bag-title">
    <h2 id="bag-title">BagAlong</h2>
    <p>An <strong>autonomous robotic carrier</strong> that follows you and lifts your belongings. Eight engineers, one build.</p>
    <video ref={video} muted loop playsInline preload="metadata"
      aria-label="BagAlong introduction, automatic following, scissor lift and electronics demonstration"/>
    <div className="render-credit">Scroll for more details</div>
    <svg className="bag-scroll" aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v17m-7-7 7 7 7-7"/>
    </svg>
  </section>
}
