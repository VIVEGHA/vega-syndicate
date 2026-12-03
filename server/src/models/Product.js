import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = [
  'Industrial Sewing Machines',
  'Domestic Sewing Machines',
  'Overlock & Interlock',
  'Embroidery Machines',
  'Motors & Stands',
  'Spare Parts & Needles',
  'Bobbins & Hooks',
  'Presser Feet & Attachments'
];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 140
    },
    sku: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: PRODUCT_CATEGORIES
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative'],
      max: [90, 'Discount cannot exceed 90%']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 2500
    },
    imageUrl: {
      type: String,
      required: [true, 'Product photo is required'],
      trim: true
    },
    brand: {
      type: String,
      trim: true,
      default: 'Vega Syndicate'
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    inStock: {
      type: Boolean,
      default: true
    },
    enquiryCount: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

productSchema.virtual('finalPrice').get(function getFinalPrice() {
  const pct = this.discount || 0;
  return Math.round(this.price * (1 - pct / 100));
});

productSchema.index({ name: 'text', description: 'text', brand: 'text' });
productSchema.index({ category: 1, price: 1, discount: -1 });

export const Product = mongoose.model('Product', productSchema);
