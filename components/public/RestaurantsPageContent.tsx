"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, MapPin, Star, ArrowRight } from "lucide-react";
import { API_URL } from "@/store/auth";

type Restaurant = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string;
  country: string;
  address: string;
  logoUrl: string | null;
  averageRating: number;
};

export default function RestaurantsPageContent() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/restaurants`)
      .then(res => res.json())
      .then(data => {
        setRestaurants(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredRestaurants = restaurants.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full max-w-[1300px] mx-auto px-5 py-12">
      <div className="text-center mb-16 animate-in slide-in-from-bottom-5 duration-700">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-6">
          Nos Restaurants <span className="text-[#E8181B]">Partenaires</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Découvrez les meilleurs restaurants de votre ville, commandez en ligne et profitez d'une expérience culinaire exceptionnelle.
        </p>
      </div>

      <div className="max-w-xl mx-auto mb-16 relative animate-in fade-in duration-1000">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6" />
        <input 
          type="text"
          placeholder="Rechercher un restaurant, une ville..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-14 pr-6 py-4 rounded-full border-2 border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-lg text-gray-900 dark:text-white focus:outline-none focus:border-[#E8181B] focus:ring-4 focus:ring-[#E8181B]/10 transition-all shadow-sm"
        />
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-[#E8181B] rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRestaurants.map((restaurant, i) => (
            <Link 
              href={`/${restaurant.slug}`} 
              key={restaurant.id}
              className="group bg-white dark:bg-[#1A1A1A] rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-[#E8181B]/10 border border-gray-100 dark:border-[#2D2D2D] transition-all duration-300 hover:-translate-y-2 animate-in fade-in slide-in-from-bottom-5"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="h-48 bg-gray-100 dark:bg-black relative overflow-hidden flex items-center justify-center">
                {restaurant.logoUrl ? (
                  <img src={restaurant.logoUrl} alt={restaurant.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="text-gray-400 font-bold text-2xl uppercase">{restaurant.name[0]}</div>
                )}
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md dark:bg-black/90 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="font-bold text-sm text-gray-900 dark:text-white">{restaurant.averageRating > 0 ? restaurant.averageRating.toFixed(1) : "Nouveau"}</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-[#E8181B] transition-colors">{restaurant.name}</h3>
                <div className="flex items-start gap-2 text-gray-500 dark:text-gray-400 mb-4">
                  <MapPin className="w-5 h-5 shrink-0 mt-0.5 text-[#E8181B]" />
                  <span className="text-sm line-clamp-2">{restaurant.address}, {restaurant.city}</span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-6">
                  {restaurant.description || "Aucune description disponible."}
                </p>
                <div className="flex items-center text-[#E8181B] font-semibold group-hover:gap-3 transition-all">
                  Visiter le restaurant <ArrowRight className="w-5 h-5 ml-2" />
                </div>
              </div>
            </Link>
          ))}

          {filteredRestaurants.length === 0 && (
            <div className="col-span-full text-center py-20">
              <div className="text-6xl mb-4">🍽️</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Aucun restaurant trouvé</h3>
              <p className="text-gray-500 dark:text-gray-400">Essayez de modifier vos critères de recherche.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
