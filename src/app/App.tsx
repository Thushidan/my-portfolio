import { useLocation } from 'react-router'
import Hud from '../components/global/Hud'
import MapNav from '../components/global/MapNav'
import RealmBackdrop from '../components/global/RealmBackdrop'
import RouteAnnouncer from '../components/global/RouteAnnouncer'
import ShardFlight from '../components/global/ShardFlight'
import SiteFooter from '../components/global/SiteFooter'
import Toaster from '../components/global/Toaster'
import WandererDock from '../components/wanderer/WandererDock'
import AnimatedRoutes from './AnimatedRoutes'
import Providers from './Providers'

function Shell() {
  const { pathname } = useLocation()
  // The Traveller's shortcut is a plain CV page: no game UI around it.
  const plain = pathname.replace(/\/+$/, '') === '/quick'

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-venom px-5 py-3 font-bold text-void focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      {!plain && <RealmBackdrop />}
      {!plain && <Hud />}
      <main id="main" tabIndex={-1} className="outline-none">
        <AnimatedRoutes />
      </main>
      <SiteFooter plain={plain} />
      {!plain && <MapNav />}
      {!plain && <WandererDock />}
      <Toaster />
      <ShardFlight />
      <RouteAnnouncer />
    </>
  )
}

export default function App() {
  return (
    <Providers>
      <Shell />
    </Providers>
  )
}
