import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import heroBanner from "@/assets/hero-banner.jpg";

const Hero = () => {
  return (
    <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBanner})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-transparent" />
      </div>
      
      <div className="container relative z-10 px-4">
        <div className="max-w-2xl space-y-6">
          <div className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20">
            <span className="text-sm font-medium text-primary">New Collection 2024</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
            Timeless
            <span className="block bg-gradient-to-r from-primary via-terracotta to-gold bg-clip-text text-transparent">
              Elegance
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-xl">
            Discover exquisite traditional Indian wear that celebrates heritage while embracing contemporary style.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <Button variant="hero" size="lg" className="group">
              Shop Collection
              <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button variant="outline" size="lg">
              Explore Categories
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
