export const GENDERS = ['men', 'women', 'unisex'];
export const LOOK_GENDERS = ['men', 'women'];
export const PIECE_SLOTS = ['top', 'bottom', 'dress', 'layer', 'footwear', 'accessory'];
export const ALT_TAGS = ['cheaper', 'similar', 'formal', 'express', 'upgrade'];
export const FULFILMENT_TYPES = ['express', 'today', 'standard'];
export const PURCHASE_MODES = ['buy', 'buyTry'];
export const PAYMENT_METHODS = ['razorpay', 'cod'];
export const MEDIA_TAGS = ['full', 'front', 'back', 'detail', 'fit', 'model', 'video', 'lifestyle'];
export const LOOK_STYLES = ['casual', 'smart-casual', 'street', 'formal', 'ethnic', 'athleisure', 'minimal'];

export const FITS = {
  men: ['oversized', 'relaxed', 'regular', 'boxy', 'slim', 'wide-leg'],
  women: ['oversized', 'relaxed', 'regular', 'bodycon', 'a-line', 'wide-leg', 'cropped'],
};

export const ORDER_STATUSES = [
  'pending_payment',
  'confirmed',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'trial_in_progress',
  'completed',
  'cancelled',
  'payment_failed',
  'return_requested',
  'returned',
  'refunded',
];

export const ORDER_TRANSITIONS = {
  pending_payment: ['confirmed', 'payment_failed', 'cancelled'],
  payment_failed: ['cancelled'],
  confirmed: ['packed', 'cancelled'],
  packed: ['shipped', 'out_for_delivery', 'cancelled'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered', 'trial_in_progress'],
  trial_in_progress: ['completed', 'return_requested'],
  delivered: ['completed', 'return_requested'],
  return_requested: ['returned', 'completed'],
  returned: ['refunded'],
  completed: ['return_requested'],
  cancelled: ['refunded'],
  refunded: [],
};

export const HOME_SECTION_TYPES = [
  'hero',
  'occasions',
  'completeLooks',
  'buyTry',
  'express',
  'priceBands',
  'occasionStory',
  'categories',
  'productRail',
  'brands',
  'offers',
  'trends',
  'localStores',
  'realLooks',
  'whyWardro',
  'trustStrip',
  'wardroEdit',
  'recovery',
  'newsletter',
];

export const BANNER_PLACEMENTS = ['hero', 'offer', 'express', 'category'];

export const PRICE_BANDS = [
  { key: 'under-999', label: 'Under ₹999', caption: 'Easy looks, lower spend.', max: 999 },
  { key: 'under-1499', label: 'Under ₹1,499', caption: 'Complete everyday fits.', max: 1499 },
  { key: 'under-2499', label: 'Under ₹2,499', caption: 'More room to style.', max: 2499 },
  { key: 'above-2500', label: '₹2,500+', caption: 'Elevated looks.', min: 2500 },
];
