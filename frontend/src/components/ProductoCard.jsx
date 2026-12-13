import { Link } from 'react-router-dom';
import { useCarrito } from '../context/CarritoContext.jsx';

const ESTADOS = {
  DISPONIBLE: { texto: 'En stock', clase: 'text-verde', punto: 'bg-verde' },
  STOCK_BAJO: { texto: 'Ultimas unidades', clase: 'text-naranja-fuerte', punto: 'bg-naranja' },
  SIN_STOCK: { texto: 'Sin stock por ahora', clase: 'text-rojo', punto: 'bg-rojo' },
};

const pesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

export default function ProductoCard({ producto }) {
  const { agregarAlCarrito } = useCarrito();
  const estado = ESTADOS[producto.estadoStock] ?? ESTADOS.SIN_STOCK;
  const hayStock = producto.stock > 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-linea bg-white">
      <Link
        to={`/producto/${producto.id}`}
        className="grid aspect-[4/3] place-items-center bg-naranja-tinte text-4xl transition hover:opacity-90"
      >
        🐾
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex flex-wrap gap-1">
          {producto.etiquetas?.slice(0, 3).map((e) => (
            <span
              key={e.id}
              className="rounded-full bg-azul-tinte px-2 py-0.5 text-[11px] font-bold text-azul"
            >
              {e.nombre}
            </span>
          ))}
        </div>

        <Link
          to={`/producto/${producto.id}`}
          className="mt-1 font-extrabold leading-tight text-azul hover:text-naranja-fuerte"
        >
          {producto.nombre}
        </Link>

        <p className="text-lg font-extrabold tabular-nums text-azul">
          {pesos.format(producto.precio)}
        </p>

        <p className={`flex items-center gap-2 text-xs font-bold ${estado.clase}`}>
          <span className={`h-2 w-2 rounded-full ${estado.punto}`} />
          {estado.texto}
          {producto.estadoStock === 'STOCK_BAJO' && ` (${producto.stock})`}
        </p>

        <button
          type="button"
          disabled={!hayStock}
          onClick={() => hayStock && agregarAlCarrito(producto)}
          className={`mt-auto rounded-lg py-2 text-sm font-extrabold transition ${
            hayStock
              ? 'bg-naranja text-[#3A2A14] hover:bg-naranja-fuerte active:scale-[0.99]'
              : 'border border-azul-tinte bg-white text-azul'
          }`}
        >
          {hayStock ? 'Agregar al carrito' : 'Avisame cuando haya'}
        </button>
      </div>
    </article>
  );
}