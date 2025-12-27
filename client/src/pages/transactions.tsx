import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { type Transaction, type TransactionItem, type Product } from "@shared/schema";
import { Search, Calendar as CalendarIcon, Receipt } from "lucide-react";

export default function Transactions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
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

  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    refetchOnWindowFocus: true,
  });

  const { data: transactionItems, isLoading: itemsLoading } = useQuery<TransactionItem[]>({
    queryKey: ["/api/transactions", selectedTransaction?.id, "items"],
    enabled: !!selectedTransaction,
    refetchOnWindowFocus: true,
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    refetchOnWindowFocus: true,
  });

  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
      }).format(numAmount).replace(/^[A-Z]{3}/, currencySymbol);
    } catch (e) {
      return `${currencySymbol}${numAmount.toFixed(2)}`;
    }
  };

  const filteredTransactions = transactions?.filter(tx => {
    const txDate = new Date(tx.createdAt).toISOString().split('T')[0];
    const matchesDate = !selectedDate || txDate === selectedDate;
    const matchesSearch = !searchQuery || tx.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDate && matchesSearch;
  });

  return (
    <>
      <header className="bg-surface shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800" data-testid="page-title">Transactions</h2>
            <p className="text-sm text-gray-500">View and manage sales history</p>
          </div>
        </div>
      </header>

      <div className="p-6 overflow-y-auto h-full">
        <Card data-testid="transactions-filter-card">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search by Transaction ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-transactions"
                />
              </div>
              <div className="flex items-center space-x-2">
                <CalendarIcon className="text-gray-400 h-4 w-4" />
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-48"
                  data-testid="input-date-filter"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-12" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-6 w-16 rounded-full" /></td>
                      </tr>
                    ))
                  ) : filteredTransactions?.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No transactions found for the selected criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions?.map((tx) => (
                      <tr 
                        key={tx.id} 
                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => setSelectedTransaction(tx)}
                        data-testid={`transaction-row-${tx.id}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary">
                          #{tx.id.slice(0, 8)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {tx.itemCount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          {formatCurrency(tx.total)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-secondary/10 text-secondary capitalize">
                            {tx.status}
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

      <Dialog open={!!selectedTransaction} onOpenChange={(open) => !open && setSelectedTransaction(null)}>
        <DialogContent className="sm:max-w-[500px]">
          {selectedTransaction && (
            <>
              <div className="flex items-center space-x-2 border-b pb-4 mb-4">
                <Receipt className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-bold">Transaction Details</h3>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Transaction ID:</span>
                  <span className="font-mono">#{selectedTransaction.id}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Date & Time:</span>
                  <span>{new Date(selectedTransaction.createdAt).toLocaleString()}</span>
                </div>
                
                <div className="border-t pt-4">
                  <h4 className="text-sm font-semibold mb-3">Items Sold</h4>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {itemsLoading ? (
                      <Skeleton className="h-20 w-full" />
                    ) : (
                      transactionItems?.map((item) => {
                        const product = products?.find(p => p.id === item.productId);
                        return (
                          <div key={item.id} className="flex justify-between text-sm items-center py-1">
                            <div className="flex-1 min-w-0 pr-4">
                              <p className="font-medium truncate">{product?.name || "Unknown Product"}</p>
                              <p className="text-xs text-gray-500">{item.quantity} x {formatCurrency(item.price)}</p>
                            </div>
                            <span className="font-semibold">{formatCurrency(item.total)}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Subtotal:</span>
                    <span>{formatCurrency(selectedTransaction.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tax:</span>
                    <span>{formatCurrency(selectedTransaction.tax)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total:</span>
                    <span className="text-primary">{formatCurrency(selectedTransaction.total)}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}