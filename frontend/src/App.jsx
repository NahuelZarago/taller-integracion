import { Link, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Catalogo from './pages/Catalogo.jsx';
import Ingresar from './pages/Ingresar.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';

export default function App() {
  const { usuario, cerrarSesion } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-linea bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FFD37E]">
              🐾
            </span>
            <span className="text-lg font-extrabold">
              Pet<span className="text-naranja-fuerte">Market</span> Club
            </span>
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            {!usuario ? (
              <Link
                to="/ingresar"
                className="rounded-full bg-naranja-fuerte px-4 py-1.5 font-semibold text-white transition hover:opacity-95"
              >
                Ingresar
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <span className="font-medium">
                  {usuario.rol === 'ADMINISTRADOR'
                    ? 'Panel Admin'
                    : usuario.nombre || usuario.email}
                </span>
                {usuario.rol === 'CLIENTE' && (
                  <Link to="/direcciones" className="text-azul-suave hover:underline">
                    Mis direcciones
                  </Link>
                )}
                <button
                  type="button"
                  onClick={cerrarSesion}
                  className="rounded-lg border border-linea px-3 py-1 text-xs font-semibold hover:bg-gray-50"
                >
                  Salir
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/ingresar" element={<Ingresar />} />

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

      <footer className="border-t border-linea bg-white py-4 text-center text-xs text-azul-suave">
        Pet Market Club · Concepcion del Uruguay, Entre Rios
      </footer>
    </div>
  );
}