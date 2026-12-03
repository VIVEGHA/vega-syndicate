import express from 'express';
import { SiteSettings } from '../models/SiteSettings.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

async function getOrCreateSettings() {
  let settings = await SiteSettings.findOne({ singletonKey: 'primary' });
  if (!settings) {
    settings = await SiteSettings.create({ singletonKey: 'primary' });
  }
  return settings;
}

router.get('/', async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.put('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const current = await getOrCreateSettings();
    const allowedFields = [
      'shopName',
      'tagline',
      'phone',
      'whatsappNumber',
      'email',
      'instagramUrl',
      'facebookUrl',
      'aboutStory'
    ];
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        current[key] = String(req.body[key]).trim();
      }
    }
    await current.save();
    res.json({ settings: current });
  } catch (err) {
    next(err);
  }
});

export default router;
