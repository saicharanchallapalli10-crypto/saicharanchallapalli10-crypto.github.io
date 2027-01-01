'use client'
import {useEffect,useRef,useState} from 'react'
import {followScroll} from './follow-scroll'
import './transitions.css'

function Rocket(){
  return <svg className="launch-art" viewBox="0 0 480 420" aria-hidden="true">
    <g fill="none" stroke="#dadada">
      <ellipse cx="240" cy="210" rx="217" ry="86" transform="rotate(-28 240 210)"/>
      <circle cx="240" cy="210" r="151" strokeDasharray="2 7"/>
      <path d="M40 210H440M240 16V404" strokeDasharray="5 8"/>
    </g>
    <g className="tracking-dot">
      <circle cx="391" cy="210" r="10" fill="#f8f7f3" stroke="#aaa"/>
      <circle cx="391" cy="210" r="4" fill="#161616"/>
    </g>
    <g className="rocket">
      <path fill="#ddd" d="M226 267L240 389 254 267Z"/>
      <path fill="#444" d="M231 267L240 338 249 267Z"/>
      <g fill="#161616" stroke="#161616" strokeWidth="2" strokeLinejoin="round">
        <path d="M216 198L191 239V268L220 247H260L289 268V239L264 198Z"/>
        <path d="M223 247L219 267H261L257 247Z"/>
        <path fill="white" d="M240 51Q201 95 218 249H262Q279 95 240 51Z"/>
        <path d="M240 51Q226 69 222 91H258Q254 69 240 51Z"/>
        <path d="M216 216H264L263 226H217Z"/>
        <circle cx="240" cy="139" r="15" fill="#eee"/>
        <circle cx="240" cy="139" r="9"/>
        <path d="M240 191L236 246H244Z"/>
      </g>
      {Array.from({length:19},(_,i)=><circle className="particle" style={{animationDelay:-i*.09+'s'}} key={i} cx={240+Math.sin(i*7)*(8+i*1.8)} cy={279+i*7} r={1+i%3} fill="#888"/>)}
    </g>
  </svg>
}

function Instruments({running}:{running:boolean}){
  const [tick,setTick]=useState(0)
  useEffect(()=>{
    if(!running)return
    const timer=setInterval(()=>setTick(t=>t+1),650)
    return ()=>clearInterval(timer)
  },[running])
  const v=9+Math.sin(tick*.8)*.08
  const a=1.8+Math.sin(tick*1.35)*.13
  return <svg className="instruments" viewBox="0 0 760 280" aria-hidden="true">
    <g className="spectrum">
      {Array.from({length:34},(_,i)=>{
        const h=22+Math.pow(Math.sin(i*.29+.3),2)*(145-i*2)+Math.cos(i*2)*12
        return <rect key={i} x={12+9*i} y={212-h} width="6" height={h} rx="3" fill="#191919"
          style={{animationDuration:(.45+(i%7)*.11)+'s',animationDelay:-i*.31+'s'}}/>
      })}
      <path d="M10 224H321" stroke="#999"/>
    </g>
    <g className="meter" stroke="#181818" strokeWidth="3">
      <rect x="411" y="16" width="126" height="238" rx="21" fill="#fff"/>
      <rect x="419" y="24" width="110" height="222" rx="16" fill="#f4f4f4" strokeWidth="1"/>
      <path d="M459 36H489" strokeWidth="7" strokeLinecap="round"/>
      <path d="M470 95L450 139H472L467 169 498 121H477L485 95Z" fill="#161616"/>
      <path d="M474 254V258Q474 272 492 272H562Q583 272 583 248V157Q583 137 603 137H626" fill="none" strokeWidth="7"/>
      <path className="current" d="M626 137H603Q583 137 583 157V248Q583 272 562 272H492Q474 272 474 258V254" fill="none" stroke="white" strokeDasharray="14 310"/>
      <rect x="610" y="127" width="22" height="20" rx="3" fill="white"/>
      <rect x="630" y="77" width="118" height="120" rx="12" fill="white"/>
      <rect x="638" y="85" width="102" height="104" rx="6" fill="#151515"/>
      <g fill="white" stroke="none" fontFamily="monospace" fontSize="19" textAnchor="middle">
        <text x="689" y="114">{v.toFixed(2)} V</text>
        <text x="689" y="143">{a.toFixed(2)} A</text>
        <text x="689" y="172">{(v*a).toFixed(1)} W</text>
      </g>
    </g>
  </svg>
}

export default function Transition({launch=false}:{launch?:boolean}){
  const ref=useRef<HTMLElement>(null)
  const [running,setRunning]=useState(false)
  useEffect(()=>{
    const root=ref.current!
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const mobile=matchMedia('(max-width:900px), (any-pointer:coarse)')
    let dispose=()=>{}
    function sync(){
      dispose()
      if(reduced.matches)return
      const observer=new IntersectionObserver(([entry])=>setRunning(entry.isIntersecting))
      observer.observe(root)
      let cancelled=false
      let stop=()=>{}
      if(launch){
        const rocket=root.querySelector<SVGGElement>('.rocket')!
        const dot=root.querySelector<SVGGElement>('.tracking-dot')!
        const follow=followScroll(root,mobile.matches ? .64 : .46,mobile.matches ? 1.06 : 1.24,p=>{
          rocket.style.transform='translateY('+(270-530*p)+'px)'
          dot.style.transform='rotate('+(-210+360*p)+'deg)'
        })
        stop=()=>{follow();rocket.style.removeProperty('transform');dot.style.removeProperty('transform')}
      }else if(!mobile.matches)import('./desktop-motion').then(({desktopDivider})=>{
        if(!cancelled)stop=desktopDivider(root)
      })
      dispose=()=>{cancelled=true;observer.disconnect();stop();setRunning(false)}
    }
    sync()
    reduced.addEventListener('change',sync)
    mobile.addEventListener('change',sync)
    return ()=>{
      dispose()
      reduced.removeEventListener('change',sync)
      mobile.removeEventListener('change',sync)
    }
  },[launch])
  return <section ref={ref} className={'divider '+(launch?'launch':'bench')+(running?' live':'')}>
    <div className="divider-inner">
      <h2>{launch?'Avionics':'Personal Projects'}</h2>
      {launch?<Rocket/>:<Instruments running={running}/>}
    </div>
  </section>
}
