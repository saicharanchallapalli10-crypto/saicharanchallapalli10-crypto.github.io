import Glass from '../glass'
export default function ResumeSection({embedded=false}:{embedded?:boolean}){
  const Heading=embedded?'h2':'h1'
  return <div id="resume" className={embedded?"resume inline-resume":"resume"}>
    <header><Heading>Resume</Heading>
      <a className="button" download href="/resume.pdf">Download Resume ↓</a>
      <a className="mobile" href="/resume.pdf">View PDF</a>
    </header>
    <Glass className="document">
      <object data="/resume.pdf" type="application/pdf" aria-label="SaiCharan Challapalli resume">
        <a href="/resume.pdf">View PDF</a>
      </object>
    </Glass>
  </div>
}
