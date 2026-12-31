import Footer from './footer'
import localFont from 'next/font/local'
const manrope=localFont({
  src:'../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  weight:'200 800',display:'swap',preload:true,variable:'--manrope'
})
import 'lenis/dist/lenis.css'
import './theme.css'
import './projects/projects.css'
import Navigation from './navigation'

export const metadata = {title: 'SaiCharan Challapalli | Electrical Engineering'}

import Glass from './glass'

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en" className={manrope.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:`try {
      if(sessionStorage.getItem('hero-seen'))document.documentElement.dataset.heroSeen='true'
      if(location.pathname==='/')sessionStorage.setItem('hero-seen','1')
    } catch {}`}}/></head>
    <body>
    <Glass className="bar"><Navigation /></Glass>
    {children}
    <Footer/>
  </body></html>
}
