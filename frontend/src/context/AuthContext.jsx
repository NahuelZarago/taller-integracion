import { createContext, useContext, useEffect, useState } from 'react';
import { api, guardarToken, obtenerToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const token = obtenerToken();
    if (!token) {
      setCargando(false);
      return;
    }

    api
      .obtenerSesionActual()
      .then((res) => setUsuario(res.usuario))
      .catch(() => {
        guardarToken(null);
        setUsuario(null);
      })
      .finally(() => setCargando(false));
  }, []);

  async function iniciarSesionSocial(proveedor, tokenSocial) {
    const res = await api.loginSocial(proveedor, tokenSocial);
    guardarToken(res.token);
    setUsuario(res.usuario);
    return res;
  }

  async function iniciarSesionAdmin(codigo) {
    const res = await api.loginAdmin(codigo);
    guardarToken(res.token);
    setUsuario(res.usuario);
    return res;
  }

  function cerrarSesion() {
    guardarToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        setUsuario,
        cargando,
        iniciarSesionSocial,
        iniciarSesionAdmin,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}