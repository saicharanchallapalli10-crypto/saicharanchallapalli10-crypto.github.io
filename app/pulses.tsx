'use client'
import {useEffect} from 'react'

export default function Pulses(){
  useEffect(()=>{
    const board = document.querySelector('#home .wide')
    const enabled = matchMedia('(hover:hover) and (pointer:fine) and (min-width:901px) and (prefers-reduced-motion:no-preference)')
    const running = new Map<Element,Animation>()
    const held = new Set<Element>()
    let previous: PointerEvent | undefined

    function pulse(path:Element){
      if(running.has(path)) return
      const animation = path.animate([{strokeDashoffset:'9'},{strokeDashoffset:'-101'}],1150)
      running.set(path,animation)
      animation.onfinish = ()=>{
        running.delete(path)
        if(held.has(path)) pulse(path)
      }
    }

    function move(event:PointerEvent){
      if(!enabled.matches || event.pointerType==='touch') return
      const {clientX:x,clientY:y} = event
      const last = previous && event.timeStamp-previous.timeStamp<120 ? previous : event
      previous = event
      const dx=x-last.clientX, dy=y-last.clientY
      // Sample between pointer events so a fast sweep also hits the inner traces.
      const steps=Math.min(160,Math.max(1,Math.ceil(Math.hypot(dx,dy)/8)))
      held.clear()
      for(let i=1;i<=steps;i++){
        const stack=document.elementsFromPoint(last.clientX+dx*i/steps,last.clientY+dy*i/steps)
        for(const target of stack){
          if(target===board) break
          if(!target.matches('.sensor')) continue
          const path=target.nextElementSibling
          if(path){
            pulse(path)
            if(i===steps) held.add(path)
          }
        }
      }
    }
    function leave(){
      previous=undefined
      held.clear()
    }
    function reset(){
      leave()
      running.forEach(animation=>animation.cancel())
      running.clear()
    }
    const home=document.getElementById('home')
    home?.addEventListener('pointermove',move)
    home?.addEventListener('pointerleave',leave)
    window.addEventListener('scroll',leave)
    enabled.addEventListener('change',reset)
    return ()=>{
      reset()
      home?.removeEventListener('pointermove',move)
      home?.removeEventListener('pointerleave',leave)
      window.removeEventListener('scroll',leave)
      enabled.removeEventListener('change',reset)
    }
  },[])
  return null
}
