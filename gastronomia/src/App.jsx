import Navbar from './components/Navbar';
import GastroHero from './components/GastroHero';
import FoodJourney from './components/FoodJourney';
import Footer from './components/Footer';

export default function App() {
  return (
    <>
      <a className="skip" href="#donde-comer">Saltar a los restaurantes</a>
      <GastroHero nav={<Navbar />} />
      <main id="contenido">
        <FoodJourney />
      </main>
      <Footer />
    </>
  );
}
