import mongoose from 'mongoose';

const branchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Branch name is required'],
      trim: true,
      maxlength: 120
    },
    addressLine: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true,
      maxlength: 300
    },
    landmark: {
      type: String,
      trim: true,
      default: ''
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 80
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      maxlength: 80
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
      maxlength: 20
    },
    phone: {
      type: String,
      required: [true, 'Branch phone is required'],
      trim: true,
      maxlength: 30
    },
    whatsapp: {
      type: String,
      trim: true,
      default: ''
    },
    mapUrl: {
      type: String,
      trim: true,
      default: ''
    },
    timings: {
      type: String,
      trim: true,
      default: 'Mon - Sat: 9:30 AM - 8:00 PM'
    },
    isHeadquarters: {
      type: Boolean,
      default: false
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

branchSchema.index({ isActive: 1, isHeadquarters: -1, createdAt: 1 });

export const Branch = mongoose.model('Branch', branchSchema);
