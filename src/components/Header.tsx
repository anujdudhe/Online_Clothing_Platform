import { ShoppingCart, Search, Heart, User, Menu, LogOut, Settings, Package, Home, ShoppingBag, Users, LayoutDashboard, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NavLink } from "@/components/NavLink";

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { totalItems } = useCart();
  const { items: wishlistItems } = useWishlist();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary to-terracotta bg-clip-text text-transparent hover:opacity-80 transition-opacity">
            VastraVerse
          </Link>
          <nav className="hidden md:flex gap-6">
            <NavLink 
              to="/category/Sarees" 
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Sarees
            </NavLink>
            <NavLink 
              to="/category/Kurtas" 
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Kurtas
            </NavLink>
            <NavLink 
              to="/category/Lehengas" 
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Lehengas
            </NavLink>
            <NavLink 
              to="/category/Accessories" 
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Accessories
            </NavLink>
          </nav>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center relative w-64">
            <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search products..." 
              className="pl-9 bg-muted/50"
            />
          </div>
          <Button variant="ghost" size="icon">
            <Search className="h-5 w-5 md:hidden" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate(isAuthenticated ? "/account/wishlist" : "/login")}
            className="relative"
          >
            <Heart className="h-5 w-5" />
            {isAuthenticated && wishlistItems.length > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                {wishlistItems.length}
              </span>
            )}
          </Button>
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/account")}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>My Account</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/account/orders")}>
                  <Package className="mr-2 h-4 w-4" />
                  <span>My Orders</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/account/addresses")}>
                  <MapPin className="mr-2 h-4 w-4" />
                  <span>Addresses</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/account/wishlist")}>
                  <Heart className="mr-2 h-4 w-4" />
                  <span>Wishlist</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {user?.role === 'admin' && (
                  <>
                    <DropdownMenuLabel>Admin</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => navigate("/admin/dashboard")}>
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/admin/products")}>
                      <Package className="mr-2 h-4 w-4" />
                      <span>Products</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/admin/orders")}>
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      <span>Orders</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/admin/users")}>
                      <Users className="mr-2 h-4 w-4" />
                      <span>Users</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          ) : (
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate("/login")}
            >
              <User className="h-5 w-5" />
            </Button>
          )}
          <div className="relative">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate(isAuthenticated ? "/checkout" : "/login")}
              title="View Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
