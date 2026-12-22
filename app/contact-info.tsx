const email='challapalli.si@northeastern.edu'

export default function ContactInfo({page=false}:{page?:boolean}){
  const Heading=page?'h1':'h2'
  return <div className="contact-info">
    <Heading>{page?'Contact':'Contact me'}</Heading>
    <p>{page?'SaiCharan Challapalli':'I’m looking to build interesting things with electronics. Have a project in mind?'}</p>
    <a href={'mailto:'+email}>{email}</a>
  </div>
}
