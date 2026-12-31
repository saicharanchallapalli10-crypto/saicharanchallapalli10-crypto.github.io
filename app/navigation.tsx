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
        const reveal=new IntersectionObserver(entries=>{
          for(const entry of entries){
            if(!entry.isIntersecting)continue
            reveal.unobserve(entry.target)
            entry.target.classList.remove('pending-reveal')
            if(entry.boundingClientRect.top<0)continue
            entry.target.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],
              {duration:400,easing:'cubic-bezier(.2,.65,.3,1)'})
          }
        },{rootMargin:'0px 0px -'+Math.round(innerHeight*.1)+'px 0px'})
        const below=sections.filter(section=>section.getBoundingClientRect().top>=innerHeight)
        below.forEach(section=>{
          section.classList.add('pending-reveal')
          reveal.observe(section)
        })
        dispose=()=>{
          reveal.disconnect()
          below.forEach(section=>section.classList.remove('pending-reveal'))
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
