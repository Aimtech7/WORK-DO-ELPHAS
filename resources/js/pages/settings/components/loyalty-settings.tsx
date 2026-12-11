import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useState, useEffect } from 'react';
import { Save, Award, Info } from 'lucide-react';
import { SettingsSection } from '@/components/settings-section';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import { toast } from '@/components/custom-toast';
import { Card } from '@/components/ui/card';

interface LoyaltySettingsProps {
  settings?: Record<string, any>;
}

export default function LoyaltySettings({ settings = {} }: LoyaltySettingsProps) {
  const { t } = useTranslation();
  const pageProps = usePage().props as any;
  const currencySymbol = pageProps.globalSettings.currencySymbol || '$';

  const settingsData = Object.keys(settings).length > 0 
    ? settings 
    : (pageProps.settings || pageProps.systemSettings || {});

  const [form, setForm] = useState({
    loyalty_enabled: settingsData.loyalty_enabled === '1' || settingsData.loyalty_enabled === true,
    loyalty_points_conversion: settingsData.loyalty_points_conversion || '100',
    loyalty_discount_amount: settingsData.loyalty_discount_amount || '5',
    loyalty_min_points_to_redeem: settingsData.loyalty_min_points_to_redeem || '50',
  });

  useEffect(() => {
    if (Object.keys(settingsData).length > 0) {
      setForm({
        loyalty_enabled: settingsData.loyalty_enabled === '1' || settingsData.loyalty_enabled === true,
        loyalty_points_conversion: settingsData.loyalty_points_conversion || '100',
        loyalty_discount_amount: settingsData.loyalty_discount_amount || '5',
        loyalty_min_points_to_redeem: settingsData.loyalty_min_points_to_redeem || '50',
      });
    }
  }, [settingsData]);

  const handleChange = (field: string, value: any) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const pointsNum = parseFloat(form.loyalty_points_conversion) || 100;
  const discountNum = parseFloat(form.loyalty_discount_amount) || 5;
  const perPointValue = pointsNum > 0 ? (discountNum / pointsNum) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    router.post(route('settings.loyalty.update'), {
      loyalty_enabled: form.loyalty_enabled ? '1' : '0',
      loyalty_points_conversion: form.loyalty_points_conversion,
      loyalty_discount_amount: form.loyalty_discount_amount,
      loyalty_min_points_to_redeem: form.loyalty_min_points_to_redeem,
    }, {
      preserveScroll: true,
      onSuccess: (page: any) => {
        const successMessage = page.props?.flash?.success;
        const errorMessage = page.props?.flash?.error;
        if (successMessage) {
          toast.success(successMessage);
        } else if (errorMessage) {
          toast.error(errorMessage);
        }
      },
      onError: (errors) => {
        const errorMessage = errors.error || Object.values(errors).join(', ') || t('Failed to update loyalty settings');
        toast.error(errorMessage);
      }
    });
  };

  return (
    <SettingsSection
      title={t("Loyalty & Rewards Settings")}
      description={t("Configure customer reward points redemption rate and thresholds")}
      action={
        <Button type="submit" form="loyalty-settings-form" size="sm">
          <Save className="h-4 w-4 mr-2" />
          {t("Save Changes")}
        </Button>
      }
    >
      <Card>
        <div className="p-6">
          <form id="loyalty-settings-form" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Enable switch */}
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  <Label className="text-base font-semibold">{t("Enable Loyalty & Rewards Program")}</Label>
                </div>
                <p className="text-sm text-muted-foreground">
                  {t("Allow customers to earn points on purchases and redeem them as discounts at POS checkout.")}
                </p>
              </div>
              <Switch
                checked={form.loyalty_enabled}
                onCheckedChange={(checked) => handleChange('loyalty_enabled', checked)}
              />
            </div>

            {/* Conversion Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="loyalty_points_conversion">
                  {t("Points Required for Discount")} <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="loyalty_points_conversion"
                  type="number"
                  min="1"
                  step="1"
                  value={form.loyalty_points_conversion}
                  onChange={(e) => handleChange('loyalty_points_conversion', e.target.value)}
                  placeholder="100"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {t("Number of points required to get the discount amount below (e.g. 100 points).")}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="loyalty_discount_amount">
                  {t("Discount Amount")} ({currencySymbol}) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="loyalty_discount_amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.loyalty_discount_amount}
                  onChange={(e) => handleChange('loyalty_discount_amount', e.target.value)}
                  placeholder="5.00"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {t("The fixed monetary discount given for the points specified on the left (e.g. 5.00).")}
                </p>
              </div>
            </div>

            {/* Minimum Points to Redeem */}
            <div className="space-y-2">
              <Label htmlFor="loyalty_min_points_to_redeem">
                {t("Minimum Points Required to Redeem")}
              </Label>
              <Input
                id="loyalty_min_points_to_redeem"
                type="number"
                min="0"
                step="1"
                value={form.loyalty_min_points_to_redeem}
                onChange={(e) => handleChange('loyalty_min_points_to_redeem', e.target.value)}
                placeholder="50"
              />
              <p className="text-xs text-muted-foreground">
                {t("Customer must have accumulated at least this many points before they can claim rewards at POS checkout.")}
              </p>
            </div>

            {/* Formula Preview Box */}
            <div className="rounded-lg bg-muted/50 p-4 border flex items-start gap-3">
              <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-foreground mb-1">
                  {t("Live Conversion Preview")}
                </p>
                <p className="text-muted-foreground">
                  {t("Every")} <strong className="text-foreground">{pointsNum} {t("Points")}</strong> = <strong className="text-foreground">{currencySymbol}{discountNum.toFixed(2)} {t("Discount")}</strong>
                  {" "}(1 {t("Point")} = {currencySymbol}{perPointValue.toFixed(4)}).
                </p>
              </div>
            </div>

          </form>
        </div>
      </Card>
    </SettingsSection>
  );
}

