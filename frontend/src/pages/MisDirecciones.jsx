import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

const FORM_INICIAL = {
  etiqueta: 'Casa',
  calle: '',
  numero: '',
  pisoDepto: '',
  ciudad: 'Concepción del Uruguay',
  provincia: 'Entre Ríos',
  codigoPostal: '3260',
  referencia: '',
  predeterminada: false,
};

export default function MisDirecciones() {
  const [direcciones, setDirecciones] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  async function cargarDirecciones() {
    try {
      setCargando(true);
      const res = await api.listarDirecciones();
      setDirecciones(res.direcciones);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarDirecciones();
  }, []);

  function manejarCambio(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function empezarEdicion(dir) {
    setEditandoId(dir.id);
    setForm({
      etiqueta: dir.etiqueta,
      calle: dir.calle,
      numero: dir.numero,
      pisoDepto: dir.pisoDepto || '',
      ciudad: dir.ciudad,
      provincia: dir.provincia,
      codigoPostal: dir.codigoPostal,
      referencia: dir.referencia || '',
      predeterminada: dir.predeterminada,
    });
    setError('');
  }

  function cancelarEdicion() {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setError('');
  }

  async function manejarSubmit(e) {
    e.preventDefault();
    setError('');
    setGuardando(true);

    try {
      if (editandoId) {
        await api.actualizarDireccion(editandoId, form);
      } else {
        await api.crearDireccion(form);
      }
      setEditandoId(null);
      setForm(FORM_INICIAL);
      await cargarDirecciones();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function marcarPredeterminada(id) {
    setError('');
    try {
      await api.actualizarDireccion(id, { predeterminada: true });
      await cargarDirecciones();
    } catch (err) {
      setError(err.message);
    }
  }

  async function borrar(id) {
    setError('');
    try {
      await api.eliminarDireccion(id);
      if (editandoId === id) cancelarEdicion();
      await cargarDirecciones();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">Mis direcciones</h1>
      <p className="mt-1 text-sm text-azul-suave">
        Guardá y editá tus direcciones de envío para usarlas al comprar.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {/* Formulario */}
        <form
          onSubmit={manejarSubmit}
          className="rounded-2xl border border-linea bg-white p-5 shadow-sm"
        >
          <h2 className="mb-4 text-base font-bold">
            {editandoId ? 'Editar dirección' : 'Agregar nueva dirección'}
          </h2>

          <div className="space-y-3 text-sm">
            <div>
              <label className="mb-1 block font-medium">Etiqueta *</label>
              <input
                name="etiqueta"
                value={form.etiqueta}
                onChange={manejarCambio}
                placeholder="Ej: Casa, Trabajo"
                required
                className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="mb-1 block font-medium">Calle *</label>
                <input
                  name="calle"
                  value={form.calle}
                  onChange={manejarCambio}
                  required
                  className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Número *</label>
                <input
                  name="numero"
                  value={form.numero}
                  onChange={manejarCambio}
                  required
                  className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block font-medium">Piso / Depto</label>
                <input
                  name="pisoDepto"
                  value={form.pisoDepto}
                  onChange={manejarCambio}
                  placeholder="Opcional"
                  className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Código postal *</label>
                <input
                  name="codigoPostal"
                  value={form.codigoPostal}
                  onChange={manejarCambio}
                  required
                  className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block font-medium">Ciudad *</label>
                <input
                  name="ciudad"
                  value={form.ciudad}
                  onChange={manejarCambio}
                  required
                  className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Provincia *</label>
                <input
                  name="provincia"
                  value={form.provincia}
                  onChange={manejarCambio}
                  required
                  className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-medium">Referencia</label>
              <input
                name="referencia"
                value={form.referencia}
                onChange={manejarCambio}
                placeholder="Entre calles, timbre, color de portón..."
                className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                name="predeterminada"
                checked={form.predeterminada}
                onChange={manejarCambio}
              />
              <span>Usar como dirección predeterminada</span>
            </label>
          </div>

          <div className="mt-5 flex gap-2">
            <button
              type="submit"
              disabled={guardando}
              className="flex-1 rounded-xl bg-naranja-fuerte px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
            >
              {guardando
                ? 'Guardando...'
                : editandoId
                  ? 'Guardar cambios'
                  : 'Guardar dirección'}
            </button>
            {editandoId && (
              <button
                type="button"
                onClick={cancelarEdicion}
                className="rounded-xl border border-linea px-4 py-2 text-sm font-semibold hover:bg-gray-50"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        {/* Listado */}
        <div className="space-y-3">
          {cargando ? (
            <p className="text-sm text-azul-suave">Cargando direcciones...</p>
          ) : direcciones.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-linea bg-white p-6 text-center text-sm text-azul-suave">
              Todavía no guardaste ninguna dirección de envío.
            </div>
          ) : (
            direcciones.map((dir) => (
              <article
                key={dir.id}
                className="rounded-2xl border border-linea bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold">{dir.etiqueta}</h3>
                      {dir.predeterminada && (
                        <span className="rounded-full bg-[#FFD37E] px-2.5 py-0.5 text-xs font-semibold">
                          Predeterminada
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm">
                      {dir.calle} {dir.numero}
                      {dir.pisoDepto ? ` (${dir.pisoDepto})` : ''}
                    </p>
                    <p className="text-xs text-azul-suave">
                      {dir.ciudad}, {dir.provincia} · CP {dir.codigoPostal}
                    </p>
                    {dir.referencia && (
                      <p className="mt-1 text-xs text-azul-suave">
                        Ref: {dir.referencia}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => empezarEdicion(dir)}
                    className="rounded-lg border border-linea px-3 py-1 font-semibold hover:bg-gray-50"
                  >
                    Editar
                  </button>
                  {!dir.predeterminada && (
                    <button
                      type="button"
                      onClick={() => marcarPredeterminada(dir.id)}
                      className="rounded-lg border border-linea px-3 py-1 font-semibold hover:bg-gray-50"
                    >
                      Hacer predeterminada
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => borrar(dir.id)}
                    className="rounded-lg border border-red-200 px-3 py-1 font-semibold text-red-600 hover:bg-red-50"
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </main>
  );
}