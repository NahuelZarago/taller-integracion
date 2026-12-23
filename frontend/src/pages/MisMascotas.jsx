import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

const FORM_INICIAL = {
  nombre: '',
  especie: 'PERRO',
  edad: '',
  tamanio: '',
  condicion: '',
};

const ETIQUETA_ESPECIE = {
  PERRO: 'Perro',
  GATO: 'Gato',
  PEZ: 'Pez',
};

const ETIQUETA_EDAD = {
  CACHORRO: 'Cachorro',
  ADULTO: 'Adulto',
  SENIOR: 'Senior',
};

const ETIQUETA_TAMANIO = {
  PEQUENIO: 'Pequeño',
  MEDIANO: 'Mediano',
  GRANDE: 'Grande',
  GIGANTE: 'Gigante',
};

export default function MisMascotas() {
  const [mascotas, setMascotas] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  async function cargarMascotas() {
    try {
      setCargando(true);
      const res = await api.listarMascotas();
      setMascotas(res.mascotas);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarMascotas();
  }, []);

  function manejarCambio(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function empezarEdicion(mascota) {
    setEditandoId(mascota.id);
    setForm({
      nombre: mascota.nombre,
      especie: mascota.especie,
      edad: mascota.edad || '',
      tamanio: mascota.tamanio || '',
      condicion: mascota.condicion || '',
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

    const payload = {
      nombre: form.nombre.trim(),
      especie: form.especie,
      edad: form.edad || null,
      tamanio: form.tamanio || null,
      condicion: form.condicion.trim() || null,
    };

    try {
      if (editandoId) {
        await api.actualizarMascota(editandoId, payload);
      } else {
        await api.crearMascota(payload);
      }
      setEditandoId(null);
      setForm(FORM_INICIAL);
      await cargarMascotas();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function borrar(id) {
    setError('');
    try {
      await api.eliminarMascota(id);
      if (editandoId === id) cancelarEdicion();
      await cargarMascotas();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">Mis mascotas</h1>
      <p className="mt-1 text-sm text-azul-suave">
        Registrá a tus mascotas para encontrar productos adecuados para ellas.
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
            {editandoId ? 'Editar mascota' : 'Agregar nueva mascota'}
          </h2>

          <div className="space-y-3 text-sm">
            <div>
              <label className="mb-1 block font-medium">Nombre *</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={manejarCambio}
                placeholder="Ej: Firulais, Michi"
                maxLength={60}
                required
                className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium">Especie *</label>
              <select
                name="especie"
                value={form.especie}
                onChange={manejarCambio}
                required
                className="w-full rounded-lg border border-linea bg-white px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
              >
                <option value="PERRO">Perro</option>
                <option value="GATO">Gato</option>
                <option value="PEZ">Pez</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block font-medium">Edad</label>
                <select
                  name="edad"
                  value={form.edad}
                  onChange={manejarCambio}
                  className="w-full rounded-lg border border-linea bg-white px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
                >
                  <option value="">Sin especificar</option>
                  <option value="CACHORRO">Cachorro</option>
                  <option value="ADULTO">Adulto</option>
                  <option value="SENIOR">Senior</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium">Tamaño</label>
                <select
                  name="tamanio"
                  value={form.tamanio}
                  onChange={manejarCambio}
                  className="w-full rounded-lg border border-linea bg-white px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
                >
                  <option value="">Sin especificar</option>
                  <option value="PEQUENIO">Pequeño</option>
                  <option value="MEDIANO">Mediano</option>
                  <option value="GRANDE">Grande</option>
                  <option value="GIGANTE">Gigante</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-medium">Condición especial</label>
              <input
                name="condicion"
                value={form.condicion}
                onChange={manejarCambio}
                placeholder="Ej: Alérgico, renal, sobrepeso (opcional)"
                maxLength={60}
                className="w-full rounded-lg border border-linea px-3 py-2 focus:border-naranja-fuerte focus:outline-none"
              />
            </div>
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
                  : 'Guardar mascota'}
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
            <p className="text-sm text-azul-suave">Cargando mascotas...</p>
          ) : mascotas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-linea bg-white p-6 text-center text-sm text-azul-suave">
              Todavía no registraste ninguna mascota.
            </div>
          ) : (
            mascotas.map((mascota) => (
              <article
                key={mascota.id}
                className="rounded-2xl border border-linea bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold">{mascota.nombre}</h3>
                      <span className="rounded-full bg-[#FFD37E] px-2.5 py-0.5 text-xs font-semibold">
                        {ETIQUETA_ESPECIE[mascota.especie] || mascota.especie}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-azul-suave">
                      {[
                        mascota.edad ? ETIQUETA_EDAD[mascota.edad] || mascota.edad : null,
                        mascota.tamanio
                          ? ETIQUETA_TAMANIO[mascota.tamanio] || mascota.tamanio
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Sin edad ni tamaño cargados'}
                    </p>
                    {mascota.condicion && (
                      <p className="mt-1 text-xs text-azul-suave">
                        Condición: {mascota.condicion}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => empezarEdicion(mascota)}
                    className="rounded-lg border border-linea px-3 py-1 font-semibold hover:bg-gray-50"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => borrar(mascota.id)}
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