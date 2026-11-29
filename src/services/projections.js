export const PRODUCT_CARD_FIELDS =
  'title slug brand typeLabel slot gender media price mrp discountPct rating sizes colors isExpressEligible isBuyTryEligible isNewDrop isBestseller isTrending totalStock';

export const LOOK_CARD_FIELDS =
  'title slug gender occasion subOccasion style styleLabel media priceCached mrpCached discountPct piecesFrom pieceCount pieceSummary isExpress isBuyTryEligible savesCount rating brand';

export const BRAND_POPULATE = { path: 'brand', select: 'name slug logo' };
export const OCCASION_POPULATE = { path: 'occasion', select: 'name slug' };

export const firstMedia = (doc, n = 2) => {
  if (doc?.media) doc.media = doc.media.slice(0, n);
  return doc;
};
