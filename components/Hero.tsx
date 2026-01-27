
import React, { useState, useEffect } from 'react';

const SLIDES = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=1920&auto=format&fit=crop',
    category: 'Pasteles de Autor',
    title: 'Celebra Dulces Momentos',
    description: 'Tortas personalizadas con diseños exclusivos y sabores que enamoran.',
    buttonText: 'Ver Tortas'
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1499636138143-bd630f5cf386?q=80&w=1920&auto=format&fit=crop', 
    category: 'Galletas Artesanales',
    title: 'Crujientes y Caseras',
    description: 'Nuestra selección de galletas horneadas diariamente con ingredientes premium.',
    buttonText: 'Ver Galletas'
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=1920&auto=format&fit=crop', 
    category: 'Repostería Gourmet',
    title: 'El Arte del Detalle',
    description: 'Desde cupcakes delicados hasta postres finos para tus eventos más exigentes.',
    buttonText: 'Ver Todo'
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?q=80&w=1920&auto=format&fit=crop', 
    category: 'Postres Fríos',
    title: 'Frescura Irresistible',
    description: 'Pies, marquesas y cheesecakes ideales para refrescar tu tarde.',
    buttonText: 'Ver Postres'
  }
];

const Hero: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-advance slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5000); // 5 seconds per slide
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  };

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    // Height set to 800px on large screens, 600px on mobile for better usability
    <section className="relative w-full h-[600px] lg:h-[800px] overflow-hidden bg-background-dark group">
      
      {/* Slides */}
      {SLIDES.map((slide, index) => (
        <div 
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Background Image with Zoom Effect */}
          <div 
            className={`absolute inset-0 bg-cover bg-center transition-transform duration-[5000ms] ease-out ${
                index === currentSlide ? 'scale-110' : 'scale-100'
            }`}
            style={{ backgroundImage: `url('${slide.image}')` }}
          ></div>
          
          {/* Dark Overlay Gradient - Stronger for better text readability on large images */}
          <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/40 to-black/30 opacity-90"></div>

          {/* Text Content */}
          <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
             <div className={`transition-all duration-1000 delay-300 transform ${index === currentSlide ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
                <span className="inline-block py-2 px-4 rounded-full bg-accent-gold/20 text-accent-gold border border-accent-gold/50 text-sm font-bold uppercase tracking-widest mb-6 backdrop-blur-sm shadow-lg">
                    {slide.category}
                </span>
                <h2 className="text-5xl md:text-7xl font-bold text-white mb-8 drop-shadow-2xl leading-tight">
                    {slide.title}
                </h2>
                <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto leading-relaxed drop-shadow-md">
                    {slide.description}
                </p>
                <button 
                    onClick={scrollToCatalog}
                    className="bg-primary hover:bg-primary/90 text-white px-10 py-4 rounded-full font-bold uppercase tracking-wide transition-all shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 text-sm md:text-base"
                >
                    {slide.buttonText}
                </button>
             </div>
          </div>
        </div>
      ))}

      {/* Controls (Arrows) */}
      <button 
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-black/20 hover:bg-black/50 backdrop-blur-md p-4 rounded-full text-white transition-all opacity-0 group-hover:opacity-100 hidden md:block border border-white/10"
      >
        <span className="material-symbols-outlined text-3xl">chevron_left</span>
      </button>
      
      <button 
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-black/20 hover:bg-black/50 backdrop-blur-md p-4 rounded-full text-white transition-all opacity-0 group-hover:opacity-100 hidden md:block border border-white/10"
      >
        <span className="material-symbols-outlined text-3xl">chevron_right</span>
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex gap-4">
        {SLIDES.map((_, index) => (
            <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`h-2 rounded-full transition-all duration-500 shadow-sm ${
                    index === currentSlide 
                    ? 'bg-primary w-12' 
                    : 'bg-white/40 hover:bg-white w-2'
                }`}
                aria-label={`Go to slide ${index + 1}`}
            />
        ))}
      </div>

    </section>
  );
};

export default Hero;
