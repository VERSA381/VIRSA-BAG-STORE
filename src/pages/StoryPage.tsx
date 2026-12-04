import React from 'react';
import { ArrowRight, Heart, ShieldCheck, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HERO_CAMPAIGN_IMAGE, STUDIO_GALLERY_IMAGES } from '../data/seedData';

export function StoryPage() {
  const { navigate } = useStore();

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Intro Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9C6B29] font-semibold">
            VIRSA Atelier · Islamabad
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#14110F] leading-tight">
            Heritage Woven by Hand, Carried with{' '}
            <span className="italic text-[#9C6B29] font-normal">Grace</span>
          </h1>
          <p className="text-base text-[#4A3B30] leading-relaxed">
            Founded with a devotion to slow fashion and feminine artistry, VIRSA celebrates the timeless beauty of handmade crochet bags. Every hand-knotted stitch, woven strap, and silk ribbon is assembled in small batches so your piece feels unmistakably personal.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('#/shop')}
              className="px-6 py-3 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Explore the Collection</span>
              <ArrowRight className="w-4 h-4 text-[#C89B54]" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#E6DAC8] bg-[#F3ECE1]">
            <img
              src={HERO_CAMPAIGN_IMAGE}
              alt="VIRSA Handmade Ivory Crochet Bag"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Three Craft Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-7">
          <Heart className="w-6 h-6 text-[#B88642] mb-4" />
          <h2 className="font-display text-xl font-semibold text-[#14110F] mb-2">
            14+ Hours Per Crochet Tote
          </h2>
          <p className="text-sm text-[#5C4B3E] leading-relaxed">
            Our signature Daisy Crochet pieces are knotted tightly by hand using braided cotton cord so they hold their upright architectural form year after year.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-7">
          <Sparkles className="w-6 h-6 text-[#B88642] mb-4" />
          <h2 className="font-display text-xl font-semibold text-[#14110F] mb-2">
            Curated Hardware & Linings
          </h2>
          <p className="text-sm text-[#5C4B3E] leading-relaxed">
            Every crochet bag features anti-tarnish brushed gold clasps, structured base feet, and soft cotton canvas interiors tailored to safeguard daily essentials.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-7">
          <ShieldCheck className="w-6 h-6 text-[#B88642] mb-4" />
          <h2 className="font-display text-xl font-semibold text-[#14110F] mb-2">
            Ethical Women Artisans
          </h2>
          <p className="text-sm text-[#5C4B3E] leading-relaxed">
            We partner directly with home-based women artisans across Islamabad, Rawalpindi, and Lahore, guaranteeing fair wages and flexible atelier craft.
          </p>
        </div>
      </section>

      {/* Care Guide */}
      <section className="bg-[#F3ECE1] rounded-2xl border border-[#E6DAC8] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-4 aspect-square rounded-xl overflow-hidden bg-white border border-[#E6DAC8]">
          <img
            src={STUDIO_GALLERY_IMAGES.daisyIvory}
            alt="Daisy Artisanal Crochet Care"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14110F]">
            Caring for Your VIRSA Piece
          </h2>
          <ul className="space-y-2.5 text-sm text-[#4A3B30]">
            <li>· Store inside the complimentary cotton dust bag away from direct humidity.</li>
            <li>· Spot-clean crochet weaves gently with cool water and mild soap; air dry flat.</li>
            <li>· Wipe brushed gold clasps and chain hardware gently with a dry microfiber cloth.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
