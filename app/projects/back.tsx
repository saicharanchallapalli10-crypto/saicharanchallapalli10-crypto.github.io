'use client'
import {useRouter} from 'next/navigation'
export default function Back(){
  const router=useRouter()
  return <a className="back" href="/projects" onClick={event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    if(history.length>1 && document.referrer && new URL(document.referrer).origin===location.origin){
      event.preventDefault()
      router.back()
    }
  }}>← Back</a>
}
