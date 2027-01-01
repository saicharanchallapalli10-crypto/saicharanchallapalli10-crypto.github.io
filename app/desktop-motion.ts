import Lenis from 'lenis'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})

export function desktopMotion(sections:HTMLElement[]){
  const context=gsap.context(()=>{
    for(const section of sections){
      // ScrollTrigger caches section bounds between refreshes.
      const fade=(self:ScrollTrigger)=>{
        const distance=self.end-self.start
        const edge=Math.min(self.progress,1-self.progress)*distance
        const span=Math.min(window.innerHeight,distance-window.innerHeight)
        const t=Math.min(1,Math.max(0,(edge/span-.22)/.5))
        section.style.opacity=t<1?String(t*t*(3-2*t)):''
      }
      ScrollTrigger.create({trigger:section,start:'top bottom',end:'bottom top',onUpdate:fade,onRefresh:fade})
    }
    const projects=document.getElementById('projects')
    const resize=new ResizeObserver(()=>ScrollTrigger.refresh())
    if(projects)resize.observe(projects)
    const engine = new Lenis({autoRaf:true,anchors:true})
    engine?.on('scroll',ScrollTrigger.update)
    const home = document.getElementById('home')
    const scene = home?.querySelector('.hero-scene')
    if(home && scene){
      let replayReady = false
      gsap.to(scene,{
        opacity:0,ease:'sine.inOut',
        scrollTrigger:{trigger:home,start:'top top',end:'bottom 28%',scrub:.25}
      })
      gsap.to(scene,{
        yPercent:32, scale:0.94, ease:'sine.inOut',
        scrollTrigger:{
          trigger:home, start:'top top', end:'bottom top', scrub:0.85,
          onUpdate:({progress,direction})=>{
            if(progress >= 0.45) replayReady = true
            if(replayReady && direction < 0 && progress <= 0.08){
              replayReady = false
              // Replay only the current across the assembled traces.
              scene.classList.add('reset-current','returning')
              requestAnimationFrame(()=>scene.classList.remove('reset-current'))
            }
          }
        }
      })
    }
    return ()=>{resize.disconnect();engine?.destroy()}
  })
  return ()=>context.revert()
}

export function desktopDivider(root:HTMLElement){
  const ctx=gsap.context(()=>{
    gsap.from(root.querySelectorAll('.spectrum,.meter'),{opacity:0,y:55,stagger:.14,scrollTrigger:{trigger:root,start:'top 80%',end:'top 30%',scrub:.45}})
  })
  return ()=>ctx.revert()
}
