import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Store, 
  DollarSign, 
  Globe, 
  Palette, 
  Bell, 
  Shield,
  Save,
  RotateCcw
} from "lucide-react";

interface POSSettings {
  storeName: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  timezone: string;
  language: string;
  theme: string;
  enableNotifications: boolean;
  enableSounds: boolean;
  autoBackup: boolean;
  receiptFooter: string;
  lowStockThreshold: number;
}

export default function Settings() {
  const { toast } = useToast();
  const [hasChanges, setHasChanges] = useState(false);
  
  const [settings, setSettings] = useState<POSSettings>({
    storeName: "RetailPro",
    currency: "USD",
    currencySymbol: "$",
    taxRate: 8.5,
    timezone: "America/New_York",
    language: "en-US",
    theme: "light",
    enableNotifications: true,
    enableSounds: true,
    autoBackup: true,
    receiptFooter: "Thank you for your business!",
    lowStockThreshold: 10,
  });

  useEffect(() => {
    const savedSettings = localStorage.getItem('posSettings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
  }, []);

  const handleSettingChange = (key: keyof POSSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSaveSettings = () => {
    // In a real app, this would save to backend/database
    localStorage.setItem('posSettings', JSON.stringify(settings));
    
    toast({
      title: "Settings saved",
      description: "Your POS settings have been updated successfully.",
    });
    setHasChanges(false);
  };

  const handleResetSettings = () => {
    const defaultSettings: POSSettings = {
      storeName: "RetailPro",
      currency: "USD",
      currencySymbol: "$",
      taxRate: 8.5,
      timezone: "America/New_York",
      language: "en-US",
      theme: "light",
      enableNotifications: true,
      enableSounds: true,
      autoBackup: true,
      receiptFooter: "Thank you for your business!",
      lowStockThreshold: 10,
    };
    
    setSettings(defaultSettings);
    setHasChanges(true);
    
    toast({
      title: "Settings reset",
      description: "All settings have been reset to default values.",
    });
  };

  const currencies = [
    { code: "USD", symbol: "$", name: "US Dollar" },
    { code: "EUR", symbol: "€", name: "Euro" },
    { code: "GBP", symbol: "£", name: "British Pound" },
    { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
    { code: "AUD", symbol: "A$", name: "Australian Dollar" },
    { code: "JPY", symbol: "¥", name: "Japanese Yen" },
    { code: "INR", symbol: "₹", name: "Indian Rupee" },
    { code: "PHP", symbol: "₱", name: "Philippine Peso" },
  ];

  const timezones = [
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "Europe/London",
    "Europe/Paris",
    "Asia/Tokyo",
    "Asia/Shanghai",
    "Australia/Sydney",
  ];

  const languages = [
    { code: "en-US", name: "English (US)" },
    { code: "en-GB", name: "English (UK)" },
    { code: "es-ES", name: "Spanish" },
    { code: "fr-FR", name: "French" },
    { code: "de-DE", name: "German" },
    { code: "it-IT", name: "Italian" },
    { code: "ja-JP", name: "Japanese" },
    { code: "zh-CN", name: "Chinese (Simplified)" },
  ];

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
            <h2 className="text-2xl font-semibold text-gray-800" data-testid="page-title">Settings</h2>
            <p className="text-sm text-gray-500" data-testid="current-date">{currentDate}</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline" 
              onClick={handleResetSettings}
              data-testid="button-reset-settings"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset to Default
            </Button>
            <Button 
              onClick={handleSaveSettings}
              disabled={!hasChanges}
              data-testid="button-save-settings"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6 overflow-y-auto h-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Store Information */}
          <Card data-testid="store-info-card">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Store className="w-5 h-5 text-primary" />
                <CardTitle>Store Information</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="storeName">Store Name</Label>
                <Input
                  id="storeName"
                  value={settings.storeName}
                  onChange={(e) => handleSettingChange('storeName', e.target.value)}
                  placeholder="Enter your store name"
                  data-testid="input-store-name"
                />
              </div>
              
              <div>
                <Label htmlFor="receiptFooter">Receipt Footer</Label>
                <Input
                  id="receiptFooter"
                  value={settings.receiptFooter}
                  onChange={(e) => handleSettingChange('receiptFooter', e.target.value)}
                  placeholder="Message to display on receipts"
                  data-testid="input-receipt-footer"
                />
              </div>

              <div>
                <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                <Input
                  id="lowStockThreshold"
                  type="number"
                  min="1"
                  value={settings.lowStockThreshold}
                  onChange={(e) => handleSettingChange('lowStockThreshold', parseInt(e.target.value) || 10)}
                  data-testid="input-low-stock-threshold"
                />
              </div>
            </CardContent>
          </Card>

          {/* Currency & Tax */}
          <Card data-testid="currency-tax-card">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5 text-secondary" />
                <CardTitle>Currency & Tax</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="currency">Currency</Label>
                <Select 
                  value={settings.currency} 
                  onValueChange={(value) => {
                    const currency = currencies.find(c => c.code === value);
                    if (currency) {
                      handleSettingChange('currency', currency.code);
                      handleSettingChange('currencySymbol', currency.symbol);
                    }
                  }}
                >
                  <SelectTrigger data-testid="select-currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map(currency => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.symbol} - {currency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="taxRate">Tax Rate (%)</Label>
                <Input
                  id="taxRate"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={settings.taxRate}
                  onChange={(e) => handleSettingChange('taxRate', parseFloat(e.target.value) || 0)}
                  data-testid="input-tax-rate"
                />
              </div>
            </CardContent>
          </Card>

          {/* Localization */}
          <Card data-testid="localization-card">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Globe className="w-5 h-5 text-accent" />
                <CardTitle>Localization</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="language">Language</Label>
                <Select 
                  value={settings.language} 
                  onValueChange={(value) => handleSettingChange('language', value)}
                >
                  <SelectTrigger data-testid="select-language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map(lang => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="timezone">Timezone</Label>
                <Select 
                  value={settings.timezone} 
                  onValueChange={(value) => handleSettingChange('timezone', value)}
                >
                  <SelectTrigger data-testid="select-timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map(tz => (
                      <SelectItem key={tz} value={tz}>
                        {tz.replace('_', ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* System Preferences */}
          <Card data-testid="system-preferences-card">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-purple-600" />
                <CardTitle>System Preferences</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Theme</Label>
                  <p className="text-sm text-gray-500">Choose your preferred theme</p>
                </div>
                <Select 
                  value={settings.theme} 
                  onValueChange={(value) => handleSettingChange('theme', value)}
                >
                  <SelectTrigger className="w-32" data-testid="select-theme">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="auto">Auto</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Enable Notifications</Label>
                  <p className="text-sm text-gray-500">Get alerts for low stock and sales</p>
                </div>
                <Switch
                  checked={settings.enableNotifications}
                  onCheckedChange={(checked) => handleSettingChange('enableNotifications', checked)}
                  data-testid="switch-notifications"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Enable Sounds</Label>
                  <p className="text-sm text-gray-500">Play sounds for transactions and alerts</p>
                </div>
                <Switch
                  checked={settings.enableSounds}
                  onCheckedChange={(checked) => handleSettingChange('enableSounds', checked)}
                  data-testid="switch-sounds"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Auto Backup</Label>
                  <p className="text-sm text-gray-500">Automatically backup data daily</p>
                </div>
                <Switch
                  checked={settings.autoBackup}
                  onCheckedChange={(checked) => handleSettingChange('autoBackup', checked)}
                  data-testid="switch-auto-backup"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Current Settings Preview */}
        <Card className="mt-6" data-testid="settings-preview-card">
          <CardHeader>
            <CardTitle>Settings Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-600">Store Name:</span>
                <p className="text-gray-800" data-testid="preview-store-name">{settings.storeName}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Currency:</span>
                <p className="text-gray-800" data-testid="preview-currency">{settings.currencySymbol} ({settings.currency})</p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Tax Rate:</span>
                <p className="text-gray-800" data-testid="preview-tax-rate">{settings.taxRate}%</p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Language:</span>
                <p className="text-gray-800" data-testid="preview-language">
                  {languages.find(l => l.code === settings.language)?.name}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Timezone:</span>
                <p className="text-gray-800" data-testid="preview-timezone">{settings.timezone}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Low Stock Alert:</span>
                <p className="text-gray-800" data-testid="preview-low-stock">{settings.lowStockThreshold} items</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}