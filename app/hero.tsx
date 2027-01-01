import Pulses from './pulses'
import Link from 'next/link'
import './hero.css'

// Each route runs from the perimeter toward the central package.
const lanes = [-24,-8,8,24]
const side = [
 ...lanes.map(y=>'M0 '+(126+y)+'H164l231 231V420'),
 'M0 268H180L272 360H450',
 'M0 315H170L247 392H450',
 'M0 424H450',
 ...lanes.map(y=>'M0 '+(526+y)+'H130l58 -58H450'),
 'M0 649H95L224 520H450',
 'M0 812H110L210 712V638L296 552H450',
 'M180 900V798L310 668V620L370 560V530',
 'M212 900V808L334 686V642L410 566V530'
]
const top = [
 ...lanes.map(x=>'M'+(308+x)+' 0V130l175 175V450'),
 'M446 0V138L554 246V450',
 'M590 0V174L640 224V450',
 'M850 0V236L800 286V450', 'M760 0V165L785 190H830',
 'M984 0V106L882 208V450',
 'M1124 0V130L970 284V450'
]
const mobile = [
 ...lanes.slice(0,3).map(x=>'M'+(85+x*.72)+' 0V206l32 32V420'),
 ...lanes.slice(1).map(x=>'M'+(315+x*.72)+' 0V206l-32 32V420'),
 'M166 0V195l20 20V420', 'M234 0V195l-20 20V420', 'M194 0V145l12 12H218'
]

function Trace({d,i}:{d:string,i:number}){
  return <g className="route" style={{'--lag':(i%5)*40+'ms',animationDelay:'var(--lag)'} as React.CSSProperties}>
    <path d={d} pathLength="100" className="wire"/>
    <path d={d} pathLength="100" className="spark"/>
    <path d={d} className="sensor"/>
    <path d={d} pathLength="100" className="response"/>
  </g>
}
const symbols = [
 'M-24 0h6l3 -7 6 14 6 -14 6 14 6 -14 6 14 3 -7h6',
 'M-24 0H-4M-4 -12V12M4 -12V12M4 0H24',
 'M-24 0h4a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0h4',
 'M-24 0H-8V-10L8 0L-8 10V0M8 -11V11M8 0H24'
]
function Part({x,y,n,vertical=false}:{x:number,y:number,n:number,vertical?:boolean}){
  return <g transform={'translate('+x+' '+y+') rotate('+(vertical?90:0)+')'}>
    <g className="part">
      <rect x="-24" y="-10" width="48" height="20" stroke="none" fill="white"/>
      <path d={symbols[n]}/>
      {[-24,24].map(cx=><circle key={cx} cx={cx} r="3" fill="white"/>)}
    </g>
  </g>
}
// The package masks the timing path between the two banks of pads.
// Pin centres and trace centre lines use the same lane offsets.
function Chip({x,y,label,vertical=false,connector=false}:{
  x:number,y:number,label:string,vertical?:boolean,connector?:boolean
}){
  return <g transform={'translate('+x+' '+y+') rotate('+(vertical?90:0)+')'}>
    <g className="part chip" fill="#f9f9f9">
      {lanes.map(y=><g key={y}>
        {[-1,1].map(sign=><g key={sign} transform={'translate(0 '+y+') scale('+sign+' 1)'}>
          <rect x="23" y="-4" width="16" height="8" rx="1.5" fill="#d5d5d5"/>
          <path d="M24 0H34"/>
        </g>)}
      </g>)}
      <rect x="-25" y="-34" width="50" height="68" rx="5" fill={connector?'white':'#efefef'}/>
      {connector?lanes.map(y=><g key={y}>
        {[-13,13].map(x=><g key={x}>
          <path d={'M'+(x<0?-25:25)+' '+y+'H'+x}/>
          <circle cx={x} cy={y} r="5" fill="#d1d1d1"/>
          <circle cx={x} cy={y} r="1.8" fill="white"/>
        </g>)}
      </g>):<>
        <circle cx="-16" cy="-25" r="3" fill="#383838"/>
        <path d="M-6 -34a6 6 0 0 0 12 0" fill="white"/>
        <text textAnchor="middle" y="4" stroke="none" fill="#333333" fontSize="12" fontFamily="monospace"
          transform={label==='U4'||label==='U5'?'rotate(180)':undefined}>{label}</text>
      </>}
    </g>
  </g>
}
function Transistor({mosfet}:{mosfet:boolean}){
  return <g className="part transistor">
    <circle cx="-10" cy="0" r="26" fill="white"/>
    {mosfet ? <>
      <path d="M0 -26V-13H-11M0 26V13H-11M-11 -16v6m0 7v6m0 7v6M-16 -16V16M-36 0H-16M-11 0H0V13"/>
      <path d="M-10 0L-4 -3V3Z" fill="#383838" strokeWidth="1"/>
      <circle cx="0" cy="13" r="2" fill="#383838"/>
    </> : <>
      <path d="M0 -26V-16L-15 -6M-15 6L0 16V26M-36 0H-15"/>
      <path d="M-15 -15V15" strokeWidth="3.5"/>
      <path d="M0 16L-10 14L-6 8Z" fill="#383838" strokeWidth="1"/>
    </>}
  </g>
}

function Circuit({compact=false}:{compact?:boolean}){
  return <svg aria-hidden="true" className={compact?'pcb phone':'pcb wide'}
    viewBox={compact?'0 0 400 840':'0 0 1440 900'} preserveAspectRatio="none">
    {[0,1].map(k=><g key={k} transform={k?(compact?'rotate(180 200 420)':'rotate(180 720 450)'):undefined}>
      {(compact?mobile:[...side,...top]).map((d,i)=><Trace key={d} d={d} i={i+k}/>)}
      {compact?<>
        <g transform="translate(234 157)">
          <g className="mobile-symbol"><Transistor mosfet={k===1}/></g>
        </g>
        <g transform="translate(85 157)">
          <g className="mobile-symbol"><Chip x={0} y={0} label={k?'U4':'U3'} vertical/></g>
        </g>
        <g transform="translate(315 157)">
          <g className="mobile-symbol"><Chip x={0} y={0} label={k?'U5':'U1'} vertical/></g>
        </g>
        <g transform="translate(166 157)">
          <g className="mobile-symbol"><Part x={0} y={0} n={k?3:0} vertical/></g>
        </g>
      </>:<>
        <g transform="translate(850 190)"><Transistor mosfet={k===1}/></g>
        <Part x={86} y={315} n={k}/>
        <Part x={242} y={424} n={2}/>
        <Part x={80} y={268} n={3}/>
        <Part x={70} y={424} n={1-k}/>
        <Part x={46} y={649} n={3}/>
        <Part x={1124} y={68} n={3} vertical/>
        <Part x={446} y={79} n={2} vertical/>
        <Part x={984} y={58} n={k} vertical/>
        <Chip x={95} y={126} label={k?'J1':'U1'} connector={!!k}/>
        <Chip x={69} y={526} label={k?'U5':'U2'}/>
        <Chip x={308} y={69} label={k?'U4':'U3'} vertical/>
      </>}
    </g>)}
  </svg>
}
const links = [
 ['Resume','/resume','M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h5'],
 ['LinkedIn','https://www.linkedin.com/in/saicharan-challapalli-546771422/','M4 9v11M4 4v.3M10 20V9m0 5c0-6 9-7 9 0v6'],
 ['GitHub','https://github.com/saicharanchallapalli10-crypto','M9 22v-4c-4 1-4-2-6-2m12 6v-4q0-1-1-2c6-1 8-6 5-10l-.3-4-4 2q-3-1-6 0l-4-2L5 6c-3 4-1 9 5 10l-1 2'],
 ['Contact','/contact','M2 5h20v14H2zM2 6l10 8 10-8']
]
export default function Hero(){
  return <section id="home" aria-labelledby="name"><div className="hero-scene">
    <Circuit/><div className="mobile-board"><Circuit compact/></div><Pulses/>
    <div className="package">
      <div className="identity">
        <h1 id="name" aria-label="SaiCharan Challapalli">
          {['SaiCharan','Challapalli'].map((word,w)=>
            <span key={word} aria-hidden="true" className="word">
              {Array.from(word,(letter,i)=>
                <span className="letter" key={i} style={{animationDelay:(210+(w*9+i)*21)+'ms'}}>{letter}</span>)}
            </span>)}
        </h1>
        <p>Electrical Engineering <span>·</span> Northeastern University</p>
        <div className="quick">{links.map(([label,url,d])=>
          <Link prefetch={false} key={label} href={url}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={label==='LinkedIn'?3:1.8} strokeLinejoin="round" strokeLinecap="round"><path d={d}/></svg>
            {label}
          </Link>)}</div>
      </div>
    </div>
    <a className="explore" href="#about">About me <span aria-hidden="true">↓</span></a>
  </div></section>
}
