"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { LogOut, Menu, X, User, ChevronDown } from "lucide-react";
import Logo from "./logo";

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const getUserInitials = () => {
    if (!user) return "U";
    const first = user.first_name?.charAt(0) || "";
    const last = user.last_name?.charAt(0) || "";
    return `${first}${last}`.toUpperCase() || "U";
  };

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const navLinkClass =
    "text-xs uppercase tracking-[0.15em] font-medium text-white/70 hover:text-white transition-colors";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 w-full bg-[#565F51]/90 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/">
            <Logo light />
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/properties" className={navLinkClass}>
              Browse
            </Link>
            {isAuthenticated && (
              <Link href="/bookings" className={navLinkClass}>
                My Bookings
              </Link>
            )}
            {isAdmin && (
              <Link href="/admin" className={navLinkClass}>
                Admin
              </Link>
            )}

            {isAuthenticated && user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 text-white/70 hover:text-white transition-colors"
                >
                  <div className="h-8 w-8 bg-[#25be5f] flex items-center justify-center text-white text-xs font-semibold">
                    {getUserInitials()}
                  </div>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white text-[#060606] border border-[#060606]/10 shadow-lg z-50">
                    <div className="px-4 py-3 border-b border-[#060606]/10">
                      <p className="text-sm font-medium">
                        {user.first_name} {user.last_name}
                      </p>
                      <p className="text-xs text-[#060606]/50">{user.email}</p>
                    </div>
                    <Link
                      href="/bookings"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-[#ebebeb] transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <User className="h-4 w-4" /> My Bookings
                    </Link>
                    <button
                      onClick={() => { logout(); setDropdownOpen(false); }}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-[#dc2626] hover:bg-[#ebebeb] transition-colors"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/login" className={navLinkClass}>
                  Login
                </Link>
                <Link
                  href="/register"
                  className="btn-filled !py-2 !px-5 !text-[0.7rem]"
                >
                  Join
                </Link>
              </div>
            )}
          </div>

          <button
            className="md:hidden text-white p-2"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-50 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed top-0 right-0 h-full w-72 bg-white z-50 md:hidden transition-transform">
            <div className="flex items-center justify-between p-4 border-b border-[#060606]/10">
              <Logo />
              <button onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5 text-[#060606]" />
              </button>
            </div>
            <div className="flex flex-col p-4 gap-1">
              <Link
                href="/properties"
                className="py-3 text-sm uppercase tracking-[0.1em] font-medium text-[#060606]/70 hover:text-[#060606]"
                onClick={() => setMobileOpen(false)}
              >
                Browse
              </Link>
              {isAuthenticated && (
                <Link
                  href="/bookings"
                  className="py-3 text-sm uppercase tracking-[0.1em] font-medium text-[#060606]/70 hover:text-[#060606]"
                  onClick={() => setMobileOpen(false)}
                >
                  My Bookings
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="py-3 text-sm uppercase tracking-[0.1em] font-medium text-[#060606]/70 hover:text-[#060606]"
                  onClick={() => setMobileOpen(false)}
                >
                  Admin
                </Link>
              )}

              {isAuthenticated && user ? (
                <div className="border-t border-[#060606]/10 mt-3 pt-4">
                  <p className="text-sm font-medium">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-xs text-[#060606]/50 mb-4">{user.email}</p>
                  <button
                    className="flex items-center gap-2 text-sm text-[#dc2626]"
                    onClick={() => { logout(); setMobileOpen(false); }}
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              ) : (
                <div className="border-t border-[#060606]/10 mt-3 pt-4 flex flex-col gap-3">
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <button className="btn-outlined w-full">Login</button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    <button className="btn-filled w-full">Sign Up</button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
