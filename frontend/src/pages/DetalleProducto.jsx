import { Link, useParams } from 'react-router-dom';

export default function DetalleProducto() {
  const { id } = useParams();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="text-sm font-bold text-azul-suave hover:text-azul">
        ← Volver al catálogo
      </Link>
      <h1 className="mt-4 text-2xl font-extrabold text-azul">
        Detalle del producto #{id}
      </h1>
      <p className="mt-2 text-sm text-azul-suave">
        Acá va la vista completa del producto conectada a api.obtenerProducto(id).
      </p>
    </main>
  );
}