import express from 'express';
import { Review } from '../models/Review.js';
import { Product } from '../models/Product.js';
import { optionalAuth, protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const includePending = req.query.includePending === 'true';
    const filter = includePending ? {} : { isApproved: true };
    const reviews = await Review.find(filter).sort({ createdAt: -1 });

    const approved = reviews.filter((r) => r.isApproved);
    const totalReviews = approved.length;
    const averageRating = totalReviews
      ? Number((approved.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
      : 0;

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of approved) {
      distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    }

    res.json({
      reviews,
      summary: {
        totalReviews,
        averageRating,
        distribution
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { customerName, city, productId, rating, comment } = req.body;
    if (!customerName || !rating || !comment) {
      return res.status(400).json({ message: 'Name, rating, and review comment are required' });
    }

    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    let productName = req.body.productName || 'General Shop Experience';
    if (productId) {
      const product = await Product.findById(productId);
      if (product) productName = product.name;
    }

    const review = await Review.create({
      customerName: String(customerName).trim(),
      city: city ? String(city).trim() : '',
      userId: req.user ? req.user._id : null,
      productId: productId || null,
      productName,
      rating: numericRating,
      comment: String(comment).trim(),
      isApproved: true
    });

    return res.status(201).json({ review });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/approval', protect, requireAdmin, async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved: Boolean(req.body.isApproved) },
      { new: true }
    );
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    return res.json({ review });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    return res.json({ message: 'Review deleted' });
  } catch (err) {
    return next(err);
  }
});

export default router;
