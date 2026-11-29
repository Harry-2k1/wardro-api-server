import mongoose from 'mongoose';
import { Brand, Look, Product, Review } from '../models/index.js';

async function aggregate(match) {
  const [res] = await Review.aggregate([
    { $match: { ...match, status: 'approved' } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return { avg: res ? Math.round(res.avg * 10) / 10 : 0, count: res?.count || 0 };
}

export async function recomputeRatings(review) {
  const id = (v) => (v ? new mongoose.Types.ObjectId(String(v._id || v)) : null);
  const tasks = [];
  if (review.product) {
    tasks.push(aggregate({ product: id(review.product) }).then((r) => Product.updateOne({ _id: id(review.product) }, { rating: r })));
  }
  if (review.look) {
    tasks.push(aggregate({ look: id(review.look) }).then((r) => Look.updateOne({ _id: id(review.look) }, { rating: r })));
  }
  if (review.brand) {
    tasks.push(aggregate({ brand: id(review.brand) }).then((r) => Brand.updateOne({ _id: id(review.brand) }, { rating: r })));
  }
  await Promise.all(tasks);
}
