// Distances are fractions of the section's height. Read geometry only on resize.
export function followScroll(section:HTMLElement,lead:number,span:number,draw:(value:number)=>void,
  settle?:{enter:number,leave:number,replayFromBelow?:boolean}){
  let frame=0, previous=0, progress=0, start=0, travel=1
  let settled=false, returning=false, top=0, bottom=0
  function move(now:number){
    frame=0
    const y=window.scrollY
    if(settle?.replayFromBelow){
      // Rearm only after the whole section has left the viewport.
      if(y>=bottom){
        returning=true
        settled=false
        previous=progress=0
        draw(0)
        return
      }
      if(y<=top)returning=false
    }
    const position=((returning?2*top-y:y)-start)/travel
    // Separate entry and release points keep small reversals from restarting the intro.
    if(settle)settled=position>=(settled?settle.leave:settle.enter)
    const target=settled?1:Math.min(1,Math.max(0,position))
    const dt=previous?Math.min(40,now-previous):16
    previous=now
    const delta=target-progress
    const limit=dt/760
    const step=delta*(1-Math.exp(-dt/105))
    progress=Math.abs(delta)<.001?target:progress+Math.max(-limit,Math.min(limit,step))
    draw(progress)
    if(progress!==target)frame=requestAnimationFrame(move)
    else previous=0
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(move)
  }
  const size=new ResizeObserver(()=>{
    top=section.getBoundingClientRect().top+window.scrollY
    bottom=top+section.offsetHeight
    start=top-section.offsetHeight*lead
    travel=section.offsetHeight*span
    schedule()
  })
  size.observe(section)
  size.observe(document.body)
  window.addEventListener('scroll',schedule,{passive:true})
  return ()=>{
    size.disconnect()
    window.removeEventListener('scroll',schedule)
    cancelAnimationFrame(frame)
  }
}
