import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";

interface Category {
  name: string;
  image: string;
  count: string;
}

const categories: Category[] = [
  { name: "Sarees", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400", count: "150+ Styles" },
  { name: "Kurtas", image: "https://images.unsplash.com/photo-1583391733956-6c78276477e3?w=400", count: "200+ Styles" },
  { name: "Lehengas", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400", count: "100+ Styles" },
  { name: "Accessories", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400", count: "300+ Items" },
];

const CategorySection = () => {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">Shop by Category</h2>
          <p className="text-muted-foreground">Explore our curated collections</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {categories.map((category) => (
            <Link key={category.name} to={`/category/${category.name}`}>
            <Card 
              className="group cursor-pointer overflow-hidden border-border hover:shadow-[0_8px_30px_-4px_hsl(var(--primary)/0.15)] transition-all duration-300"
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <img 
                  src={category.image} 
                  alt={category.name}
                  className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-90" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
                  <h3 className="text-xl font-bold mb-1">{category.name}</h3>
                  <p className="text-sm text-muted-foreground">{category.count}</p>
                </div>
              </div>
            </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
