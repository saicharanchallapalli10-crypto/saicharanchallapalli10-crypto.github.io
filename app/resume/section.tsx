'use client'
import {useEffect,useRef,useState} from 'react'
import Glass from '../glass'
export default function ResumeSection({embedded=false}:{embedded?:boolean}){
  const section=useRef<HTMLDivElement>(null)
  const [show,setShow]=useState(false)
  useEffect(()=>{
    const wide=matchMedia('(min-width:761px)')
    let near=false
    const update=()=>setShow(wide.matches && near)
    const observer=new IntersectionObserver(([entry])=>{near=entry.isIntersecting;update()},{rootMargin:'600px'})
    observer.observe(section.current!)
    wide.addEventListener('change',update)
    return ()=>{wide.removeEventListener('change',update);observer.disconnect()}
  },[])
  const Heading=embedded?'h2':'h1'
  return <div ref={section} id="resume" className={embedded?"resume inline-resume":"resume"}>
    <header><Heading>Resume</Heading>
      <a className="button" download href="/resume.pdf">Download Resume ↓</a>
      <a className="mobile" href="/resume.pdf">View PDF</a>
    </header>
    <Glass className="document">
      <object data={show?"/resume.pdf":undefined} type="application/pdf" aria-label="SaiCharan Challapalli resume">
        <a href="/resume.pdf">View PDF</a>
      </object>
    </Glass>
  </div>
}
