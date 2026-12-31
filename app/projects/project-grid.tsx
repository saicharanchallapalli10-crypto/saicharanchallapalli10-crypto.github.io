import PhotoImage from '../photo'
import type {Project} from './catalog'
import Back from './back'
import {Film,Model} from './media'

function Photo({src,caption}:{src:string,caption:string}){
  return <figure><PhotoImage src={src} alt={caption}/>
    <figcaption>{caption}</figcaption></figure>
}

function Gallery({project:p,detail}:{project:Project,detail:boolean}){
  if(p.slug==='bagalong')return <>
    <Film render detail={detail}/>
    <Film detail={detail}/>
    <Photo src="/bagalong/team.jpg" caption="Me with the prototype"/>
  </>
  if(!p.previewImage)return <div className="missing">&lt;TODO&gt; Add project media</div>
  return <>
    {p.model3D && <figure>
      <Model src={p.model3D} poster={p.previewImage} name={p.name}/>
      <figcaption>3D board model{p.modelNote && ' · Earlier revision'}</figcaption>
    </figure>}
    {(detail || !p.model3D) && <Photo src={p.previewImage} caption={p.model3D?'Board layout':p.name}/>}
    {p.detailImage && <Photo src={p.detailImage} caption={p.projectLink?'Simulator interface':'Arcade game'}/>}
    {p.detailImage2 && <Photo src={p.detailImage2} caption="Sensor wiring"/>}
  </>
}

export default function ProjectGrid({project:p,detail=false}:{project:Project,detail?:boolean}){
  const bullets=detail?p.work:(p.highlights??p.work.slice(0,3))
  return <section className={'project-section'+(detail?' report':'')} id={p.slug}>
    {detail && <><Back/><h1>{p.name}</h1></>}
    <div className="project-grid">
      <div className="media-stack"><Gallery project={p} detail={detail}/></div>
      <div className="project-copy">
        {detail && p.model3D && p.paragraphs?.length ? <div className="original-report">
          {p.paragraphs.map(text=><p key={text}>{text}</p>)}
          {p.keyDecisions?.length && <>
            <h3>Key design decisions</h3>
            <ul>{p.keyDecisions.map(item=><li key={item}>{item}</li>)}</ul>
          </>}
          {p.revisionNotes && <details>
            <summary>{p.revisionNotes.title}</summary>
            {p.revisionNotes.groups.map(group=><div key={group.heading}>
              <h3>{group.heading}</h3>
              <ul>{group.items.map(item=><li key={item}>{item}</li>)}</ul>
            </div>)}
          </details>}
        </div> : <>
        {detail?<h2>Overview</h2>:<h2>{p.name}</h2>}
        <p>{detail?p.overview:(p.brief??p.summary)}</p>
        <h3>What I did</h3>
        <ul>{bullets.map(line=><li key={line}>{line.includes(' — ')?<><strong>{line.split(' — ')[0]}.</strong> {line.split(' — ')[1]}</>:line}</li>)}</ul>
        {detail?<>
          {p.tech.length>0 && <><h3>Key parts &amp; tech</h3>
            <ul className="chips">{p.tech.map(label=><li key={label}>{label}</li>)}</ul></>}
          {p.notes?.map(note=><p className="project-note" key={note}>{note}</p>)}
          {p.projectLink && <a href={p.projectLink.url}>GitHub repository →</a>}
        </>:<a className="button" href={p.href}>Click for more details →</a>}
        </>}
      </div>
    </div>
  </section>
}
