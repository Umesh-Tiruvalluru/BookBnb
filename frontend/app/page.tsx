"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ArrowRight, Plus } from "lucide-react";

const faqs = [
  {
    q: "How do I book a property online?",
    a: "Browse our properties, select your dates, and proceed to secure checkout via Stripe. You'll receive a confirmation email once your booking is complete.",
  },
  {
    q: "Can I get a refund after booking?",
    a: "Yes, you can cancel your booking from the My Bookings page. A full refund will be processed via Stripe automatically.",
  },
  {
    q: "How do I leave a review?",
    a: "After your stay is complete, visit the property page. If you have a completed booking, a review form will appear where you can rate and comment.",
  },
  {
    q: "Is my payment information secure?",
    a: "Absolutely. All payments are processed through Stripe's secure payment infrastructure. We never store your card details.",
  },
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/properties");
    }
  }, [isAuthenticated, router]);

  return (
    <div className="-mt-16">
      <section className="bg-[#565F51] pt-28 pb-16 md:pt-32 md:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
            <h1 className="font-heading text-[3rem] sm:text-[3.8rem] md:text-[4.5rem] lg:text-[5.2rem] font-normal leading-[1.08] text-[#f5f0e8] max-w-[700px]">
              Finding the best stay just for you
            </h1>

            <div className="flex flex-col w-full max-w-md">
              <Link
                href="/properties"
                className="group flex items-center justify-between py-5 border-b border-white/20 text-white hover:border-white/50 transition-colors"
              >
                <span className="text-base tracking-wide">Browse all properties</span>
                <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </Link>
              <Link
                href={isAuthenticated ? "/bookings" : "/register"}
                className="group flex items-center justify-between py-5 border-b border-white/20 text-white hover:border-white/50 transition-colors"
              >
                <span className="text-base tracking-wide">Book your next stay</span>
                <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </Link>
              <Link
                href="/register"
                className="group flex items-center justify-between py-5 border-b border-white/20 text-white hover:border-white/50 transition-colors"
              >
                <span className="text-base tracking-wide">Create your account</span>
                <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="relative">
        <img
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop"
          alt="Luxury modern villa"
          className="w-full h-[50vh] sm:h-[55vh] md:h-[60vh] object-cover"
        />

        <div className="absolute -bottom-14 right-8 sm:right-16 z-10">
          <div className="w-28 h-28 rounded-full bg-[#565F51] border-[6px] border-[#060606] flex items-center justify-center">
            <span className="font-heading text-white text-sm text-center italic leading-tight">
              New<br />Listings!
            </span>
          </div>
        </div>
      </div>

      <section className="bg-[#060606] pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-white/50 text-base sm:text-lg leading-relaxed max-w-lg">
            We are CozyStay. The most comfortable vacation rentals curated for you.
            Every comfort, every detail, taken care of.
          </p>
        </div>
      </section>

      <section className="bg-[#f5f5f3] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-6 mb-14">
            <div>
              <p className="section-label mb-4">How It Works</p>
              <h2 className="font-heading text-4xl md:text-5xl font-normal leading-[1.1]">
                Book with ease,<br />stay with joy
              </h2>
            </div>
            <p className="text-[#060606]/50 text-sm leading-relaxed max-w-sm lg:pt-8">
              Every property is hand-picked and comes with verified reviews,
              real-time availability, and secure Stripe payments. Browse,
              book, and relax.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                img: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=600&auto=format&fit=crop",
                title: "Browse & Filter",
                desc: "Search by location and guest count to find your perfect match instantly.",
                h: "h-56 md:h-64",
              },
              {
                img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600&auto=format&fit=crop",
                title: "Check Availability",
                desc: "Pick your dates and get real-time availability before you commit.",
                h: "h-72 md:h-80",
              },
              {
                img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=600&auto=format&fit=crop",
                title: "Secure Booking",
                desc: "Pay safely through Stripe with instant confirmation and email receipt.",
                h: "h-60 md:h-72",
              },
              {
                img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=600&auto=format&fit=crop",
                title: "Reviews & Ratings",
                desc: "Read honest guest reviews and share your own experience after every stay.",
                h: "h-68 md:h-[22rem]",
              },
            ].map((item, i) => (
              <div key={i}>
                <div className={`${item.h} overflow-hidden mb-4`}>
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="font-heading text-lg font-semibold mb-1">{item.title}</h3>
                <p className="text-[#060606]/40 text-sm leading-relaxed mb-3">{item.desc}</p>
                <Link
                  href="/properties"
                  className="group inline-flex items-center gap-2 text-sm font-medium"
                >
                  Learn more
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f0efed]">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center">
          <div className="h-[300px] sm:h-[360px] lg:h-[480px]">
            <img
              src="https://images.unsplash.com/photo-1616047006789-b7af5afb8c20?q=80&w=1000&auto=format&fit=crop"
              alt="Cozy interior"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="px-8 sm:px-12 lg:px-16 py-12 lg:py-16">
            <div className="max-w-lg">
              <p className="section-label mb-6">About</p>
              <h2 className="font-heading text-3xl md:text-4xl lg:text-[2.8rem] leading-[1.15] mb-8">
                Transparent pricing, verified guest reviews, and secure
                Stripe payments. Your next getaway is in safe hands with{" "}
                <span className="font-heading italic">CozyStay</span>
              </h2>
              <Link href="/properties">
                <button className="btn-outlined">Read More</button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-4 mb-4">
            <p className="section-label shrink-0 pt-3">Our Vision</p>
            <h2 className="font-heading text-3xl md:text-4xl lg:text-[2.8rem] leading-[1.15]">
              &ldquo;Browse stunning properties, check live availability,
              book securely, and share your experience. We are{" "}
              <span className="underline decoration-[#060606] underline-offset-4">CozyStay</span>,
              your home wherever you travel.&rdquo;
            </h2>
          </div>

          <div className="border-t border-[#060606]/15 my-14" />

          <div className="flex flex-col items-center text-center">
            <div className="w-[340px] h-[240px] sm:w-[480px] sm:h-[330px] md:w-[600px] md:h-[400px] lg:w-[700px] lg:h-[460px] rounded-[50%] overflow-hidden border-2 border-[#060606]/10 mb-12">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1000&auto=format&fit=crop"
                alt="Beautiful interior"
                className="w-full h-full object-cover"
              />
            </div>
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl mb-6">
              Get your dream stay!
            </h2>
            <Link href="/properties">
              <button className="btn-outlined">Show Properties</button>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#f5f5f3] py-20 md:py-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-label mb-4 text-center">FAQ</p>
          <h2 className="font-heading text-3xl md:text-4xl font-normal text-center mb-14">
            Frequently Asked Questions
          </h2>
          <div>
            {faqs.map((faq, i) => (
              <div key={i} className="border-b border-[#060606]/10">
                <button
                  className="w-full flex items-center justify-between py-6 text-left group"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="font-heading text-lg md:text-xl font-medium pr-6">{faq.q}</span>
                  <span
                    className={`shrink-0 w-8 h-8 border border-[#060606]/20 flex items-center justify-center transition-transform duration-300 ${
                      openFaq === i ? "rotate-45" : ""
                    }`}
                  >
                    <Plus className="h-4 w-4 text-[#060606]/50" />
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    openFaq === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-base text-[#060606]/50 leading-relaxed pb-6 max-w-2xl">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
