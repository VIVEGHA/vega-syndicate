import express from 'express';
import { Product, PRODUCT_CATEGORIES } from '../models/Product.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { uploadProductPhoto } from '../middleware/upload.js';

const router = express.Router();

function resolveImageUrl(req) {
  if (req.file) {
    return `/uploads/${req.file.filename}`;
  }
  return req.body.imageUrl ? String(req.body.imageUrl).trim() : '';
}

function parseBoolean(value, fallback = false) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }
  return fallback;
}

router.get('/', async (req, res, next) => {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      offersOnly,
      featured,
      sort = 'newest'
    } = req.query;

    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (offersOnly === 'true') {
      filter.discount = { $gt: 0 };
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { description: regex }, { brand: regex }, { sku: regex }];
    }

    // Fetch matching items then apply effective discounted price bounds cleanly
    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      discount_desc: { discount: -1, createdAt: -1 },
      popular: { enquiryCount: -1, createdAt: -1 }
    };

    let products = await Product.find(filter).sort(sortMap[sort] || sortMap.newest);

    const minVal = minPrice !== undefined && minPrice !== '' ? Number(minPrice) : null;
    const maxVal = maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : null;

    if (minVal !== null || maxVal !== null) {
      products = products.filter((p) => {
        const effective = p.finalPrice;
        if (minVal !== null && !Number.isNaN(minVal) && effective < minVal) return false;
        if (maxVal !== null && !Number.isNaN(maxVal) && effective > maxVal) return false;
        return true;
      });
    }

    if (sort === 'price_asc') {
      products.sort((a, b) => a.finalPrice - b.finalPrice);
    } else if (sort === 'price_desc') {
      products.sort((a, b) => b.finalPrice - a.finalPrice);
    }

    const allProducts = await Product.find({}, 'price discount');
    const prices = allProducts.map((p) => p.finalPrice);
    const priceBounds = {
      min: prices.length ? Math.min(...prices) : 0,
      max: prices.length ? Math.max(...prices) : 100000
    };

    res.json({
      products,
      categories: PRODUCT_CATEGORIES,
      priceBounds
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json({ product });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/',
  protect,
  requireAdmin,
  uploadProductPhoto.single('photo'),
  async (req, res, next) => {
    try {
      const { name, sku, category, price, discount, description, brand, isFeatured, inStock } =
        req.body;

      const imageUrl = resolveImageUrl(req);
      if (!imageUrl) {
        return res.status(400).json({ message: 'Please upload a photo or provide an image URL' });
      }

      const product = await Product.create({
        name,
        sku: sku || '',
        category,
        price: Number(price),
        discount: discount !== undefined && discount !== '' ? Number(discount) : 0,
        description,
        imageUrl,
        brand: brand || 'Vega Syndicate',
        isFeatured: parseBoolean(isFeatured, false),
        inStock: parseBoolean(inStock, true)
      });

      return res.status(201).json({ product });
    } catch (err) {
      return next(err);
    }
  }
);

router.put(
  '/:id',
  protect,
  requireAdmin,
  uploadProductPhoto.single('photo'),
  async (req, res, next) => {
    try {
      const existing = await Product.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: 'Product not found' });
      }

      const uploadedUrl = resolveImageUrl(req);
      const updates = {
        name: req.body.name ?? existing.name,
        sku: req.body.sku ?? existing.sku,
        category: req.body.category ?? existing.category,
        price: req.body.price !== undefined ? Number(req.body.price) : existing.price,
        discount:
          req.body.discount !== undefined && req.body.discount !== ''
            ? Number(req.body.discount)
            : existing.discount,
        description: req.body.description ?? existing.description,
        brand: req.body.brand ?? existing.brand,
        imageUrl: uploadedUrl || existing.imageUrl,
        isFeatured:
          req.body.isFeatured !== undefined
            ? parseBoolean(req.body.isFeatured, existing.isFeatured)
            : existing.isFeatured,
        inStock:
          req.body.inStock !== undefined
            ? parseBoolean(req.body.inStock, existing.inStock)
            : existing.inStock
      };

      const product = await Product.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true
      });

      return res.json({ product });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    return next(err);
  }
});

export default router;
