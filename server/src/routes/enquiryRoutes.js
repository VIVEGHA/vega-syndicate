import express from 'express';
import { Enquiry } from '../models/Enquiry.js';
import { Product } from '../models/Product.js';
import { Branch } from '../models/Branch.js';
import { optionalAuth, protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
];

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { customerName, phone, email, productId, branchId, channel, message } = req.body;

    if (!customerName || !phone) {
      return res.status(400).json({ message: 'Customer name and phone number are required' });
    }

    let productName = req.body.productName || 'General Enquiry';
    let productCategory = 'General';
    if (productId) {
      const product = await Product.findById(productId);
      if (product) {
        productName = product.name;
        productCategory = product.category;
        await Product.findByIdAndUpdate(product._id, { $inc: { enquiryCount: 1 } });
      }
    }

    let branchName = '';
    if (branchId) {
      const branch = await Branch.findById(branchId);
      if (branch) {
        branchName = `${branch.name} (${branch.city})`;
      }
    }

    const enquiry = await Enquiry.create({
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim().toLowerCase() : '',
      userId: req.user ? req.user._id : null,
      productId: productId || null,
      productName,
      productCategory,
      branchId: branchId || null,
      branchName,
      channel: ['web', 'whatsapp', 'instagram', 'facebook'].includes(channel) ? channel : 'web',
      message: message ? String(message).trim() : ''
    });

    return res.status(201).json({ enquiry });
  } catch (err) {
    return next(err);
  }
});

/**
 * Logs direct social-channel enquiry clicks (WhatsApp / Instagram / Facebook)
 * so the Admin Dashboard captures both web-form and social-channel enquiries.
 */
router.post('/track-channel', optionalAuth, async (req, res, next) => {
  try {
    const { productId, channel, customerName, phone } = req.body;
    const validChannel = ['whatsapp', 'instagram', 'facebook'].includes(channel)
      ? channel
      : 'whatsapp';

    let productName = 'General Shop Enquiry';
    let productCategory = 'General';
    if (productId) {
      const product = await Product.findById(productId);
      if (product) {
        productName = product.name;
        productCategory = product.category;
        await Product.findByIdAndUpdate(product._id, { $inc: { enquiryCount: 1 } });
      }
    }

    const enquiry = await Enquiry.create({
      customerName: customerName?.trim() || req.user?.name || `Direct ${validChannel} Visitor`,
      phone: phone?.trim() || req.user?.phone || 'Via Social Channel',
      email: req.user?.email || '',
      userId: req.user ? req.user._id : null,
      productId: productId || null,
      productName,
      productCategory,
      channel: validChannel,
      message: `Initiated direct enquiry via ${validChannel}`,
      status: 'new'
    });

    return res.status(201).json({ tracked: true, enquiryId: enquiry._id });
  } catch (err) {
    return next(err);
  }
});

router.get('/my', protect, async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({
      $or: [{ userId: req.user._id }, { email: req.user.email }]
    })
      .sort({ createdAt: -1 })
      .populate('productId', 'name category price discount imageUrl');

    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.get('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const { status, channel, productId, month, year } = req.query;
    const filter = {};

    if (status && status !== 'all') filter.status = status;
    if (channel && channel !== 'all') filter.channel = channel;
    if (productId && productId !== 'all') filter.productId = productId;

    if (year && month) {
      const y = Number(year);
      const m = Number(month) - 1;
      if (!Number.isNaN(y) && !Number.isNaN(m)) {
        const start = new Date(Date.UTC(y, m, 1));
        const end = new Date(Date.UTC(y, m + 1, 1));
        filter.createdAt = { $gte: start, $lt: end };
      }
    }

    const enquiries = await Enquiry.find(filter)
      .sort({ createdAt: -1 })
      .populate('productId', 'name category price discount imageUrl updatedAt');

    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.get('/analytics', protect, requireAdmin, async (req, res, next) => {
  try {
    const now = new Date();
    const targetYear = Number(req.query.year) || now.getUTCFullYear();
    const targetMonth = req.query.month ? Number(req.query.month) : now.getUTCMonth() + 1;

    const yearStart = new Date(Date.UTC(targetYear, 0, 1));
    const yearEnd = new Date(Date.UTC(targetYear + 1, 0, 1));

    const monthStart = new Date(Date.UTC(targetYear, targetMonth - 1, 1));
    const monthEnd = new Date(Date.UTC(targetYear, targetMonth, 1));
    const prevMonthStart = new Date(Date.UTC(targetYear, targetMonth - 2, 1));

    const [
      totalEnquiries,
      currentMonthCount,
      prevMonthCount,
      monthlyAgg,
      byChannelAgg,
      byStatusAgg,
      productBreakdownAgg,
      allProducts
    ] = await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ createdAt: { $gte: monthStart, $lt: monthEnd } }),
      Enquiry.countDocuments({ createdAt: { $gte: prevMonthStart, $lt: monthStart } }),
      Enquiry.aggregate([
        { $match: { createdAt: { $gte: yearStart, $lt: yearEnd } } },
        {
          $group: {
            _id: { $month: '$createdAt' },
            count: { $sum: 1 },
            whatsapp: { $sum: { $cond: [{ $eq: ['$channel', 'whatsapp'] }, 1, 0] } },
            instagram: { $sum: { $cond: [{ $eq: ['$channel', 'instagram'] }, 1, 0] } },
            facebook: { $sum: { $cond: [{ $eq: ['$channel', 'facebook'] }, 1, 0] } },
            web: { $sum: { $cond: [{ $eq: ['$channel', 'web'] }, 1, 0] } }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Enquiry.aggregate([
        { $group: { _id: '$channel', count: { $sum: 1 } } }
      ]),
      Enquiry.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Enquiry.aggregate([
        {
          $group: {
            _id: '$productId',
            productName: { $first: '$productName' },
            productCategory: { $first: '$productCategory' },
            totalEnquiries: { $sum: 1 },
            monthEnquiries: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ['$createdAt', monthStart] },
                      { $lt: ['$createdAt', monthEnd] }
                    ]
                  },
                  1,
                  0
                ]
              }
            },
            lastEnquiryAt: { $max: '$createdAt' }
          }
        },
        { $sort: { totalEnquiries: -1 } }
      ]),
      Product.find().sort({ updatedAt: -1 })
    ]);

    const monthlyMap = new Map(monthlyAgg.map((m) => [m._id, m]));
    const monthlySeries = MONTH_LABELS.map((label, idx) => {
      const mNum = idx + 1;
      const entry = monthlyMap.get(mNum);
      return {
        month: mNum,
        label,
        total: entry ? entry.count : 0,
        whatsapp: entry ? entry.whatsapp : 0,
        instagram: entry ? entry.instagram : 0,
        facebook: entry ? entry.facebook : 0,
        web: entry ? entry.web : 0
      };
    });

    const yearTotal = monthlySeries.reduce((acc, item) => acc + item.total, 0);
    const monthGrowthPct =
      prevMonthCount === 0
        ? currentMonthCount > 0
          ? 100
          : 0
        : Math.round(((currentMonthCount - prevMonthCount) / prevMonthCount) * 100);

    const productLookup = new Map(allProducts.map((p) => [p._id.toString(), p]));
    const productStatsMap = new Map();

    for (const row of productBreakdownAgg) {
      const pid = row._id ? row._id.toString() : 'general';
      const prod = row._id ? productLookup.get(pid) : null;
      productStatsMap.set(pid, {
        productId: row._id,
        productName: prod ? prod.name : row.productName,
        category: prod ? prod.category : row.productCategory,
        price: prod ? prod.price : null,
        discount: prod ? prod.discount : 0,
        finalPrice: prod ? prod.finalPrice : null,
        imageUrl: prod ? prod.imageUrl : null,
        productUpdatedAt: prod ? prod.updatedAt : null,
        totalEnquiries: row.totalEnquiries,
        monthEnquiries: row.monthEnquiries,
        lastEnquiryAt: row.lastEnquiryAt
      });
    }

    // Ensure recently updated products with 0 enquiries still appear in product monitoring table
    for (const prod of allProducts) {
      const pid = prod._id.toString();
      if (!productStatsMap.has(pid)) {
        productStatsMap.set(pid, {
          productId: prod._id,
          productName: prod.name,
          category: prod.category,
          price: prod.price,
          discount: prod.discount,
          finalPrice: prod.finalPrice,
          imageUrl: prod.imageUrl,
          productUpdatedAt: prod.updatedAt,
          totalEnquiries: 0,
          monthEnquiries: 0,
          lastEnquiryAt: null
        });
      }
    }

    const productEnquiryBreakdown = Array.from(productStatsMap.values()).sort(
      (a, b) => b.totalEnquiries - a.totalEnquiries
    );

    const byChannel = { web: 0, whatsapp: 0, instagram: 0, facebook: 0 };
    for (const c of byChannelAgg) {
      if (c._id in byChannel) byChannel[c._id] = c.count;
    }

    const byStatus = { new: 0, contacted: 0, resolved: 0 };
    for (const s of byStatusAgg) {
      if (s._id in byStatus) byStatus[s._id] = s.count;
    }

    res.json({
      year: targetYear,
      month: targetMonth,
      summary: {
        totalEnquiries,
        yearTotal,
        currentMonthCount,
        prevMonthCount,
        monthGrowthPct,
        totalProducts: allProducts.length,
        activeOffers: allProducts.filter((p) => p.discount > 0).length
      },
      monthlySeries,
      byChannel,
      byStatus,
      productEnquiryBreakdown
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', protect, requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['new', 'contacted', 'resolved'].includes(status)) {
      return res.status(400).json({ message: 'Invalid enquiry status' });
    }
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    return res.json({ enquiry });
  } catch (err) {
    return next(err);
  }
});

export default router;
