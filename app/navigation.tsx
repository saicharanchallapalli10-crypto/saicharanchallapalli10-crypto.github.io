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
    function update(){
      const line=window.innerHeight*.55
      setVisibleTab(resume!.getBoundingClientRect().top<=line?3:grid!.getBoundingClientRect().top<=line?2:about && about.getBoundingClientRect().top<=line?1:0)
    }
    const observer=new IntersectionObserver(update,{threshold:0})
    if(about)observer.observe(about)
    observer.observe(grid)
    observer.observe(resume)
    const fade=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
          entry.target.animate([{opacity:0},{opacity:1}],{duration:360,easing:'ease-out'})
        }
        fade.unobserve(entry.target)
      }
    })
    if(path==='/')fade.observe(grid)
    fade.observe(resume)
    update()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    return ()=>{
      window.removeEventListener('scroll',update)
      window.removeEventListener('resize',update)
      observer.disconnect()
      fade.disconnect()
    }
  },[path])
  useEffect(()=>{
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const engine = new Lenis({autoRaf:true,anchors:true})
      engine.on('scroll',ScrollTrigger.update)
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
      return ()=>engine.destroy()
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
