import { type User, type InsertUser, type Product, type InsertProduct, type Transaction, type InsertTransaction, type TransactionItem, type InsertTransactionItem, type SalesStats, type TrendingProduct } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Product methods
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  searchProducts(query: string, category?: string): Promise<Product[]>;

  // Transaction methods
  getTransactions(): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionItems(transactionId: string): Promise<TransactionItem[]>;
  createTransactionItem(item: InsertTransactionItem): Promise<TransactionItem>;

  // Analytics methods
  getSalesStats(): Promise<SalesStats>;
  getTrendingProducts(limit?: number): Promise<TrendingProduct[]>;
  getDailySales(days: number): Promise<Array<{ date: string; sales: number }>>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Map<string, Product>;
  private transactions: Map<string, Transaction>;
  private transactionItems: Map<string, TransactionItem>;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.transactions = new Map();
    this.transactionItems = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed some initial products
    const sampleProducts: InsertProduct[] = [
      {
        name: "Premium Coffee",
        category: "Beverages",
        price: "8.00",
        stock: 47,
        sku: "PCF-001",
        imageUrl: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e",
        isActive: true,
      },
      {
        name: "Fresh Croissant",
        category: "Pastries",
        price: "4.00",
        stock: 23,
        sku: "FCR-002",
        imageUrl: "https://images.unsplash.com/photo-1555507036-ab794f27c6eb",
        isActive: true,
      },
      {
        name: "Artisan Sandwich",
        category: "Food",
        price: "9.00",
        stock: 15,
        sku: "ARS-003",
        imageUrl: "https://images.unsplash.com/photo-1553909489-cd47e0ef937f",
        isActive: true,
      },
      {
        name: "Blueberry Muffin",
        category: "Pastries",
        price: "4.50",
        stock: 31,
        sku: "BMF-004",
        imageUrl: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35",
        isActive: true,
      },
      {
        name: "Green Smoothie",
        category: "Beverages",
        price: "6.50",
        stock: 18,
        sku: "GSM-005",
        imageUrl: "https://images.unsplash.com/photo-1610970881699-44a5587cabec",
        isActive: true,
      },
      {
        name: "Caesar Salad",
        category: "Salads",
        price: "7.50",
        stock: 12,
        sku: "CSL-006",
        imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
        isActive: true,
      },
    ];

    sampleProducts.forEach(product => {
      const id = randomUUID();
      this.products.set(id, { 
        ...product, 
        id, 
        createdAt: new Date(),
        stock: product.stock ?? 0,
        imageUrl: product.imageUrl ?? null,
        isActive: product.isActive ?? true
      });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(p => p.isActive);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const newProduct: Product = { 
      ...product, 
      id, 
      createdAt: new Date(),
      stock: product.stock ?? 0,
      imageUrl: product.imageUrl ?? null,
      isActive: product.isActive ?? true 
    };
    this.products.set(id, newProduct);
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;

    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const product = this.products.get(id);
    if (!product) return false;
    
    // Soft delete by setting isActive to false
    product.isActive = false;
    this.products.set(id, product);
    return true;
  }

  async searchProducts(query: string, category?: string): Promise<Product[]> {
    const products = Array.from(this.products.values()).filter(p => p.isActive);
    return products.filter(product => {
      const matchesQuery = !query || 
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.sku.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = !category || category === "All Categories" || product.category === category;
      return matchesQuery && matchesCategory;
    });
  }

  async getTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).sort((a, b) => 
      b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const newTransaction: Transaction = { 
      ...transaction, 
      id, 
      status: transaction.status ?? "completed",
      createdAt: new Date() 
    };
    this.transactions.set(id, newTransaction);
    return newTransaction;
  }

  async getTransactionItems(transactionId: string): Promise<TransactionItem[]> {
    return Array.from(this.transactionItems.values()).filter(
      item => item.transactionId === transactionId
    );
  }

  async createTransactionItem(item: InsertTransactionItem): Promise<TransactionItem> {
    const id = randomUUID();
    const newItem: TransactionItem = { ...item, id };
    this.transactionItems.set(id, newItem);
    return newItem;
  }

  async getSalesStats(): Promise<SalesStats> {
    const transactions = Array.from(this.transactions.values());
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - 7);

    const todayTransactions = transactions.filter(t => t.createdAt >= startOfToday);
    const weekTransactions = transactions.filter(t => t.createdAt >= startOfWeek);

    const todaySales = todayTransactions.reduce((sum, t) => sum + parseFloat(t.total), 0);
    const weeklySales = weekTransactions.reduce((sum, t) => sum + parseFloat(t.total), 0);
    const transactionCount = todayTransactions.length;
    const productsSold = todayTransactions.reduce((sum, t) => sum + t.itemCount, 0);

    return {
      todaySales,
      weeklySales,
      transactionCount,
      productsSold,
    };
  }

  async getTrendingProducts(limit = 4): Promise<TrendingProduct[]> {
    const transactionItems = Array.from(this.transactionItems.values());
    const productSales = new Map<string, { quantity: number; revenue: number }>();

    transactionItems.forEach(item => {
      const existing = productSales.get(item.productId) || { quantity: 0, revenue: 0 };
      productSales.set(item.productId, {
        quantity: existing.quantity + item.quantity,
        revenue: existing.revenue + parseFloat(item.total),
      });
    });

    const trendingProducts: TrendingProduct[] = [];
    for (const [productId, sales] of Array.from(productSales.entries())) {
      const product = this.products.get(productId);
      if (product && product.isActive) {
        trendingProducts.push({
          ...product,
          soldQuantity: sales.quantity,
          revenue: sales.revenue,
          growthPercentage: Math.floor(Math.random() * 25) + 5, // Mock growth percentage
        });
      }
    }

    return trendingProducts
      .sort((a, b) => b.soldQuantity - a.soldQuantity)
      .slice(0, limit);
  }

  async getDailySales(days: number): Promise<Array<{ date: string; sales: number }>> {
    const transactions = Array.from(this.transactions.values());
    const salesByDay = new Map<string, number>();
    
    // Initialize all days with 0
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      salesByDay.set(dateKey, 0);
    }

    // Aggregate sales by day
    transactions.forEach(transaction => {
      const dateKey = transaction.createdAt.toISOString().split('T')[0];
      if (salesByDay.has(dateKey)) {
        salesByDay.set(dateKey, salesByDay.get(dateKey)! + parseFloat(transaction.total));
      }
    });

    return Array.from(salesByDay.entries()).map(([date, sales]) => ({
      date,
      sales,
    }));
  }
}

export const storage = new MemStorage();
