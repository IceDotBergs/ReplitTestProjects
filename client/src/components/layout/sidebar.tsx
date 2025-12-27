import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  ReceiptText,
  Package, 
  BarChart3,
  Settings
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Sales", href: "/sales", icon: ShoppingCart },
  { name: "Transactions", href: "/transactions", icon: ReceiptText },
  { name: "Products", href: "/products", icon: Package },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-surface shadow-lg border-r border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800" data-testid="app-title">RetailPro</h1>
        <p className="text-sm text-gray-500">Point of Sales</p>
      </div>
      
      <nav className="mt-6">
        <div className="px-4 space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href || (location === "/" && item.href === "/dashboard");
            const Icon = item.icon;
            
            return (
              <Link key={item.name} href={item.href}>
                <button
                  data-testid={`nav-${item.name.toLowerCase()}`}
                  className={cn(
                    "flex items-center w-full px-4 py-3 text-left rounded-lg hover:bg-blue-100 transition-colors",
                    isActive 
                      ? "text-primary bg-blue-50" 
                      : "text-gray-700 hover:text-primary"
                  )}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </button>
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
