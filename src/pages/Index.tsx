import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CategorySection from "@/components/CategorySection";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import productSaree from "@/assets/product-saree.jpg";
import productKurta from "@/assets/product-kurta.jpg";
import productLehenga from "@/assets/product-lehenga.jpg";
import productAccessories from "@/assets/product-accessories.jpg";

const featuredProducts = [
  {
    id: 1,
    name: "Royal Silk Saree with Gold Zari Work",
    category: "Sarees",
    price: 12999,
    originalPrice: 18999,
    image: productSaree,
  },
  {
    id: 2,
    name: "Emerald Green Embroidered Kurta Set",
    category: "Kurtas",
    price: 4999,
    originalPrice: 7999,
    image: productKurta,
  },
  {
    id: 3,
    name: "Bridal Red Lehenga with Intricate Embellishments",
    category: "Lehengas",
    price: 45999,
    originalPrice: 65999,
    image: productLehenga,
  },
  {
    id: 4,
    name: "Traditional Jewelry & Accessories Collection",
    category: "Accessories",
    price: 2999,
    originalPrice: 4999,
    image: productAccessories,
  },
];

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <CategorySection />
      
      {/* Featured Products */}
      <section className="py-16">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Featured Collection</h2>
              <p className="text-muted-foreground">Handpicked pieces for you</p>
            </div>
            <Button variant="outline">View All</Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} id={product.id} {...product} />
            ))}
          </div>
        </div>
      </section>
      
      {/* Newsletter */}
      <section className="py-16 bg-gradient-to-r from-primary via-terracotta to-primary">
        <div className="container px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Join Our Fashion Family
          </h2>
          <p className="text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Subscribe to get special offers, style updates, and exclusive access to new collections
          </p>
          <div className="flex max-w-md mx-auto gap-2">
            <input 
              type="email" 
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-md bg-background text-foreground"
            />
            <Button size="lg" variant="secondary">Subscribe</Button>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t border-border py-12 bg-muted/30">
        <div className="container px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-xl mb-4 bg-gradient-to-r from-primary to-terracotta bg-clip-text text-transparent">
                VastraVerse
              </h3>
              <p className="text-sm text-muted-foreground">
                Celebrating India's rich textile heritage with contemporary elegance.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Shop</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/category/Sarees" className="hover:text-primary transition-colors">Sarees</Link></li>
                <li><Link to="/category/Kurtas" className="hover:text-primary transition-colors">Kurtas</Link></li>
                <li><Link to="/category/Lehengas" className="hover:text-primary transition-colors">Lehengas</Link></li>
                <li><Link to="/category/Accessories" className="hover:text-primary transition-colors">Accessories</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Help</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Shipping Info</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Returns</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Size Guide</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Follow Us</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Facebook</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Pinterest</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Twitter</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
            <p>© 2024 VastraVerse. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
