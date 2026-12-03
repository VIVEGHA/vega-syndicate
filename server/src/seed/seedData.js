import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Branch } from '../models/Branch.js';
import { Review } from '../models/Review.js';
import { Enquiry } from '../models/Enquiry.js';
import { SiteSettings } from '../models/SiteSettings.js';

export async function seedInitialData({ forceIfEmpty = false } = {}) {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@vegasyndicate.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (forceIfEmpty && existingAdmin) {
    const productCount = await Product.countDocuments();
    if (productCount > 0) return;
  }

  if (!existingAdmin) {
    const adminHash = await bcrypt.hash(adminPassword, 10);
    await User.create({
      name: 'Vega Syndicate Admin',
      email: adminEmail,
      phone: '+91 98765 43210',
      passwordHash: adminHash,
      role: 'admin'
    });
  }

  const customerEmail = 'customer@vegasyndicate.com';
  const existingCustomer = await User.findOne({ email: customerEmail });
  if (!existingCustomer) {
    const customerHash = await bcrypt.hash('Customer@123', 10);
    await User.create({
      name: 'Aarav Textiles',
      email: customerEmail,
      phone: '+91 98200 11223',
      passwordHash: customerHash,
      role: 'user'
    });
  }

  await SiteSettings.findOneAndUpdate(
    { singletonKey: 'primary' },
    {
      $setOnInsert: {
        singletonKey: 'primary',
        shopName: 'Vega Syndicate',
        tagline: 'Industrial & Domestic Sewing Machines, Motors & Genuine Spare Parts',
        phone: '+91 98765 43210',
        whatsappNumber: '919876543210',
        email: 'enquiries@vegasyndicate.com',
        instagramUrl: 'https://instagram.com/vegasyndicate',
        facebookUrl: 'https://facebook.com/vegasyndicate',
        aboutStory:
          'Founded with a commitment to keep workshops, boutiques, and garment factories running without downtime, Vega Syndicate supplies precision sewing machines and OEM-grade spare parts. Every enquiry is handled personally by our technicians via WhatsApp, Instagram, Facebook, or in-store consultation.'
      }
    },
    { upsert: true, new: true }
  );

  let branches = await Branch.find();
  if (branches.length === 0) {
    branches = await Branch.insertMany([
      {
        name: 'Vega Syndicate - Main Showroom & Service Hub',
        addressLine: '42 Avinashi Road, Apparel Park Complex',
        landmark: 'Opposite Textile Chamber',
        city: 'Tiruppur',
        state: 'Tamil Nadu',
        pincode: '641602',
        phone: '+91 98765 43210',
        whatsapp: '919876543210',
        mapUrl: 'https://maps.google.com/?q=Tiruppur+Tamil+Nadu',
        timings: 'Mon - Sat: 9:30 AM - 8:30 PM',
        isHeadquarters: true,
        isActive: true
      },
      {
        name: 'Vega Syndicate - Spare Parts & Motor Center',
        addressLine: '118 Ring Road, Textile Market Square',
        landmark: 'Near Mill Gate No. 2',
        city: 'Surat',
        state: 'Gujarat',
        pincode: '395002',
        phone: '+91 98765 43211',
        whatsapp: '919876543211',
        mapUrl: 'https://maps.google.com/?q=Surat+Gujarat',
        timings: 'Mon - Sat: 10:00 AM - 8:00 PM',
        isHeadquarters: false,
        isActive: true
      }
    ]);
  }

  let products = await Product.find();
  if (products.length === 0) {
    products = await Product.insertMany([
      {
        name: 'VegaPro DDL-9000 Direct-Drive Lockstitch Machine',
        sku: 'VS-IND-9000',
        category: 'Industrial Sewing Machines',
        price: 38500,
        discount: 12,
        description:
          'High-speed 5000 RPM direct-drive single-needle lockstitch machine with integrated LED worklight, automatic thread trimmer, and whisper-quiet energy-saving servo motor.',
        imageUrl: '/images/products/industrial-lockstitch.svg',
        brand: 'VegaPro',
        isFeatured: true,
        inStock: true,
        enquiryCount: 18
      },
      {
        name: 'Juki-Grade 4-Thread Heavy Duty Overlock Machine',
        sku: 'VS-OVL-6814',
        category: 'Overlock & Interlock',
        price: 44000,
        discount: 15,
        description:
          '4-thread industrial overlock machine engineered for knitwear, t-shirts, and stretch fabrics with differential feed control and sealed oil-lubrication system.',
        imageUrl: '/images/products/overlock-machine.svg',
        brand: 'VegaPro',
        isFeatured: true,
        inStock: true,
        enquiryCount: 14
      },
      {
        name: 'VegaHome StitchMaster 28-Pattern Domestic Machine',
        sku: 'VS-DOM-280',
        category: 'Domestic Sewing Machines',
        price: 14500,
        discount: 10,
        description:
          'Compact tabletop free-arm sewing machine with 28 built-in stitch patterns, 1-step buttonhole, automatic needle threader, and heavy-duty metal chassis.',
        imageUrl: '/images/products/domestic-machine.svg',
        brand: 'VegaHome',
        isFeatured: true,
        inStock: true,
        enquiryCount: 11
      },
      {
        name: 'VegaEmbroidery 12-Needle Computerized Single Head',
        sku: 'VS-EMB-1201',
        category: 'Embroidery Machines',
        price: 265000,
        discount: 8,
        description:
          'Commercial 12-needle multi-color embroidery system with 10-inch touchscreen controller, cap/garment hoops, USB design import, and auto color change.',
        imageUrl: '/images/products/embroidery-machine.svg',
        brand: 'VegaTech',
        isFeatured: true,
        inStock: true,
        enquiryCount: 9
      },
      {
        name: 'Brushless 750W Digital Servo Motor Kit',
        sku: 'VS-MOT-750',
        category: 'Motors & Stands',
        price: 6800,
        discount: 18,
        description:
          'Energy-saving 750W brushless servo motor with digital speed controller (200-4500 RPM), needle positioner compatibility, and universal mounting bracket.',
        imageUrl: '/images/products/servo-motor.svg',
        brand: 'VegaDrive',
        isFeatured: false,
        inStock: true,
        enquiryCount: 16
      },
      {
        name: 'Cobalt Titanium Rotary Hook & Bobbin Case Set',
        sku: 'VS-SP-HOOK01',
        category: 'Bobbins & Hooks',
        price: 1650,
        discount: 20,
        description:
          'Precision Japanese-steel rotary hook assembly paired with anti-backlash spring bobbin case and 10 stainless steel bobbins for high-speed lockstitch machines.',
        imageUrl: '/images/products/rotary-hook.svg',
        brand: 'VegaParts',
        isFeatured: false,
        inStock: true,
        enquiryCount: 12
      },
      {
        name: 'Organ & Schmetz Industrial Needle Pack (100 pcs)',
        sku: 'VS-NDL-DBX1',
        category: 'Spare Parts & Needles',
        price: 950,
        discount: 0,
        description:
          'Bulk workshop pack of 100 DBx1 / 16x231 hardened chrome needles in sizes 11, 14, 16, and 18 suitable for cotton, denim, and woven synthetics.',
        imageUrl: '/images/products/needles-pack.svg',
        brand: 'VegaParts',
        isFeatured: false,
        inStock: true,
        enquiryCount: 7
      },
      {
        name: 'Teflon & Hinged Zipper Presser Foot Combo (8 pcs)',
        sku: 'VS-FT-COMBO8',
        category: 'Presser Feet & Attachments',
        price: 1250,
        discount: 15,
        description:
          'Complete 8-piece industrial presser foot kit including Teflon non-stick foot, left/right invisible zipper feet, compensating edge foot, and roller foot.',
        imageUrl: '/images/products/presser-feet.svg',
        brand: 'VegaParts',
        isFeatured: false,
        inStock: true,
        enquiryCount: 8
      },
      {
        name: '5-Thread Interlock Flatlock Coverstitch Machine',
        sku: 'VS-INT-500',
        category: 'Overlock & Interlock',
        price: 52000,
        discount: 0,
        description:
          'Cylinder-bed flatlock coverstitch machine designed for athletic wear, necklines, and bottom hemming with smooth top-and-bottom decorative stitch.',
        imageUrl: '/images/products/overlock-machine.svg',
        brand: 'VegaPro',
        isFeatured: false,
        inStock: true,
        enquiryCount: 6
      },
      {
        name: 'Heavy-Duty Powder-Coated Machine Table & Stand',
        sku: 'VS-STD-HD01',
        category: 'Motors & Stands',
        price: 4900,
        discount: 5,
        description:
          'Ergonomic laminated wooden tabletop with vibration-damping steel H-stand, leveling feet, drawer tray, and pre-drilled motor mount.',
        imageUrl: '/images/products/servo-motor.svg',
        brand: 'VegaDrive',
        isFeatured: false,
        inStock: true,
        enquiryCount: 5
      }
    ]);
  }

  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0) {
    await Review.insertMany([
      {
        customerName: 'Ramesh Kumar',
        city: 'Tiruppur',
        productId: products[0]._id,
        productName: products[0].name,
        rating: 5,
        comment:
          'Bought 6 direct-drive lockstitch units for our export unit. WhatsApp enquiry response was fast and installation support was spot-on.'
      },
      {
        customerName: 'Meenakshi Boutique',
        city: 'Coimbatore',
        productId: products[1]._id,
        productName: products[1].name,
        rating: 5,
        comment:
          'Genuine overlock spare parts and very fair pricing. Their technician guided us on tension settings over a video call.'
      },
      {
        customerName: 'Farhan Apparel Works',
        city: 'Surat',
        productId: products[4]._id,
        productName: products[4].name,
        rating: 4,
        comment:
          'Upgraded all our clutch motors to the 750W brushless servo motors. Noticeable drop in electricity bill and shop noise.'
      },
      {
        customerName: 'Priya Tailor Studio',
        city: 'Bengaluru',
        productId: products[2]._id,
        productName: products[2].name,
        rating: 5,
        comment:
          'Loved the VegaHome StitchMaster for my bridal boutique. Super smooth stitch quality on silk and organza.'
      }
    ]);
  }

  const enquiryCount = await Enquiry.countDocuments();
  if (enquiryCount === 0) {
    const now = new Date();
    const year = now.getUTCFullYear();
    const currentMonth = now.getUTCMonth(); // 0-indexed

    const sampleSeeds = [
      { mOffset: -4, pIdx: 0, channel: 'whatsapp', status: 'resolved', name: 'Kaveri Garments', phone: '+91 98422 10011' },
      { mOffset: -4, pIdx: 4, channel: 'web', status: 'resolved', name: 'Surya Tailors', phone: '+91 98422 10012' },
      { mOffset: -3, pIdx: 1, channel: 'whatsapp', status: 'resolved', name: 'Apex Knitwear', phone: '+91 98422 10013' },
      { mOffset: -3, pIdx: 5, channel: 'facebook', status: 'resolved', name: 'Dinesh Stitch Hub', phone: '+91 98422 10014' },
      { mOffset: -3, pIdx: 0, channel: 'instagram', status: 'resolved', name: 'Neha Designs', phone: '+91 98422 10015' },
      { mOffset: -2, pIdx: 2, channel: 'whatsapp', status: 'resolved', name: 'Lakshmi Boutique', phone: '+91 98422 10016' },
      { mOffset: -2, pIdx: 3, channel: 'web', status: 'contacted', name: 'Royal Embroidery', phone: '+91 98422 10017' },
      { mOffset: -2, pIdx: 4, channel: 'whatsapp', status: 'resolved', name: 'Mohan Fashion', phone: '+91 98422 10018' },
      { mOffset: -1, pIdx: 0, channel: 'whatsapp', status: 'resolved', name: 'Vimal Textiles', phone: '+91 98422 10019' },
      { mOffset: -1, pIdx: 1, channel: 'instagram', status: 'contacted', name: 'Zara Stitch Studio', phone: '+91 98422 10020' },
      { mOffset: -1, pIdx: 5, channel: 'web', status: 'resolved', name: 'Prakash Repairs', phone: '+91 98422 10021' },
      { mOffset: -1, pIdx: 6, channel: 'facebook', status: 'resolved', name: 'Shakti Uniforms', phone: '+91 98422 10022' },
      { mOffset: 0, pIdx: 0, channel: 'whatsapp', status: 'new', name: 'Arjun Exports', phone: '+91 98422 10023' },
      { mOffset: 0, pIdx: 0, channel: 'web', status: 'contacted', name: 'Classic Tailoring Co.', phone: '+91 98422 10024' },
      { mOffset: 0, pIdx: 1, channel: 'whatsapp', status: 'new', name: 'Metro Knit Lab', phone: '+91 98422 10025' },
      { mOffset: 0, pIdx: 4, channel: 'instagram', status: 'new', name: 'Ananya Bridal', phone: '+91 98422 10026' },
      { mOffset: 0, pIdx: 7, channel: 'facebook', status: 'contacted', name: 'Seema Creations', phone: '+91 98422 10027' },
      { mOffset: 0, pIdx: 3, channel: 'web', status: 'new', name: 'Lotus Monograms', phone: '+91 98422 10028' }
    ];

    const docs = sampleSeeds.map((item, idx) => {
      const targetMonth = Math.max(0, currentMonth + item.mOffset);
      const createdAt = new Date(Date.UTC(year, targetMonth, Math.min(25, 4 + idx), 10, 30));
      const prod = products[item.pIdx];
      const branch = branches[idx % branches.length];
      return {
        customerName: item.name,
        phone: item.phone,
        email: '',
        productId: prod._id,
        productName: prod.name,
        productCategory: prod.category,
        branchId: branch._id,
        branchName: `${branch.name} (${branch.city})`,
        channel: item.channel,
        message: `Interested in ${prod.name}. Please share best dealer quote and availability.`,
        status: item.status,
        createdAt,
        updatedAt: createdAt
      };
    });

    await Enquiry.insertMany(docs);
  }
}
