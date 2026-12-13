import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useCarrito } from '../context/CarritoContext.jsx';

const pesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

export default function Carrito() {
  const { items, quitarDelCarrito, vaciarCarrito, precioTotal } = useCarrito();

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-azul">Tu Carrito</h1>

      {items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-linea bg-white p-6 text-center">
          <p className="text-sm text-azul-suave">Todavía no agregaste productos.</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-lg bg-naranja px-4 py-2 text-sm font-extrabold text-[#3A2A14] hover:bg-naranja-fuerte"
          >
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-linea bg-white p-4"
            >
              <div>
                <h2 className="font-extrabold text-azul">{item.nombre}</h2>
                <p className="text-xs text-azul-suave">
                  Cantidad: {item.cantidad} · {pesos.format(item.precio)} c/u
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-extrabold text-azul">
                  {pesos.format(item.precio * item.cantidad)}
                </span>
                <button
                  type="button"
                  onClick={() => quitarDelCarrito(item.id)}
                  className="text-rojo hover:opacity-75"
                  title="Quitar producto"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between rounded-xl border border-linea bg-naranja-tinte p-4">
            <button
              type="button"
              onClick={vaciarCarrito}
              className="text-xs font-bold text-rojo hover:underline"
            >
              Vaciar carrito
            </button>
            <p className="text-lg font-extrabold text-azul">
              Total: {pesos.format(precioTotal)}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}