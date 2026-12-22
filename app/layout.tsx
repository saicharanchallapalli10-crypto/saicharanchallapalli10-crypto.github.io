import Footer from './footer'
import '@fontsource-variable/manrope'
import 'lenis/dist/lenis.css'
import './theme.css'
import './projects/projects.css'
import Navigation from './navigation'

export const metadata = {title: 'SaiCharan Challapalli | Electrical Engineering'}

import Glass from './glass'

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en"><body>
    <Glass className="bar"><Navigation /></Glass>
    {children}
    <Footer/>
  </body></html>
}
