import { logger } from '../config/logger.js';
import { releaseExpiredOrders } from '../services/orders.js';

const timers = [];

export function startJobs() {
  const run = async () => {
    try {
      const released = await releaseExpiredOrders();
      if (released) logger.info({ released }, 'Released stock for expired unpaid orders');
    } catch (err) {
      logger.error({ err }, 'releaseExpiredOrders failed');
    }
  };
  timers.push(setInterval(run, 5 * 60 * 1000));
}

export function stopJobs() {
  timers.splice(0).forEach(clearInterval);
}
