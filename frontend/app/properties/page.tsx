"use client";

import type React from "react";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import { propertiesApi, type Property } from "@/lib/api-client";
import Image from "next/image";
import { MapPin, Star, Users, ArrowRight } from "lucide-react";

function PropertyCard({ property }: { property: Property }) {
  return (
    <Link href={`/properties/${property.id}`} className="group block">
      <div className="overflow-hidden">
        <div className="relative w-full h-56 bg-[#ebebeb] overflow-hidden">
          {property.thumbnail_url?.Valid ? (
            <Image
              src={property.thumbnail_url.String}
              alt={property.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#060606]/30 text-sm">
              No Image
            </div>
          )}
        </div>
        <div className="py-4 space-y-2">
          <div className="flex items-start justify-between">
            <h3 className="font-heading text-lg font-semibold line-clamp-1">{property.title}</h3>
            <span className="text-sm font-semibold whitespace-nowrap ml-3">
              ${property.price_per_night}<span className="text-[#060606]/40 font-normal">/night</span>
            </span>
          </div>
          <p className="text-sm text-[#060606]/50 flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {property.location}
          </p>
          <div className="flex items-center gap-4 text-sm text-[#060606]/50">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> {property.max_guests} guests
            </span>
            {property.total_reviews > 0 && (
              <span className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                {property.average_rating.toFixed(1)}
                <span>({property.total_reviews})</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs uppercase tracking-[0.1em] font-medium text-[#25be5f] pt-1 group-hover:gap-2 transition-all">
            View Details <ArrowRight className="h-3 w-3" />
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ location: "", max_guests: "" });

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    setIsLoading(true);
    try {
      const response = await propertiesApi.getAll();
      setProperties(response.data || []);
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (filters.location && !p.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
      if (filters.max_guests && p.max_guests < parseInt(filters.max_guests)) return false;
      return true;
    });
  }, [properties, filters]);

  const clearFilters = () => setFilters({ location: "", max_guests: "" });

  return (
    <div>
      <div className="relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=2071&auto=format&fit=crop"
          alt="Luxury property"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#060606]/60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <p className="section-label !text-white/50 mb-3">Our Properties</p>
          <h1 className="font-heading text-4xl md:text-5xl text-white">
            Discover Your Perfect Stay
          </h1>
          <p className="text-white/50 mt-3 max-w-xl">
            Explore our curated collection of unique properties worldwide.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row gap-4 mb-10 pb-10 border-b border-[#060606]/10">
          <input
            placeholder="Location"
            name="location"
            value={filters.location}
            onChange={handleFilterChange}
            className="input-underline sm:max-w-xs"
          />
          <input
            type="number"
            placeholder="Min Guests"
            name="max_guests"
            value={filters.max_guests}
            onChange={handleFilterChange}
            min="1"
            className="input-underline sm:max-w-xs"
          />
          <button className="btn-outlined self-start" onClick={clearFilters}>
            Clear
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="w-full h-56 bg-[#ebebeb]" />
                <div className="py-4 space-y-3">
                  <div className="h-5 bg-[#ebebeb] w-2/3" />
                  <div className="h-4 bg-[#ebebeb] w-1/2" />
                  <div className="h-4 bg-[#ebebeb] w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[#060606]/40">No properties found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
