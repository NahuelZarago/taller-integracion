import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCarrito } from '../context/CarritoContext.jsx';

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const { cantidadTotal } = useCarrito();

  return (
    <header className="sticky top-0 z-10 border-b border-linea bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FFD37E]">
            🐾
          </span>
          <span className="text-lg font-extrabold text-azul">
            Pet<span className="text-naranja-fuerte">Market</span> Club
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <Link
            to="/"
            className="font-bold text-azul hover:text-naranja-fuerte"
          >
            Catálogo
          </Link>

          <Link
            to="/carrito"
            className="relative flex items-center gap-2 rounded-full bg-naranja-tinte px-3 py-1.5 font-extrabold text-azul hover:bg-naranja/30"
          >
            <ShoppingCart className="h-4 w-4 text-naranja-fuerte" />
            <span>Carrito</span>
            {cantidadTotal > 0 && (
              <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-naranja-fuerte px-1 text-xs text-white">
                {cantidadTotal}
              </span>
            )}
          </Link>

          {!usuario ? (
            <Link
              to="/ingresar"
              className="rounded-full bg-naranja-fuerte px-4 py-1.5 font-semibold text-white transition hover:opacity-95"
            >
              Ingresar
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <span className="font-medium text-azul">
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
  );
}