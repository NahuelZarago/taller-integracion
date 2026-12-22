import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext.jsx';

export default function Ingresar() {
  const navigate = useNavigate();
  const { usuario, setUsuario, iniciarSesionSocial, iniciarSesionAdmin } = useAuth();

  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [paso2Activo, setPaso2Activo] = useState(false);

  // Estado del Paso 2 (se integra con el endpoint de HU-03 de Luciano)
  const [perfil, setPerfil] = useState({
    nombre: '',
    apellido: '',
    telefono: '',
  });

  // Modal/desplegable discreto para RF-07 (código de administración)
  const [mostrarModalAdmin, setMostrarModalAdmin] = useState(false);
  const [codigoAdmin, setCodigoAdmin] = useState('');

  async function manejarExitoSocial(proveedor, tokenSocial) {
    setError('');
    setProcesando(true);
    try {
      const res = await iniciarSesionSocial(proveedor, tokenSocial);

      if (res.requiereCompletarPerfil) {
        setPerfil({
          nombre: res.usuario.nombre || '',
          apellido: res.usuario.apellido || '',
          telefono: res.usuario.telefono || '',
        });
        setPaso2Activo(true);
      } else {
        navigate('/catalogo');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  // Botón personalizado de Google
  const loginConGoogle = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      // Nota: si usamos access_token de useGoogleLogin, verificamos con userinfo en backend;
      // si preferís id_token, se usa el componente <GoogleLogin /> o flow 'auth-code'.
      manejarExitoSocial('GOOGLE', tokenResponse.access_token);
    },
    onError: () => setError('No se pudo conectar con Google.'),
  });

  function abrirOAuthMeta(proveedor) {
    setError('');
    const appId =
      proveedor === 'FACEBOOK'
        ? import.meta.env.VITE_FACEBOOK_APP_ID
        : import.meta.env.VITE_INSTAGRAM_APP_ID;

    if (!appId) {
      setError(`Falta configurar VITE_${proveedor}_APP_ID en el entorno.`);
      return;
    }

    const redirectUri = `${window.location.origin}/oauth-callback.html`;
    const authUrl =
      proveedor === 'FACEBOOK'
        ? `https://www.facebook.com/v20.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=email,public_profile`
        : `https://api.instagram.com/oauth/authorize?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user_profile&response_type=token`;

    const popup = window.open(authUrl, 'oauth_meta', 'width=520,height=640');

    const listener = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'OAUTH_TOKEN' && event.data?.accessToken) {
        window.removeEventListener('message', listener);
        popup?.close();
        manejarExitoSocial(proveedor, event.data.accessToken);
      }
    };

    window.addEventListener('message', listener);
  }

  // Placeholder para que Luciano conecte el submit de HU-03 (RF-03)
  async function manejarGuardarPerfil(e) {
    e.preventDefault();
    setError('');
    try {
      // TODO (Luciano HU-03): llamar a api.completarPerfil(perfil)
      setUsuario((prev) => ({ ...prev, ...perfil }));
      navigate('/catalogo');
    } catch (err) {
      setError(err.message);
    }
  }

  async function manejarLoginAdmin(e) {
    e.preventDefault();
    setError('');
    setProcesando(true);
    try {
      await iniciarSesionAdmin(codigoAdmin);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#1E3A5F]">
          Ingresar o crear cuenta
        </h1>
        <p className="mt-1 text-xs text-gray-500">
          Para comprar hace falta estar registrado. Para mirar el catálogo, no.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Grid de 2 columnas igual al diseño */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* COLUMNA 1: Paso 1 - Elegí cómo ingresar */}
        <section
          className={`rounded-2xl border border-linea bg-white p-6 shadow-sm transition ${
            paso2Activo ? 'pointer-events-none opacity-60' : ''
          }`}
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-naranja-fuerte text-sm font-bold text-white">
              1
            </span>
            <h2 className="text-lg font-bold text-[#4A607A]">Paso 1</h2>
          </div>

          <p className="mb-5 text-sm font-bold text-[#1E3A5F]">
            Elegí cómo ingresar
          </p>

          <div className="space-y-4">
            {/* Instagram */}
            <button
              type="button"
              disabled={procesando}
              onClick={() => abrirOAuthMeta('INSTAGRAM')}
              className="flex w-full items-center justify-between rounded-lg border-2 border-[#C13584] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E3A5F] transition hover:bg-pink-50/40 disabled:opacity-50"
            >
              <span>Continuar con Instagram</span>
              <span className="text-lg">📸</span>
            </button>

            {/* Facebook */}
            <button
              type="button"
              disabled={procesando}
              onClick={() => abrirOAuthMeta('FACEBOOK')}
              className="flex w-full items-center justify-between rounded-lg border-2 border-[#1877F2] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E3A5F] transition hover:bg-blue-50/40 disabled:opacity-50"
            >
              <span>Continuar con Facebook</span>
              <span className="grid h-6 w-6 place-items-center rounded bg-[#1877F2] text-xs font-bold text-white">
                f
              </span>
            </button>

            {/* Google */}
            <button
              type="button"
              disabled={procesando}
              onClick={() => loginConGoogle()}
              className="flex w-full items-center justify-between rounded-lg border-2 border-[#A67C52] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E3A5F] transition hover:bg-amber-50/40 disabled:opacity-50"
            >
              <span>Continuar con Google</span>
              <span className="font-extrabold text-[#4285F4]">G</span>
            </button>
          </div>

          {/* Aviso de conservación del carrito (HU-04) */}
          <div className="mt-8 flex items-center gap-3 rounded-xl border border-[#38BDF8] bg-[#7DD3FC]/60 px-4 py-3 text-xs font-medium text-[#0C4A6E]">
            <span className="text-lg">🛒</span>
            <p>
              Si ya tenías productos en el carrito, no se pierden: te esperan del otro lado.
            </p>
          </div>
        </section>

        {/* COLUMNA 2: Paso 2 - Solo la primera vez (HU-03) */}
        <section
          className={`rounded-2xl border border-linea bg-white p-6 shadow-sm transition ${
            !paso2Activo ? 'pointer-events-none opacity-60' : ''
          }`}
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-naranja-fuerte text-sm font-bold text-white">
              2
            </span>
            <h2 className="text-lg font-bold text-[#4A607A]">
              Solo la primera vez
            </h2>
          </div>

          <p className="mb-4 text-sm font-bold text-[#1E3A5F]">
            Completá tus datos
          </p>

          <form onSubmit={manejarGuardarPerfil} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500">
                Nombre
              </label>
              {usuario?.nombre ? (
                <p className="mt-1 text-sm font-bold text-[#1E3A5F]">
                  {perfil.nombre}
                </p>
              ) : (
                <input
                  type="text"
                  value={perfil.nombre}
                  onChange={(e) =>
                    setPerfil({ ...perfil, nombre: e.target.value })
                  }
                  placeholder="Tu nombre"
                  required={paso2Activo}
                  className="mt-1 w-full rounded-lg border border-linea px-3 py-2 text-sm focus:border-naranja-fuerte focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500">
                Apellido <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={perfil.apellido}
                onChange={(e) =>
                  setPerfil({ ...perfil, apellido: e.target.value })
                }
                placeholder="Como figura en el documento"
                required={paso2Activo}
                className="mt-1 w-full rounded-lg border border-linea px-3 py-2 text-sm focus:border-naranja-fuerte focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500">
                Teléfono <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={perfil.telefono}
                onChange={(e) =>
                  setPerfil({ ...perfil, telefono: e.target.value })
                }
                placeholder="Lo usamos si hay un problema con el envío"
                required={paso2Activo}
                className="mt-1 w-full rounded-lg border border-linea px-3 py-2 text-sm focus:border-naranja-fuerte focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!paso2Activo}
              className="mt-2 w-full rounded-lg bg-[#F59E0B] px-4 py-2.5 text-sm font-bold text-[#1E3A5F] transition hover:bg-[#D97706] hover:text-white disabled:opacity-50"
            >
              Guardar y seguir comprando
            </button>
          </form>
        </section>
      </div>

      {/* Pie de términos + acceso discreto de administración (RF-07) */}
      <div className="mt-6 text-center text-xs text-gray-500">
        <p>
          Al ingresar aceptás los{' '}
          <span className="font-bold text-[#1E3A5F]">Términos y condiciones</span> y la{' '}
          <span className="font-bold text-[#1E3A5F]">Política de privacidad</span>.
        </p>

        <button
          type="button"
          onClick={() => setMostrarModalAdmin(!mostrarModalAdmin)}
          className="mt-3 text-[11px] text-gray-400 hover:text-[#1E3A5F] hover:underline"
        >
          Acceso administración
        </button>

        {mostrarModalAdmin && (
          <form
            onSubmit={manejarLoginAdmin}
            className="mx-auto mt-3 flex max-w-xs items-center gap-2"
          >
            <input
              type="password"
              value={codigoAdmin}
              onChange={(e) => setCodigoAdmin(e.target.value)}
              placeholder="Código de administración"
              required
              className="flex-1 rounded-lg border border-linea bg-white px-3 py-1.5 text-xs focus:border-naranja-fuerte focus:outline-none"
            />
            <button
              type="submit"
              disabled={procesando}
              className="rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Entrar
            </button>
          </form>
        )}
      </div>
    </main>
  );
}