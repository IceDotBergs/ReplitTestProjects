import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, DollarSign, ShoppingCart, Package, Activity } from "lucide-react";
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { type SalesStats, type TrendingProduct, type Transaction } from "@shared/schema";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard() {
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

  const { data: stats, isLoading: statsLoading } = useQuery<SalesStats>({
    queryKey: ["/api/analytics/stats"],
    refetchOnWindowFocus: true,
  });

  const { data: trendingProducts, isLoading: trendingLoading } = useQuery<TrendingProduct[]>({
    queryKey: ["/api/analytics/trending"],
    refetchOnWindowFocus: true,
  });

  const { data: dailySales, isLoading: salesLoading } = useQuery<Array<{ date: string; sales: number }>>({
    queryKey: ["/api/analytics/daily-sales"],
    refetchOnWindowFocus: true,
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    refetchOnWindowFocus: true,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
    }).format(amount).replace(/^[A-Z]{3}/, currencySymbol);
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(date));
  };

  const chartData = {
    labels: dailySales?.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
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

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `Sales: ${formatCurrency(context.parsed.y)}`;
          }
        }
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
            <h2 className="text-2xl font-semibold text-gray-800" data-testid="page-title">Dashboard</h2>
            <p className="text-sm text-gray-500" data-testid="current-date">{currentDate}</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-secondary/10 px-3 py-2 rounded-lg">
              <div className="w-2 h-2 bg-secondary rounded-full animate-pulse"></div>
              <span className="text-sm text-secondary font-medium">System Online</span>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6 overflow-y-auto h-full">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="today-sales-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Today's Sales</p>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-24 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-800" data-testid="today-sales">
                      {formatCurrency(stats?.todaySales || 0)}
                    </p>
                  )}
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-secondary mr-1" />
                    <span className="text-sm text-secondary font-medium">+12.5%</span>
                  </div>
                </div>
                <div className="p-3 bg-secondary/10 rounded-full">
                  <DollarSign className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="weekly-sales-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Weekly Sales</p>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-24 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-800" data-testid="weekly-sales">
                      {formatCurrency(stats?.weeklySales || 0)}
                    </p>
                  )}
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-secondary mr-1" />
                    <span className="text-sm text-secondary font-medium">+8.3%</span>
                  </div>
                </div>
                <div className="p-3 bg-primary/10 rounded-full">
                  <Activity className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="transactions-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Transactions</p>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-16 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-800" data-testid="transaction-count">
                      {stats?.transactionCount || 0}
                    </p>
                  )}
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-secondary mr-1" />
                    <span className="text-sm text-secondary font-medium">+15.2%</span>
                  </div>
                </div>
                <div className="p-3 bg-accent/10 rounded-full">
                  <ShoppingCart className="w-6 h-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="products-sold-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Products Sold</p>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-16 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-800" data-testid="products-sold">
                      {stats?.productsSold || 0}
                    </p>
                  )}
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-secondary mr-1" />
                    <span className="text-sm text-secondary font-medium">+6.7%</span>
                  </div>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Package className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sales Chart */}
          <Card className="lg:col-span-2" data-testid="sales-chart-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Sales Overview</CardTitle>
                <div className="flex space-x-2">
                  <button className="px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-md">7 Days</button>
                  <button className="px-3 py-1 text-sm font-medium text-gray-500 hover:bg-gray-100 rounded-md">30 Days</button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64" data-testid="sales-chart">
                {salesLoading ? (
                  <Skeleton className="w-full h-full" />
                ) : (
                  <Line data={chartData} options={chartOptions} />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Trending Products */}
          <Card data-testid="trending-products-card">
            <CardHeader>
              <CardTitle>Trending Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {trendingLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <Skeleton className="w-12 h-12 rounded-lg" />
                      <div className="flex-1">
                        <Skeleton className="h-4 w-24 mb-1" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                      <div className="text-right">
                        <Skeleton className="h-4 w-12 mb-1" />
                        <Skeleton className="h-3 w-8" />
                      </div>
                    </div>
                  ))
                ) : (
                  trendingProducts?.map((product) => (
                    <div key={product.id} className="flex items-center space-x-3" data-testid={`trending-product-${product.id}`}>
                      <img 
                        src={product.imageUrl || ''} 
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{product.name}</p>
                        <p className="text-sm text-gray-500">{product.soldQuantity} sold</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-800">{formatCurrency(product.revenue)}</p>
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

        {/* Recent Transactions */}
        <Card className="mt-6" data-testid="recent-transactions-card">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {transactionsLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-12" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                      </tr>
                    ))
                  ) : (
                    transactions?.slice(0, 10).map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-gray-50" data-testid={`transaction-row-${transaction.id}`}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          #{transaction.id.slice(0, 8)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatTime(transaction.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {transaction.itemCount} items
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(parseFloat(transaction.total))}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-secondary/10 text-secondary">
                            {transaction.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
