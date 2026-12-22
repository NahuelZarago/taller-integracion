import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RutaProtegida({ children, rolRequerido }) {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-azul-suave">
        Verificando sesión...
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/ingresar" replace />;
  }

  if (rolRequerido && usuario.rol !== rolRequerido) {
    return <Navigate to="/" replace />;
  }

  return children;
}