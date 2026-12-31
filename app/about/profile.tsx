import PhotoImage from '../photo'
import './profile.css'

export default function Profile({standalone=false}:{standalone?:boolean}){
  const Heading=standalone?'h1':'h2'
  return <section id="about" className={standalone?'profile':'profile intro-profile'} aria-labelledby="about-title">
    <PhotoImage sizes="(max-width:700px) 52vw, 320px" className="glass" src="/images/Headshot.jpg" alt="SaiCharan Challapalli"/>
    <div>
      <Heading id="about-title">About me</Heading>
      <p>I’m SaiCharan Challapalli, a second-year electrical engineering student at Northeastern University. I’m interested in how electronics are designed and manufactured.</p>
      <p>I work on the NULI avionics team at AerospaceNU. My favorite part of engineering is taking an idea from a sketch to a working prototype, especially when it brings together robotics and embedded systems.</p>
    </div>
    {!standalone && <a className="explore" href="#projects">See my projects <span aria-hidden="true">↓</span></a>}
  </section>
}
