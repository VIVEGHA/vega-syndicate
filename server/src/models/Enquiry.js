import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: 120
    },
    phone: {
      type: String,
      required: [true, 'Phone / WhatsApp number is required'],
      trim: true,
      maxlength: 30
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null
    },
    productName: {
      type: String,
      trim: true,
      default: 'General Enquiry'
    },
    productCategory: {
      type: String,
      trim: true,
      default: 'General'
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      default: null
    },
    branchName: {
      type: String,
      trim: true,
      default: ''
    },
    channel: {
      type: String,
      enum: ['web', 'whatsapp', 'instagram', 'facebook'],
      default: 'web'
    },
    message: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ''
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'resolved'],
      default: 'new'
    }
  },
  { timestamps: true }
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ productId: 1, createdAt: -1 });
enquirySchema.index({ channel: 1, status: 1 });

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
