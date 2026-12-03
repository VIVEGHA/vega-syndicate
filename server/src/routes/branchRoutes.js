import express from 'express';
import { Branch } from '../models/Branch.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const showAll = req.query.all === 'true';
    const filter = showAll ? {} : { isActive: true };
    const branches = await Branch.find(filter).sort({ isHeadquarters: -1, createdAt: 1 });
    res.json({ branches });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const branch = await Branch.create(req.body);
    return res.status(201).json({ branch });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const branch = await Branch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!branch) {
      return res.status(404).json({ message: 'Branch not found' });
    }
    return res.json({ branch });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const branch = await Branch.findByIdAndDelete(req.params.id);
    if (!branch) {
      return res.status(404).json({ message: 'Branch not found' });
    }
    return res.json({ message: 'Branch removed successfully' });
  } catch (err) {
    return next(err);
  }
});

export default router;
