import Image from 'next/image'

const dimensions:Record<string,[number,number]>={
  '/images/Headshot.jpg':[576,576],
  '/images/aeropcb.png':[1036,648],
  '/images/Audiosensepcb.png':[1185,643],
  '/images/Powersense.png':[1023,615],
  '/images/nuli.png':[1176,728],
  '/images/c++preview.png':[1887,1026],
  '/images/c++main.png':[1909,586],
  '/images/corner-preview.JPG':[4284,2597],
  '/images/corner-main.JPG':[1710,3173],
  '/images/corner-wiring.jpg':[1179,663],
  '/bagalong/highlights.jpg':[1280,720],
  '/bagalong/team.jpg':[1536,2048]
}
export default function PhotoImage({src,alt,className,sizes='(max-width:760px) 90vw, 50vw'}:{
  src:string,alt:string,className?:string,sizes?:string
}){
  const path=src.replace(/^\.\//,'/')
  const [width,height]=dimensions[path]??[1280,800]
  return <Image src={path} alt={alt} className={className} width={width} height={height}
    loading="lazy" decoding="async" sizes={sizes}/>
}
