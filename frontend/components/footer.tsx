import Link from "next/link";
import Logo from "./logo";

export function Footer() {
  return (
    <footer className="bg-[#060606] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-1">
            <Logo light />
            <p className="text-sm text-white/50 mt-4 leading-relaxed">
              Discover and book unique properties around the world. Simple, secure, and effortless.
            </p>
          </div>

          <div>
            <p className="section-label !text-white/40 mb-4">Explore</p>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/properties" className="text-white/60 hover:text-white transition-colors">
                  Browse Properties
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="text-white/60 hover:text-white transition-colors">
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="section-label !text-white/40 mb-4">Account</p>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/login" className="text-white/60 hover:text-white transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-white/60 hover:text-white transition-colors">
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="section-label !text-white/40 mb-4">Stay Updated</p>
            <p className="text-sm text-white/50 mb-4">Get the latest properties and deals.</p>
            <div className="flex">
              <input
                type="email"
                placeholder="Email Address"
                className="flex-1 bg-transparent border border-white/20 px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-[#25be5f] focus:outline-none transition-colors"
              />
              <button className="bg-[#25be5f] text-white px-4 py-2.5 text-xs uppercase tracking-wider font-medium hover:bg-[#1ea550] transition-colors">
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 text-center text-sm text-white/30">
          &copy; {new Date().getFullYear()} CozyStay. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
