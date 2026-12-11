import Navbar from './components/Navbar';
import RoutesHero from './components/RoutesHero';

export default function App() {
  return (
    <>
      <a className="skip" href="#rutas-tematicas">Saltar a las rutas temáticas</a>
      <main><RoutesHero nav={<Navbar ctaHref="#rutas-tematicas" />} /></main>
    </>
  );
}
