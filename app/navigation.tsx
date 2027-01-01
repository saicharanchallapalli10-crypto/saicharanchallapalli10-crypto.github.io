'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'

const mobileQuery='(max-width:900px), (any-pointer:coarse)'

export default function Navigation(){
  const path = usePathname()
  const [visibleTab,setVisibleTab]=useState(0)
  const active = path==='/contact'?4:path==='/resume'?3:path==='/about'?1:
    path.startsWith('/projects/')?2:path==='/projects' && visibleTab!==3?2:visibleTab
  useEffect(()=>{
    setVisibleTab(0)
    const sections=Array.from(document.querySelectorAll<HTMLElement>(
      '.intro-profile, #projects > section, #all-projects, #all-projects + .contact-info, .inline-resume'
    ))
    const mobile=matchMedia(mobileQuery)
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let dispose=()=>{}
    function setup(){
      dispose()
      if(reduced.matches)return
      if(mobile.matches){
        const home=document.getElementById('home')
        const fading=home?[home,...sections]:sections
        // Use the native scroll timeline when available, with a timed Safari fallback.
        const native=CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: entry-crossing 0% exit-crossing 100%')
        const edge=Math.round(innerHeight*.32)
        const reveal=native?null:new IntersectionObserver(entries=>{
          for(const entry of entries)entry.target.classList.toggle('at-edge',!entry.isIntersecting)
        },{rootMargin:'-'+edge+'px 0px'})
        fading.forEach(section=>{
          section.dataset.fade=native?'scroll':'timed'
          reveal?.observe(section)
        })
        dispose=()=>{
          reveal?.disconnect()
          fading.forEach(section=>{
            delete section.dataset.fade
            section.classList.remove('at-edge')
          })
        }
      }else{
        let cancelled=false
        let stop=()=>{}
        import('./desktop-motion').then(({desktopMotion})=>{
          if(!cancelled)stop=desktopMotion(sections)
        })
        dispose=()=>{
          cancelled=true
          stop()
          sections.forEach(section=>section.style.removeProperty('opacity'))
        }
      }
    }
    setup()
    mobile.addEventListener('change',setup)
    reduced.addEventListener('change',setup)
    // Follow the section crossing the middle of the viewport without polling layout.
    const tabs=new Map<Element,number>()
    for(const [index,id] of ['home','about','projects','resume'].entries()){
      const el=document.getElementById(id)
      if(el)tabs.set(el,index)
    }
    if(sections.length){
      const projects=document.getElementById('projects')
      if(projects)tabs.delete(projects)
      sections.forEach(el=>{if(!tabs.has(el))tabs.set(el,2)})
    }
    const line=Math.round(innerHeight*.55)
    const tracker=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting)setVisibleTab(tabs.get(entry.target)!)
      }
    },{rootMargin:'-'+line+'px 0px -'+(innerHeight-line-2)+'px 0px'})
    tabs.forEach((_,el)=>tracker.observe(el))
    return ()=>{
      tracker.disconnect()
      dispose()
      mobile.removeEventListener('change',setup)
      reduced.removeEventListener('change',setup)
    }
  },[path])
  return <nav aria-label="Main">
    <span aria-hidden style={{transform:'translateX('+active*100+'%)'}}/>
    {['Home','About Me','Projects','Resume','Contact'].map((name,i)=>
      <Link prefetch={false} key={name} href={['/#home','/#about','/projects','/resume','/contact'][i]}
        aria-current={i===active?'location':undefined}>{name}</Link>)}
  </nav>
}
