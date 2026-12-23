// Capa unica de acceso a la API.
// Si manana cambia la URL base, se toca solo aca.

const BASE = '/api';
const TOKEN_KEY = 'pmc_token';

export function guardarToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function obtenerToken() {
  return localStorage.getItem(TOKEN_KEY);
}

async function pedir(ruta, opciones = {}) {
  const token = obtenerToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opciones.headers,
  };

  const r = await fetch(`${BASE}${ruta}`, {
    ...opciones,
    headers,
  });

  if (!r.ok) {
    const cuerpo = await r.json().catch(() => ({}));
    if (r.status === 401) {
      guardarToken(null);
    }
    throw new Error(cuerpo.error || 'No pudimos conectarnos con el servidor.');
  }

  return r.status === 204 ? null : r.json();
}

export const api = {
  // Autenticación
  loginSocial(proveedor, token) {
    return pedir('/auth/social', {
      method: 'POST',
      body: JSON.stringify({ proveedor, token }),
    });
  },

  loginAdmin(codigo) {
    return pedir('/auth/admin', {
      method: 'POST',
      body: JSON.stringify({ codigo }),
    });
  },

  obtenerSesionActual() {
    return pedir('/auth/me');
  },

  // Productos
  listarProductos(filtros = {}) {
    const params = new URLSearchParams(
      Object.entries(filtros).filter(([, v]) => v !== '' && v != null)
    );
    return pedir(`/productos?${params}`);
  },

  obtenerProducto(id) {
    return pedir(`/productos/${id}`);
  },

  crearProducto(datos) {
    return pedir('/productos', { method: 'POST', body: JSON.stringify(datos) });
  },

  // Direcciones
  listarDirecciones() {
    return pedir('/direcciones');
  },

  crearDireccion(datos) {
    return pedir('/direcciones', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  },

  actualizarDireccion(id, datos) {
    return pedir(`/direcciones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  eliminarDireccion(id) {
    return pedir(`/direcciones/${id}`, {
      method: 'DELETE',
    });
  },

  // Mascotas
  listarMascotas() {
    return pedir('/mascotas');
  },

  crearMascota(datos) {
    return pedir('/mascotas', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  },

  actualizarMascota(id, datos) {
    return pedir(`/mascotas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  eliminarMascota(id) {
    return pedir(`/mascotas/${id}`, {
      method: 'DELETE',
    });
  },
};