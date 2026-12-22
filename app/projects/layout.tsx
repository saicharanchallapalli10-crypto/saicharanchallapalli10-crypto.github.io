'use client'
import {usePathname} from 'next/navigation'
import ContactInfo from '../contact-info'

export default function ProjectsLayout({children}:{children:React.ReactNode}){
  const path=usePathname()
  return <>{children}{path.startsWith('/projects/') && <ContactInfo/>}</>
}
