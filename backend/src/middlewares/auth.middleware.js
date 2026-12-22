import jwt from 'jsonwebtoken';

export function autenticar(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Necesitás iniciar sesión para continuar.' });
  }

  const token = authHeader.slice(7);

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = {
      id: payload.sub,
      rol: payload.rol,
    };
    next();
  } catch {
    return res.status(401).json({ error: 'Tu sesión venció o no es válida. Volvé a ingresar.' });
  }
}

/**
 * Igual que autenticar, pero no corta si no hay sesión.
 *
 * Lo necesitan las rutas que funcionan para las dos clases de persona,
 * como el carrito: el visitante entra sin token y el cliente entra con
 * el suyo, y la misma ruta tiene que atender a los dos. Sin esto,
 * req.usuario nunca se completa en esas rutas y un cliente con sesión
 * iniciada termina tratado como visitante.
 *
 * Un token vencido o roto tampoco corta: se sigue como visitante. El
 * que quiera exigir sesión usa autenticar, no este.
 */
export function autenticarOpcional(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  try {
    const payload = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET);
    req.usuario = {
      id: payload.sub,
      rol: payload.rol,
    };
  } catch {
    // Sigue como visitante.
  }

  next();
}

export function requerirRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ error: 'No tenés permisos para realizar esta acción.' });
    }
    next();
  };
}
