import { env } from '../config/env.js';
import { ServiceZone } from '../models/index.js';
import { escapeRegex } from '../utils/helpers.js';

const fallbackTiers = () => ({
  express: { enabled: false, label: '60–90 MIN', eta: '60–90 min', fee: 39 },
  today: { enabled: false, label: 'TODAY', eta: 'By 8 PM', fee: 19 },
  standard: { enabled: true, label: 'STANDARD', eta: '2–4 days', fee: env.STANDARD_DELIVERY_FEE },
});

export async function getServiceability({ pincode, city } = {}) {
  let zone = null;
  if (pincode) zone = await ServiceZone.findOne({ active: true, pincodes: String(pincode) }).lean();
  if (!zone && city) {
    zone = await ServiceZone.findOne({ active: true, city: new RegExp(`^${escapeRegex(city)}$`, 'i') })
      .sort({ 'tiers.express.enabled': -1 })
      .lean();
  }

  const tiers = zone ? { ...fallbackTiers(), ...zone.tiers } : fallbackTiers();
  tiers.standard = {
    ...tiers.standard,
    enabled: true,
    fee: env.STANDARD_DELIVERY_FEE,
    freeAbove: env.FREE_DELIVERY_THRESHOLD,
  };

  return {
    zoneId: zone?._id || null,
    city: zone?.city || city || null,
    pincode: pincode || null,
    tiers,
    available: Object.entries(tiers)
      .filter(([, t]) => t.enabled)
      .map(([key]) => key),
    buyTryEnabled: Boolean(zone?.buyTryEnabled),
  };
}
