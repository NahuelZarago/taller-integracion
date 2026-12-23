import express from 'express';
import cors from 'cors';
import productosRoutes from './routes/productos.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import direccionRoutes from './routes/direccion.routes.js';
import carritoRoutes from './routes/carrito.routes.js';
import mascotaRoutes from './routes/mascota.routes.js';

export const app = express();

// El carrito del visitante viaja en un encabezado propio, asi que hay
// que dejarlo pasar explicitamente.
app.use(
  cors({
    exposedHeaders: ['x-carrito-token'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-carrito-token'],
  })
);
app.use(express.json());

app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok', servicio: 'pet-market-club-api' });
});

app.use('/api/productos', productosRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/direcciones', direccionRoutes);
app.use('/api/carrito', carritoRoutes);
app.use('/api/mascotas', mascotaRoutes);

// TODO proximos sprints:
// app.use('/api/pedidos', pedidosRoutes);
// app.use('/api/inventario', inventarioRoutes);
// app.use('/api/cupones', cuponesRoutes);
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
app.use(errorHandler);