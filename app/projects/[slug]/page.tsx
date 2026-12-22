import {notFound} from 'next/navigation'
import {projects,getProject} from '../catalog'
import ProjectGrid from '../project-grid'

type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){
  return projects.filter(p=>p.slug!=='bagalong').map(p=>({slug:p.slug}))
}
export async function generateMetadata({params}:Props){
  return {title:getProject((await params).slug)?.name+' | SaiCharan Challapalli'}
}
export default async function Report({params}:Props){
  const project=getProject((await params).slug)
  if(!project)notFound()
  return <main><ProjectGrid project={project} detail/></main>
}
