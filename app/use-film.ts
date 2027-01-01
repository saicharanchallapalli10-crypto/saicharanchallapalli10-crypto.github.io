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
    const intro=file==='highlights'
    player.defaultPlaybackRate=player.playbackRate=intro ? .5 : rate
    function updateSpeed(){
      // The opening title cuts to the following demo at two seconds.
      const speed=player.currentTime<2 ? .5 : rate
      if(player.playbackRate!==speed)player.playbackRate=speed
    }
    if(intro){
      player.muted=true
      player.addEventListener('timeupdate',updateSpeed)
      player.addEventListener('seeked',updateSpeed)
    }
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
      player.removeEventListener('timeupdate',updateSpeed)
      player.removeEventListener('seeked',updateSpeed)
      player.pause()
    }
  },[file])
  return ref
}
