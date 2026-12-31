'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import Lenis from 'lenis'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

export default function Navigation(){
  const path = usePathname()
  const [visibleTab,setVisibleTab]=useState(0)
  const active = path==='/contact'?4:path==='/resume'?3:path==='/about'?1:
    path.startsWith('/projects/')?2:path==='/projects' && visibleTab!==3?2:visibleTab
  useEffect(()=>{
    setVisibleTab(0)
    const about=document.querySelector('#about')
    const grid=document.querySelector('#all-projects')
    const resume=document.querySelector('.inline-resume')
    if(!grid || !resume)return
    const projects=document.getElementById('projects')??grid
    const motion=matchMedia('(prefers-reduced-motion: no-preference)')
    const sections=document.querySelectorAll<HTMLElement>(
      '.intro-profile, #projects > section, #all-projects, #all-projects + .contact-info, .inline-resume'
    )
    let frame=0
    function update(){
      frame=0
      const height=window.innerHeight
      // Fade only near the viewport edges, even for tall project reports.
      const opacity=Array.from(sections,section=>{
        const {top,bottom}=section.getBoundingClientRect()
        const visibleEdge=Math.min(height-top,bottom)/height
        const range=section.classList.contains('bag-video') && window.innerWidth<=900 ? .36 : .56
        const t=Math.min(1,Math.max(0,(visibleEdge-.1)/range))
        return motion.matches && t<1 ? String(t*t*(3-2*t)) : ''
      })
      const line=window.innerHeight*.55
      setVisibleTab(resume!.getBoundingClientRect().top<=line?3:projects.getBoundingClientRect().top<=line?2:about && about.getBoundingClientRect().top<=line?1:0)
      sections.forEach((section,i)=>{
        if(section.style.opacity!==opacity[i])section.style.opacity=opacity[i]
      })
    }
    function schedule(){
      if(!frame)frame=requestAnimationFrame(update)
    }
    const observer=new IntersectionObserver(schedule)
    sections.forEach(section=>observer.observe(section))
    motion.addEventListener('change',schedule)
    update()
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    return ()=>{
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
      cancelAnimationFrame(frame)
      observer.disconnect()
      motion.removeEventListener('change',schedule)
      sections.forEach(section=>section.style.removeProperty('opacity'))
    }
  },[path])
  useEffect(()=>{
    gsap.registerPlugin(ScrollTrigger)
    ScrollTrigger.config({ignoreMobileResize:true})
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const projects=document.getElementById('projects')
      const resize=new ResizeObserver(()=>ScrollTrigger.refresh())
      if(projects)resize.observe(projects)
      const engine = matchMedia('(pointer:coarse)').matches?null:new Lenis({autoRaf:true,anchors:true})
      engine?.on('scroll',ScrollTrigger.update)
      const home = document.getElementById('home')
      const scene = home?.querySelector('.hero-scene')
      if(home && scene){
        let replayReady = false
        gsap.to(scene,{
          yPercent:32, scale:0.94, opacity:0, ease:'sine.inOut',
          scrollTrigger:{
            trigger:home, start:'top top', end:'bottom top', scrub:0.85,
            onUpdate:({progress,direction})=>{
              if(progress >= 0.45) replayReady = true
              if(replayReady && direction < 0 && progress <= 0.08){
                replayReady = false
                // Replay only the current across the assembled traces.
                scene.classList.add('reset-current','returning')
                scene.getBoundingClientRect()
                scene.classList.remove('reset-current')
              }
            }
          }
        })
      }
      return ()=>{resize.disconnect();engine?.destroy()}
    })
    return ()=>{media.revert()}
  },[path])
  return <nav aria-label="Main">
    <span aria-hidden style={{transform:'translateX('+active*100+'%)'}}/>
    {['Home','About Me','Projects','Resume','Contact'].map((name,i)=>
      <Link key={name} href={['/#home','/#about','/projects','/resume','/contact'][i]}
        aria-current={i===active?'location':undefined}>{name}</Link>)}
  </nav>
}
