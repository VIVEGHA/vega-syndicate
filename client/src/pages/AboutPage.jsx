import { Link } from 'react-router-dom';
import { Award, Building2, CheckCircle2, Cog, MessageCircle, Wrench } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { openChannelEnquiry } from '../lib/enquiryChannels';

export default function AboutPage() {
  const { settings, branches } = useSite();

  const pillars = [
    {
      icon: Cog,
      title: 'Complete Machine Range',
      text: 'From single-needle lockstitch and 4-thread overlock machines to multi-needle computerized embroidery and home sewing units.'
    },
    {
      icon: Wrench,
      title: 'Genuine Spare Parts',
      text: 'Rotary hooks, bobbin cases, DBx1 & DPx5 needles, brushless servo motors, presser feet, belts, and loopers kept ready in stock.'
    },
    {
      icon: Award,
      title: 'Personal Consultation First',
      text: 'Instead of blind online checkouts, our technicians verify fabric type, needle gauge, and power specs with you over WhatsApp or phone.'
    },
    {
      icon: Building2,
      title: 'Expanding Branch Network',
      text: `${branches.length} dedicated showroom & service locations ready for live demos, bulk orders, and machine servicing.`
    }
  ];

  return (
    <div>
      <section className="bg-brand-50/70 border-b border-blue-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              About {settings.shopName || 'Vega Syndicate'}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Powering Garment Workshops, Boutiques &amp; Tailors
            </h1>
            <p className="text-slate-600 leading-relaxed text-base">
              {settings.aboutStory ||
                'Vega Syndicate supplies high-performance sewing machines, energy-efficient servo motors, and OEM spare parts with personal technician-backed enquiry support.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/products"
                className="px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition"
              >
                Explore Catalog
              </Link>
              <button
                type="button"
                onClick={() => openChannelEnquiry({ settings, channel: 'whatsapp' })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-blue-200 text-brand-800 hover:bg-blue-50 text-sm font-bold transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-blue-100 p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-extrabold text-brand-900">Why Customers Choose Us</h2>
            {[
              'Direct personal enquiry via WhatsApp, Instagram & Facebook',
              'Tested machines before dispatch & setup guidance',
              'Transparent workshop & bulk discount pricing',
              'Multi-branch support for future factory expansion'
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="bg-white rounded-2xl border border-blue-100 p-6 shadow-xs"
              >
                <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{p.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{p.text}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
