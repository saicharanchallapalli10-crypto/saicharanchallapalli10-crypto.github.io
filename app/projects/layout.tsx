import ContactInfo from '../contact-info'

export default function ProjectsLayout({children}:{children:React.ReactNode}){
  return <>{children}<footer><ContactInfo/></footer></>
}
