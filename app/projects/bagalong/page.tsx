import ProjectGrid from '../project-grid'
import {getProject} from '../catalog'
export const metadata={title:'BagAlong | SaiCharan Challapalli'}
export default function BagAlong(){
  return <main><ProjectGrid project={getProject('bagalong')!} detail/></main>
}
