import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Download, TrendingUp, DollarSign, ShoppingCart, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { type SalesStats, type TrendingProduct, type Transaction, type Product } from "@shared/schema";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function Reports() {
  const [dateRange, setDateRange] = useState("7");
  const [currencySymbol, setCurrencySymbol] = useState("$");
  const [currencyCode, setCurrencyCode] = useState("USD");

  useEffect(() => {
    const savedSettings = localStorage.getItem('posSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        if (parsed.currencySymbol) setCurrencySymbol(parsed.currencySymbol);
        if (parsed.currency) setCurrencyCode(parsed.currency);
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
  }, []);

  const formatCurrency = (amount: number) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
      }).format(amount).replace(/^[A-Z]{3}/, currencySymbol);
    } catch (e) {
      return `${currencySymbol}${amount.toFixed(2)}`;
    }
  };

  const { data: stats, isLoading: statsLoading } = useQuery<SalesStats>({ 
    queryKey: ["/api/analytics/stats"],
    refetchOnWindowFocus: true,
  });

  const { data: dailySales, isLoading: salesLoading } = useQuery<Array<{ date: string; sales: number }>>({
    queryKey: ["/api/analytics/daily-sales", { days: dateRange }],
    refetchOnWindowFocus: true,
  });

  const { data: trendingProducts, isLoading: trendingLoading } = useQuery<TrendingProduct[]>({
    queryKey: ["/api/analytics/trending", { limit: "10" }],
    refetchOnWindowFocus: true,
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    refetchOnWindowFocus: true,
  });

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    refetchOnWindowFocus: true,
  });

  // Sales trend chart data
  const salesChartData = {
    labels: dailySales?.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }) || [],
    datasets: [{
      label: 'Daily Sales',
      data: dailySales?.map(d => d.sales) || [],
      borderColor: '#1976D2',
      backgroundColor: 'rgba(25, 118, 210, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  // Category sales chart data
  const categoryData = products?.reduce((acc, product) => {
    acc[product.category] = (acc[product.category] || 0) + parseFloat(product.price) * (100 - product.stock);
    return acc;
  }, {} as Record<string, number>) || {};

  const categoryChartData = {
    labels: Object.keys(categoryData),
    datasets: [{
      data: Object.values(categoryData),
      backgroundColor: [
        '#1976D2',
        '#388E3C',
        '#F57C00',
        '#7B1FA2',
        '#C2185B',
        '#00796B'
      ],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  };

  // Top products bar chart
  const topProductsData = {
    labels: trendingProducts?.slice(0, 5).map(p => p.name) || [],
    datasets: [{
      label: 'Revenue',
      data: trendingProducts?.slice(0, 5).map(p => p.revenue) || [],
      backgroundColor: '#388E3C',
      borderColor: '#2E7D32',
      borderWidth: 1
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20
        }
      }
    }
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <>
      <header className="bg-surface shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800" data-testid="page-title">Reports & Analytics</h2>
            <p className="text-sm text-gray-500" data-testid="current-date">{currentDate}</p>
          </div>
          <div className="flex items-center space-x-4">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40" data-testid="select-date-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 Days</SelectItem>
                <SelectItem value="30">Last 30 Days</SelectItem>
                <SelectItem value="90">Last 3 Months</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" data-testid="button-export">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6 overflow-y-auto h-full">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="total-revenue-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-24 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-800" data-testid="total-revenue">
                      {formatCurrency(stats?.weeklySales || 0)}
                    </p>
                  )}
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-secondary mr-1" />
                    <span className="text-sm text-secondary font-medium">+15.3%</span>
                  </div>
                </div>
                <div className="p-3 bg-secondary/10 rounded-full">
                  <DollarSign className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="total-transactions-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Transactions</p>
                  {transactionsLoading ? (
                    <Skeleton className="h-8 w-16 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-800" data-testid="total-transactions">
                      {transactions?.length || 0}
                    </p>
                  )}
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-primary mr-1" />
                    <span className="text-sm text-primary font-medium">+8.7%</span>
                  </div>
                </div>
                <div className="p-3 bg-primary/10 rounded-full">
                  <ShoppingCart className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="avg-order-value-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Avg. Order Value</p>
                  <p className="text-2xl font-bold text-gray-800" data-testid="avg-order-value">
                    {transactions?.length ? 
                      formatCurrency((stats?.weeklySales || 0) / transactions.length) : 
                      formatCurrency(0)
                    }
                  </p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-accent mr-1" />
                    <span className="text-sm text-accent font-medium">+5.2%</span>
                  </div>
                </div>
                <div className="p-3 bg-accent/10 rounded-full">
                  <Calendar className="w-6 h-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="total-products-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Products</p>
                  {productsLoading ? (
                    <Skeleton className="h-8 w-16 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-800" data-testid="total-products">
                      {products?.length || 0}
                    </p>
                  )}
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-purple-600 mr-1" />
                    <span className="text-sm text-purple-600 font-medium">+2.1%</span>
                  </div>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Package className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Sales Trend Chart */}
          <Card className="lg:col-span-2" data-testid="sales-trend-card">
            <CardHeader>
              <CardTitle>Sales Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64" data-testid="sales-trend-chart">
                {salesLoading ? (
                  <Skeleton className="w-full h-full" />
                ) : (
                  <Line data={salesChartData} options={chartOptions} />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Category Sales */}
          <Card data-testid="category-sales-card">
            <CardHeader>
              <CardTitle>Sales by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64" data-testid="category-sales-chart">
                {productsLoading ? (
                  <Skeleton className="w-full h-full" />
                ) : (
                  <Doughnut data={categoryChartData} options={doughnutOptions} />
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Products */}
          <Card data-testid="top-products-card">
            <CardHeader>
              <CardTitle>Top Performing Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64" data-testid="top-products-chart">
                {trendingLoading ? (
                  <Skeleton className="w-full h-full" />
                ) : (
                  <Bar data={topProductsData} options={chartOptions} />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Product Performance Table */}
          <Card data-testid="product-performance-card">
            <CardHeader>
              <CardTitle>Product Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-64 overflow-y-auto">
                {trendingLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Skeleton className="w-10 h-10 rounded" />
                        <div>
                          <Skeleton className="h-4 w-20 mb-1" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </div>
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))
                ) : (
                  trendingProducts?.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`performance-product-${product.id}`}>
                      <div className="flex items-center space-x-3">
                        <img 
                          src={product.imageUrl || ''} 
                          alt={product.name}
                          className="w-10 h-10 rounded object-cover"
                        />
                        <div>
                          <p className="font-medium text-sm">{product.name}</p>
                          <p className="text-xs text-gray-500">{product.soldQuantity} sold</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm">{formatCurrency(product.revenue)}</p>
                        <div className="flex items-center text-secondary">
                          <TrendingUp className="w-3 h-3 mr-1" />
                          <span className="text-xs">+{product.growthPercentage}%</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}