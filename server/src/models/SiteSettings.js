import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true
    },
    shopName: {
      type: String,
      default: 'Vega Syndicate'
    },
    tagline: {
      type: String,
      default: 'Precision Sewing Machines & Genuine Spare Parts'
    },
    phone: {
      type: String,
      default: '+91 98765 43210'
    },
    whatsappNumber: {
      type: String,
      default: '919876543210'
    },
    email: {
      type: String,
      default: 'enquiries@vegasyndicate.com'
    },
    instagramUrl: {
      type: String,
      default: 'https://instagram.com/vegasyndicate'
    },
    facebookUrl: {
      type: String,
      default: 'https://facebook.com/vegasyndicate'
    },
    aboutStory: {
      type: String,
      default:
        'Vega Syndicate is a trusted destination for industrial and domestic sewing machines, motors, and precision spare parts. We connect garment workshops, boutiques, tailors, and home creators directly with expert guidance and genuine parts through personal enquiry.'
    }
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
