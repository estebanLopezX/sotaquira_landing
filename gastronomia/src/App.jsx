import Navbar from './components/Navbar';
import GastroJourney from './components/GastroJourney';
import Footer from './components/Footer';

// Enlace de salto: enfoca la miniatura activa sin mover el recorrido.
const skip = (e) => {
  const b = document.querySelector('#paradas button[aria-current="true"]');
  if (b) { e.preventDefault(); b.focus({ preventScroll: true }); }
};

export default function App() {
  return (
    <>
      <a className="skip" href="#paradas" onClick={skip}>Saltar a los restaurantes</a>
      <GastroJourney nav={<Navbar />} />
      <Footer />
    </>
  );
}
