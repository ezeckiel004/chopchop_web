"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingCart, MapPin, Star, Phone, Mail, Camera, Globe, Clock, Plus, Minus, Info, ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { API_URL } from "@/store/auth";
import { useCartStore } from "@/store/cart";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function RestaurantPublicContent({ slug }: { slug: string }) {
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [legalModal, setLegalModal] = useState<'mentions' | 'privacy' | null>(null);
  
  const cartStore = useCartStore();
  const cartCount = cartStore.items.reduce((acc, i) => acc + i.qty, 0);

  useEffect(() => {
    fetch(`${API_URL}/restaurants/${slug}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        setRestaurant(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex justify-center items-center">
        <div className="w-16 h-16 border-4 border-gray-200 rounded-full animate-spin border-t-theme" style={{ borderTopColor: 'var(--theme-primary)' }}></div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex flex-col justify-center items-center p-5 text-center">
        <div className="text-8xl mb-6">🤷‍♂️</div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Restaurant Introuvable</h1>
        <p className="text-gray-500 mb-8 max-w-md">Ce restaurant n'existe pas ou n'est plus disponible sur notre plateforme.</p>
        <Link href="/restaurants" className="btn-primary">
          <ArrowLeft className="mr-2 w-5 h-5" /> Retour aux restaurants
        </Link>
      </div>
    );
  }

  const allProducts = restaurant.categories?.flatMap((c: any) => c.products) || [];
  const displayedProducts = activeCategory === "all" ? allProducts : restaurant.categories?.find((c: any) => c.id === activeCategory)?.products || [];

  const themeColor = restaurant.settings?.themeColor || "#E8181B";
  const fontFamily = restaurant.settings?.fontFamily || "Inter";
  const socialLinks = restaurant.settings?.socialLinks || {};

  return (
    <main 
      className="min-h-screen bg-gray-50 dark:bg-[#111111]"
      style={{ fontFamily: `"${fontFamily}", sans-serif` }}
    >
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=${fontFamily.replace(/\s+/g, '+')}:wght@400;500;700;900&display=swap');
        
        :root {
          --theme-primary: ${themeColor};
        }
        .text-theme { color: var(--theme-primary) !important; }
        .bg-theme { background-color: var(--theme-primary) !important; }
        .border-theme { border-color: var(--theme-primary) !important; }
        .hover-bg-theme:hover { background-color: var(--theme-primary) !important; }
        .hover-text-theme:hover { color: var(--theme-primary) !important; }
      `}} />
      
      {/* Dynamic Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${scrolled ? "bg-white/90 dark:bg-[#1A1A1A]/90 backdrop-blur-md shadow-md py-3" : "bg-transparent py-5"}`}>
        <div className="w-full max-w-[1300px] mx-auto px-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {restaurant.logoUrl ? (
              <img src={restaurant.logoUrl} alt={restaurant.name} className="h-10 w-10 rounded-full object-cover border-2 border-white shadow-sm" />
            ) : (
              <div className="w-10 h-10 bg-theme rounded-full flex items-center justify-center text-white font-bold">{restaurant.name[0]}</div>
            )}
            <span className={`font-black text-xl tracking-tight ${scrolled ? 'text-gray-900 dark:text-white' : 'text-white drop-shadow-md'}`}>
              {restaurant.name}
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollTo('accueil')} className={`font-bold text-sm hover-text-theme transition-colors ${scrolled ? 'text-gray-600 dark:text-gray-300' : 'text-white/90 drop-shadow-md'}`}>Accueil</button>
            <button onClick={() => scrollTo('menu')} className={`font-bold text-sm hover-text-theme transition-colors ${scrolled ? 'text-gray-600 dark:text-gray-300' : 'text-white/90 drop-shadow-md'}`}>Menu</button>
            <button onClick={() => scrollTo('blog')} className={`font-bold text-sm hover-text-theme transition-colors ${scrolled ? 'text-gray-600 dark:text-gray-300' : 'text-white/90 drop-shadow-md'}`}>Blog</button>
            <button onClick={() => scrollTo('contact')} className={`font-bold text-sm hover-text-theme transition-colors ${scrolled ? 'text-gray-600 dark:text-gray-300' : 'text-white/90 drop-shadow-md'}`}>Contact</button>
          </div>

          <div className="flex items-center gap-4">
            <div className={`p-1 rounded-full ${scrolled ? 'bg-gray-100 dark:bg-[#2D2D2D]' : 'bg-white/20 backdrop-blur-sm'}`}>
              <ThemeToggle />
            </div>
            <Link href="/panier" className={`relative flex items-center p-3 rounded-full transition-colors ${scrolled ? 'bg-gray-100 dark:bg-[#2D2D2D] text-gray-900 dark:text-white hover-text-theme' : 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm'}`}>
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-theme text-white text-[11px] font-extrabold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white dark:border-[#1A1A1A] shadow-md animate-in zoom-in">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="accueil" className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        {restaurant.coverUrl ? (
          <>
            <img src={restaurant.coverUrl} alt={restaurant.name} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-[#111111] dark:to-[#111111]"></div>
          </>
        ) : restaurant.logoUrl ? (
          <>
            <img src={restaurant.logoUrl} alt={restaurant.name} className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-50" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-[#111111] dark:to-[#111111]"></div>
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black"></div>
        )}
        
        <div className="relative z-10 w-full max-w-[1000px] mx-auto px-5 text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-white dark:bg-black shadow-2xl overflow-hidden border-4 border-white/20 backdrop-blur-md mb-8 flex items-center justify-center">
            {restaurant.logoUrl ? (
              <img src={restaurant.logoUrl} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-6xl font-black text-gray-300">{restaurant.name[0]}</span>
            )}
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight mb-6 drop-shadow-xl">{restaurant.name}</h1>
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6 text-sm md:text-base font-bold text-white/90 mb-8">
            <span className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10"><MapPin className="w-5 h-5 text-theme" /> {restaurant.city}</span>
            <span className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10"><Star className="w-5 h-5 text-yellow-400 fill-current" /> {restaurant.averageRating > 0 ? restaurant.averageRating.toFixed(1) : "Nouveau"}</span>
          </div>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
            {restaurant.description || "Bienvenue dans notre univers culinaire. Découvrez des saveurs authentiques et une expérience inoubliable."}
          </p>
          <button onClick={() => scrollTo('menu')} className="bg-theme text-white px-8 py-4 rounded-full font-black text-lg shadow-2xl transition-all hover:-translate-y-1 hover:brightness-110">
            Voir le Menu & Commander
          </button>
        </div>
        
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <button onClick={() => scrollTo('menu')} className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <ChevronDown className="w-6 h-6" />
          </button>
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-24 bg-gray-50 dark:bg-[#111111]">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">Notre <span className="text-theme">Carte</span></h2>
            <p className="text-gray-500 text-lg">Découvrez nos spécialités préparées avec passion</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-10">
            {/* Categories Sidebar */}
            <div className="lg:w-72 shrink-0">
              <div className="sticky top-28 bg-white dark:bg-[#1A1A1A] rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-[#2D2D2D] p-3 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible hide-scrollbar">
                <button
                  onClick={() => setActiveCategory("all")}
                  className={`px-5 py-4 rounded-2xl font-bold text-left transition-all whitespace-nowrap lg:whitespace-normal ${activeCategory === "all" ? "bg-theme text-white shadow-md shadow-theme/20" : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2D2D2D]"}`}
                >
                  Tous les plats
                </button>
                {restaurant.categories?.map((cat: any) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-5 py-4 rounded-2xl font-bold text-left transition-all flex items-center gap-3 whitespace-nowrap lg:whitespace-normal ${activeCategory === cat.id ? "bg-theme text-white shadow-md shadow-theme/20" : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2D2D2D]"}`}
                  >
                    {cat.icon && <span className="text-2xl">{cat.icon}</span>}
                    {cat.name}
                    <span className={`ml-auto text-xs font-black px-2.5 py-1 rounded-full ${activeCategory === cat.id ? "bg-white/20 text-white" : "bg-gray-100 dark:bg-black text-gray-500"}`}>{cat.products.length}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid */}
            <div className="flex-1">
              {displayedProducts.length === 0 ? (
                <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl p-16 text-center border border-gray-100 dark:border-[#2D2D2D] shadow-sm">
                  <div className="text-7xl mb-6">🍽️</div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Aucun plat disponible</h3>
                  <p className="text-gray-500">Ce restaurant n'a pas encore ajouté de plats dans cette catégorie.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {displayedProducts.map((product: any) => {
                    const cartItem = cartStore.items.find((i) => i.id === product.id);
                    return (
                      <div key={product.id} className="bg-white dark:bg-[#1A1A1A] rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl border border-gray-100 dark:border-[#2D2D2D] transition-all group flex flex-col hover:-translate-y-1" style={{ boxShadow: 'var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), 0 25px 50px -12px rgba(var(--theme-primary-rgb), 0.1)' }}>
                        <div className="h-56 bg-gray-100 dark:bg-black relative overflow-hidden cursor-pointer" onClick={() => setSelectedProduct(product)}>
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-700">Pas d'image</div>
                          )}
                          <div className="absolute top-4 right-4 bg-white/95 dark:bg-black/95 backdrop-blur-md px-4 py-2 rounded-2xl font-black text-lg text-theme shadow-lg">
                            {product.basePrice} FCFA
                          </div>
                        </div>
                        <div className="p-6 flex-1 flex flex-col">
                          <h3 className="font-black text-xl text-gray-900 dark:text-white mb-3 line-clamp-1 cursor-pointer hover-text-theme transition-colors" onClick={() => setSelectedProduct(product)}>{product.name}</h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-6 flex-1 leading-relaxed cursor-pointer" onClick={() => setSelectedProduct(product)}>{product.description}</p>
                          
                          <div className="mt-auto">
                            {!cartItem ? (
                              <button 
                                onClick={() => cartStore.addItem({
                                  id: product.id,
                                  name: product.name,
                                  price: Number(product.basePrice),
                                  image: product.imageUrl,
                                  restaurantId: restaurant.id,
                                  restaurantName: restaurant.name,
                                  qty: 1
                                } as any)}
                                className="w-full py-3.5 bg-gray-50 dark:bg-[#2D2D2D] hover-bg-theme text-gray-900 dark:text-white hover:text-white font-black rounded-2xl transition-all flex items-center justify-center gap-2 group-hover:shadow-md"
                              >
                                <Plus className="w-5 h-5" /> Ajouter au panier
                              </button>
                            ) : (
                              <div className="flex items-center justify-between bg-theme text-white p-1.5 rounded-2xl shadow-md">
                                <button 
                                  onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
                                  className="w-12 h-12 flex items-center justify-center hover:bg-white/20 rounded-xl transition-colors"
                                >
                                  <Minus className="w-6 h-6" />
                                </button>
                                <span className="font-black text-xl">{cartItem.qty}</span>
                                <button 
                                  onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
                                  className="w-12 h-12 flex items-center justify-center hover:bg-white/20 rounded-xl transition-colors"
                                >
                                  <Plus className="w-6 h-6" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      {restaurant.testimonials && restaurant.testimonials.length > 0 && (
        <section className="py-24 bg-white dark:bg-[#1A1A1A]">
          <div className="w-full max-w-[1300px] mx-auto px-5">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">Ce que disent <span className="text-theme">nos clients</span></h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {restaurant.testimonials.map((t: any) => (
                <div key={t.id} className="bg-gray-50 dark:bg-[#111111] p-8 rounded-3xl relative">
                  <div className="text-theme opacity-20 absolute top-6 right-6">
                    <MessageSquare className="w-16 h-16" fill="currentColor" />
                  </div>
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-5 h-5 ${i < t.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 italic mb-6 text-lg relative z-10">"{t.comment}"</p>
                  <div className="font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-[#2D2D2D] flex items-center justify-center text-lg">{t.customerName[0]}</div>
                    {t.customerName}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog / News Section */}
      <section id="blog" className="py-24 bg-gray-50 dark:bg-[#111111]">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">Dernières <span className="text-theme">Actualités</span></h2>
            <p className="text-gray-500 text-lg">Ne manquez rien de nos nouveautés et événements</p>
          </div>
          
          {(!restaurant.posts || restaurant.posts.length === 0) ? (
            <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl p-16 text-center border border-gray-100 dark:border-[#2D2D2D] shadow-sm max-w-2xl mx-auto">
              <div className="text-6xl mb-6">📰</div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Aucun article pour le moment</h3>
              <p className="text-gray-500">Restez à l'écoute ! Nos actualités et annonces apparaîtront ici très bientôt.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {restaurant.posts.slice(0, 3).map((post: any) => (
                <div key={post.id} onClick={() => setSelectedPost(post)} className="bg-white dark:bg-[#1A1A1A] rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-[#2D2D2D] group cursor-pointer hover:-translate-y-2 transition-all">
                  {post.imageUrl && (
                    <div className="h-60 w-full relative overflow-hidden">
                      <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    </div>
                  )}
                  <div className="p-8">
                    <div className="text-xs font-black text-theme mb-3 uppercase tracking-wider">{new Date(post.createdAt).toLocaleDateString()}</div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-4 hover-text-theme transition-colors line-clamp-2">{post.title}</h3>
                    <div className="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-400 line-clamp-3" dangerouslySetInnerHTML={{ __html: post.content }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      {restaurant.faqs && restaurant.faqs.length > 0 && (
        <section className="py-24 bg-white dark:bg-[#1A1A1A]">
          <div className="w-full max-w-3xl mx-auto px-5">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">Questions <span className="text-theme">Fréquentes</span></h2>
            </div>
            <div className="space-y-4">
              {restaurant.faqs.map((faq: any) => (
                <div key={faq.id} className="border border-gray-100 dark:border-[#2D2D2D] rounded-3xl overflow-hidden">
                  <button 
                    onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                    className="w-full p-6 text-left flex justify-between items-center bg-gray-50 hover:bg-gray-100 dark:bg-[#111111] dark:hover:bg-[#2D2D2D] transition-colors"
                  >
                    <span className="font-bold text-lg text-gray-900 dark:text-white">{faq.question}</span>
                    {openFaq === faq.id ? <ChevronUp className="w-5 h-5 text-theme" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </button>
                  {openFaq === faq.id && (
                    <div className="p-6 bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-[#2D2D2D]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-gray-900 dark:bg-black text-white">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-black mb-6">Venez nous <span className="text-theme">rendre visite</span></h2>
              <p className="text-gray-400 text-lg mb-12 max-w-lg">Nous sommes ouverts tous les jours pour vous faire découvrir nos meilleures recettes. N'hésitez pas à nous contacter.</p>
              
              <div className="space-y-8">
                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-theme" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Notre Adresse</h4>
                    <p className="text-gray-300 text-lg">{restaurant.address}</p>
                    <p className="text-gray-400">{restaurant.city}, {restaurant.country}</p>
                  </div>
                </div>

                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6 text-theme" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Horaires d'ouverture</h4>
                    <p className="text-gray-300 text-lg">Lundi - Dimanche</p>
                    <p className="text-gray-400 font-bold text-theme">10:00 - 23:30</p>
                  </div>
                </div>

                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <Phone className="w-6 h-6 text-theme" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Contactez-nous</h4>
                    <p className="text-gray-300 text-lg">+225 00 00 00 00 00</p>
                    <p className="text-gray-400">contact@{restaurant.slug}.com</p>
                  </div>
                </div>
              </div>

              <div className="mt-12 flex gap-4">
                {socialLinks.facebook && (
                  <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/10 hover-bg-theme flex items-center justify-center transition-colors">
                    <span className="font-bold text-lg">f</span>
                  </a>
                )}
                {socialLinks.instagram && (
                  <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/10 hover-bg-theme flex items-center justify-center transition-colors">
                    <Camera className="w-5 h-5" />
                  </a>
                )}
                {socialLinks.twitter && (
                  <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/10 hover-bg-theme flex items-center justify-center transition-colors">
                    <span className="font-bold text-lg">X</span>
                  </a>
                )}
                {socialLinks.tiktok && (
                  <a href={socialLinks.tiktok} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/10 hover-bg-theme flex items-center justify-center transition-colors">
                    <span className="font-black italic">t</span>
                  </a>
                )}
                {!socialLinks.facebook && !socialLinks.instagram && !socialLinks.twitter && !socialLinks.tiktok && (
                   <a href="#" className="w-12 h-12 rounded-full bg-white/10 hover-bg-theme flex items-center justify-center transition-colors">
                     <Globe className="w-5 h-5" />
                   </a>
                )}
              </div>
            </div>

            <div className="h-[500px] rounded-3xl overflow-hidden shadow-2xl relative bg-gray-800 border-4 border-white/5">
              {/* Replace with actual iframe map if longitude/latitude exists */}
              <iframe 
                width="100%" 
                height="100%" 
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                src={`https://www.google.com/maps?q=${encodeURIComponent(restaurant.address + ' ' + restaurant.city)}&output=embed`}
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-black text-center border-t border-white/10">
        <p className="text-gray-500 text-sm mb-6">
          &copy; {new Date().getFullYear()} {restaurant.name}. Propulsé par <Link href="/" className="text-white hover-text-theme font-bold transition-colors">ChopChop</Link>
        </p>
        
        <div className="max-w-4xl mx-auto px-5 mt-8 pt-8 border-t border-white/5 flex flex-wrap justify-center gap-6">
          {restaurant.settings?.legalMentions && (
            <button onClick={() => setLegalModal('mentions')} className="text-gray-500 hover-text-theme transition-colors text-sm font-medium">
              Mentions Légales
            </button>
          )}
          {restaurant.settings?.privacyPolicy && (
            <button onClick={() => setLegalModal('privacy')} className="text-gray-500 hover-text-theme transition-colors text-sm font-medium">
              Politique de Confidentialité
            </button>
          )}
        </div>
      </footer>

      {/* Modals */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)}>
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl overflow-hidden shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="relative h-64 md:h-80 bg-gray-100 dark:bg-black shrink-0">
              {selectedProduct.imageUrl ? (
                <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">Pas d'image</div>
              )}
              <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-colors">
                <ArrowLeft className="w-5 h-5 rotate-180" />
              </button>
            </div>
            <div className="p-8 overflow-y-auto">
              <div className="flex justify-between items-start gap-4 mb-4">
                <h3 className="text-3xl font-black text-gray-900 dark:text-white">{selectedProduct.name}</h3>
                <span className="font-black text-2xl text-theme whitespace-nowrap">{selectedProduct.basePrice} FCFA</span>
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-8">{selectedProduct.description}</p>
              
              <button 
                onClick={() => {
                  cartStore.addItem({
                    id: selectedProduct.id,
                    name: selectedProduct.name,
                    price: Number(selectedProduct.basePrice),
                    image: selectedProduct.imageUrl,
                    restaurantId: restaurant.id,
                    restaurantName: restaurant.name,
                    qty: 1
                  } as any);
                  setSelectedProduct(null);
                }}
                className="w-full py-4 bg-theme text-white font-black rounded-2xl hover:brightness-110 transition-all flex items-center justify-center gap-2 text-lg shadow-lg shadow-theme/30"
              >
                <Plus className="w-6 h-6" /> Ajouter au panier
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedPost && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedPost(null)}>
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl overflow-hidden shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center shrink-0">
              <div className="text-sm font-black text-theme uppercase tracking-wider">{new Date(selectedPost.createdAt).toLocaleDateString()}</div>
              <button onClick={() => setSelectedPost(null)} className="w-10 h-10 bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 dark:hover:bg-[#3D3D3D] text-gray-600 dark:text-gray-300 rounded-full flex items-center justify-center transition-colors">
                <ArrowLeft className="w-5 h-5 rotate-180" />
              </button>
            </div>
            <div className="overflow-y-auto">
              {selectedPost.imageUrl && (
                <div className="h-64 md:h-96 w-full relative">
                  <img src={selectedPost.imageUrl} alt={selectedPost.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-8">
                <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-8">{selectedPost.title}</h3>
                <div className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300" dangerouslySetInnerHTML={{ __html: selectedPost.content }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {legalModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setLegalModal(null)}>
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl overflow-hidden shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center shrink-0">
              <h3 className="text-2xl font-black text-gray-900 dark:text-white">{legalModal === 'mentions' ? 'Mentions Légales' : 'Politique de Confidentialité'}</h3>
              <button onClick={() => setLegalModal(null)} className="w-10 h-10 bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 dark:hover:bg-[#3D3D3D] text-gray-600 dark:text-gray-300 rounded-full flex items-center justify-center transition-colors">
                <ArrowLeft className="w-5 h-5 rotate-180" />
              </button>
            </div>
            <div className="p-8 overflow-y-auto">
              <div className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300" dangerouslySetInnerHTML={{ __html: legalModal === 'mentions' ? restaurant.settings?.legalMentions : restaurant.settings?.privacyPolicy }} />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
