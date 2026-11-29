import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import catalogRoutes from '../modules/catalog/catalog.routes.js';
import productRoutes from '../modules/products/products.routes.js';
import lookRoutes from '../modules/looks/looks.routes.js';
import cartRoutes from '../modules/cart/cart.routes.js';
import orderRoutes from '../modules/orders/orders.routes.js';
import accountRoutes from '../modules/account/account.routes.js';
import reviewRoutes from '../modules/reviews/reviews.routes.js';
import adminRoutes from '../modules/admin/admin.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/looks', lookRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/me', accountRoutes);
router.use('/reviews', reviewRoutes);
router.use('/admin', adminRoutes);
router.use('/', catalogRoutes);

export default router;
