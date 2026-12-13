import { Route, Routes } from 'react-router-dom';
import { CarritoProvider } from './context/CarritoContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import Catalogo from './pages/Catalogo.jsx';
import Ingresar from './pages/Ingresar.jsx';
import DetalleProducto from './pages/DetalleProducto.jsx';
import Carrito from './pages/Carrito.jsx';

export default function App() {
  return (
    <CarritoProvider>
      <div className="flex min-h-screen flex-col bg-crema text-azul">
        <Navbar />

        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Catalogo />} />
            <Route path="/ingresar" element={<Ingresar />} />
            <Route path="/producto/:id" element={<DetalleProducto />} />
            <Route path="/carrito" element={<Carrito />} />

            {/* Ruta placeholder para HU-03 de Luciano */}
            <Route
              path="/completar-perfil"
              element={
                <RutaProtegida rolRequerido="CLIENTE">
                  <div className="mx-auto max-w-md px-4 py-12 text-center text-sm">
                    Formulario de completar perfil (HU-03)
                  </div>
                </RutaProtegida>
              }
            />

            {/* Ruta placeholder para tu HU-05 */}
            <Route
              path="/direcciones"
              element={
                <RutaProtegida rolRequerido="CLIENTE">
                  <div className="mx-auto max-w-2xl px-4 py-12 text-center text-sm">
                    Gestión de direcciones de envío (HU-05)
                  </div>
                </RutaProtegida>
              }
            />

            {/* Ruta placeholder para panel administrador (RF-07) */}
            <Route
              path="/admin"
              element={
                <RutaProtegida rolRequerido="ADMINISTRADOR">
                  <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm">
                    Panel de Administración
                  </div>
                </RutaProtegida>
              }
            />
          </Routes>
        </div>

        <Footer />
      </div>
    </CarritoProvider>
  );
}