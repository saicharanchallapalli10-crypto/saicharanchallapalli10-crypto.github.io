'use client'
import {useEffect,useRef} from 'react'

export const mobileMedia='(max-width:900px), (any-pointer:coarse)'

// Keep media URLs out of the preload scanner until the viewer approaches.
export function useFilm(file:'highlights'|'bagalong'|'drive'){
  const ref=useRef<HTMLVideoElement>(null)
  useEffect(()=>{
    const player=ref.current!
    const render=file!=='drive'
    const mobile=matchMedia(mobileMedia).matches
    const rate=render && !mobile ? .85 : 1
    player.defaultPlaybackRate=player.playbackRate=rate
    if(file==='highlights')player.muted=true
    function exclusive(){
      document.querySelectorAll('video').forEach(other=>{
        if(other!==player && !other.paused)other.pause()
      })
    }
    const nearby=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      nearby.disconnect()
      const suffix=mobile?(render?'-30':'-mobile'):''
      player.poster='/bagalong/'+(file==='bagalong'?'poster':file)+'.jpg'
      const mp4=player.canPlayType('video/mp4')
      player.src='/bagalong/'+file+(mp4?suffix+'.mp4':'.webm')
    },{rootMargin:'400px 0px'})
    const visibility=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)player.pause()
    })
    nearby.observe(player)
    visibility.observe(player)
    player.addEventListener('play',exclusive)
    return ()=>{
      nearby.disconnect()
      visibility.disconnect()
      player.removeEventListener('play',exclusive)
      player.pause()
    }
  },[file])
  return ref
}
