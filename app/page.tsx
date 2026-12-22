import Profile from './about/profile'
import ContactInfo from './contact-info'
import ProjectsEnd from './projects/end'
import Hero from './hero'
import BagRender from './bag-render'
import Transition from './transitions'
import {getProject} from './projects/catalog'
import ProjectGrid from './projects/project-grid'

export default function Home(){
  return <main>
    <Hero/>
    <div id="projects">
      <BagRender/>
      <ProjectGrid project={getProject('bagalong')!}/>
      <Transition launch/>
      <ProjectGrid project={getProject('nuli')!}/>
      <ProjectGrid project={getProject('swd-adapter')!}/>
      <Transition/>
      <ProjectGrid project={getProject('power-meter')!}/>
      <ProjectGrid project={getProject('audio-analyzer')!}/>
      <Profile/>
      <ContactInfo/>
      <ProjectsEnd embedded/>
    </div>
  </main>
}
