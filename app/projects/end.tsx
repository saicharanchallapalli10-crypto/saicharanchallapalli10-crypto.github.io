import PhotoImage from '../photo'
import ContactInfo from '../contact-info'

import ResumeSection from '../resume/section'
import {projects} from './catalog'

export default function ProjectsEnd({embedded=false}:{embedded?:boolean}){
  const Heading=embedded?'h2':'h1'
  return <><div className="catalog" id="all-projects">
    <Heading>Projects</Heading>
    <div className="cards">{projects.map(p=>
      <a className="glass card" key={p.slug} href={p.href}>
        {p.previewImage?<PhotoImage sizes="(max-width:760px) 90vw, (max-width:1050px) 45vw, 30vw" src={p.previewImage} alt=""/>:<div className="missing">&lt;TODO&gt; Board image</div>}
        <h2>{p.name}</h2><p>{p.summary}</p><span className="dates">{p.dateRange.replace(" - "," – ")}</span>
        <span className="card-action">See more details <span aria-hidden="true">→</span></span>
      </a>)}</div>
  </div>

  <ContactInfo/>
  <ResumeSection embedded/></>
}
