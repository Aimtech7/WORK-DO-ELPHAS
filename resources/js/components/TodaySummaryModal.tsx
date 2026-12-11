import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    RefreshCw,
    Loader2,
    ShoppingCart,
    ShoppingBag,
    TrendingUp,
    Users,
    AlertTriangle,
    ChartColumn
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePage } from '@inertiajs/react';
import { useLayout } from '@/contexts/LayoutContext';
import { toast } from '@/components/custom-toast';
import { hasPermission } from '@/utils/authorization';

interface SummaryData {
    date: string;
    sales_summary: {
        transactions: number;
        gross_sales: number;
        discounts: number;
        taxable_amount: number;
        tax: number;
        net_sales: number;
        items_sold: number;
        returns: number;
        average_sale: number;
    };
    purchase_summary: {
        transactions: number;
        gross_purchase: number;
        taxable_amount: number;
        tax: number;
        net_purchase: number;
        items_purchased: number;
        returns: number;
        average_purchase: number;
    };
    profit: {
        cogs: number;
        gross_profit_amount: number;
        gross_profit_percent: number;
        net_profit_amount: number;
        net_profit_percent: number;
    };
    new_customers: number;
    low_stock: number;
}

interface TodaySummaryModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function TodaySummaryModal({ isOpen, onClose }: TodaySummaryModalProps) {
    const { t } = useTranslation();
    const { position } = useLayout();
    const isRtl = position === 'right';
    const [data, setData] = useState<SummaryData | null>(null);
    const [loading, setLoading] = useState(false);

    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.permissions || [];

    const hasAny = (perms: string[], names: string[]) => names.some(n => hasPermission(perms, n));
    const canViewCustomers = hasAny(permissions, ['view-customers', 'view-customer', 'view customers', 'view customer']);
    const canViewProducts = hasAny(permissions, ['view-products', 'view-product', 'view products', 'view product']);
    const canViewSales = hasAny(permissions, ['view-sales', 'view-sale', 'view sales', 'view sale']);
    const canViewPurchases = hasAny(permissions, ['view-purchases', 'view-purchase', 'view purchases', 'view purchase']);
    const canViewProfit = canViewSales && canViewPurchases;
    const hasAnySummaryPermission = canViewCustomers || canViewProducts || canViewSales || canViewPurchases;

    const formatCurrency = (amount: number | string | undefined | null) => {
        const num = Number(amount) || 0;
        return window.appSettings?.formatCurrency?.(num) ?? `$${num.toFixed(2)}`;
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        try {
            return window.appSettings?.formatDateTime(dateString,false) ?? new Date(dateString).toLocaleDateString();
        } catch {
            return dateString;
        }
    };

    const fetchSummary = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(route('pos.today-summary'), {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            if (!res.ok) throw new Error('Failed to load today summary');
            const result = await res.json();
            setData(result);
        } catch {
            toast.error(t('Failed to load today summary'));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => {
        if (isOpen) {
            fetchSummary();
        }
    }, [isOpen, fetchSummary]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="w-[95vw] sm:max-w-lg max-h-[85vh] overflow-y-auto p-0 rounded-xl">
                {/* Header */}
                <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
                    <div className={`flex items-center justify-between ${isRtl ? 'pl-8 pr-0' : 'pr-8 pl-0'} rtl:pl-8 rtl:pr-0 ltr:pr-8 ltr:pl-0`}>
                        <div className="flex items-center gap-2">
                            <ChartColumn className="h-5 w-5 text-primary" />
                            <DialogTitle className="text-base font-semibold">
                                {t('Today Summary')}
                            </DialogTitle>
                            {data?.date && (
                                <Badge
                                    variant="outline"
                                    className="text-xs bg-primary/10 text-primary border-primary/20 font-medium"
                                >
                                    {formatDate(data.date)}
                                </Badge>
                            )}
                        </div>

                        {/* Refresh Button */}
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={fetchSummary}
                            disabled={loading}
                            title={t('Refresh')}
                            className="h-8 w-8 shrink-0"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                        </Button>
                    </div>
                </DialogHeader>

                {/* Body Content */}
                <div className="flex-1 overflow-y-auto px-6 mb-4 min-h-0 space-y-4">
                    {loading && !data ? (
                        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
                            <p className="text-xs">{t('Loading today summary...')}</p>
                        </div>
                    ) : data ? (
                        <>
                            {!hasAnySummaryPermission ? (
                                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-center">
                                    <AlertTriangle className="h-8 w-8 text-amber-500 mb-2" />
                                    <p className="text-sm font-medium">{t('You do not have permission to view today summary.')}</p>
                                </div>
                            ) : (
                                <>
                                    {/* Highlights Row: New customers & Low stock */}
                                    {(canViewCustomers || canViewProducts) && (
                                        <div className={`grid gap-3 ${canViewCustomers && canViewProducts ? 'grid-cols-2' : 'grid-cols-1'}`}>
                                            {/* New customers */}
                                            {canViewCustomers && (
                                                <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-3.5 bg-white dark:bg-card shadow-sm flex items-center justify-between">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                                            <Users className="h-4 w-4" />
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-muted-foreground font-medium">
                                                                {t('New customers')}
                                                            </p>
                                                            <p className="text-lg font-bold font-mono text-gray-900 dark:text-gray-100">
                                                                {data.new_customers}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Low stock */}
                                            {canViewProducts && (
                                                <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-3.5 bg-white dark:bg-card shadow-sm flex items-center justify-between">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                                                            <AlertTriangle className="h-4 w-4" />
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-muted-foreground font-medium">
                                                                {t('Low stock')}
                                                            </p>
                                                            <p className="text-lg font-bold font-mono text-amber-600 dark:text-amber-500">
                                                                {data.low_stock}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* 1. Sales Summary */}
                                    {canViewSales && (
                                        <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-white dark:bg-card shadow-sm space-y-3">
                                            <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-800">
                                                <ShoppingCart className="h-4 w-4 text-primary" />
                                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                    {t('Sales summary')}
                                                </h3>
                                            </div>

                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Transactions')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {data.sales_summary.transactions}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Gross sales')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.sales_summary.gross_sales)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Discounts')}</p>
                                                    <p className="text-xs font-semibold font-mono text-amber-600 dark:text-amber-400">
                                                        {formatCurrency(data.sales_summary.discounts)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Taxable amount')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.sales_summary.taxable_amount)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Tax')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.sales_summary.tax)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Net sales')}</p>
                                                    <p className="text-xs font-semibold font-mono text-emerald-600 dark:text-emerald-400">
                                                        {formatCurrency(data.sales_summary.net_sales)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Items sold')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {data.sales_summary.items_sold}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Returns')}</p>
                                                    <p className="text-xs font-semibold font-mono text-red-600 dark:text-red-400">
                                                        {formatCurrency(data.sales_summary.returns)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Average sale')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.sales_summary.average_sale)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* 2. Purchase Summary */}
                                    {canViewPurchases && (
                                        <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-white dark:bg-card shadow-sm space-y-3">
                                            <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-800">
                                                <ShoppingBag className="h-4 w-4 text-primary" />
                                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                    {t('Purchase summary')}
                                                </h3>
                                            </div>

                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Transactions')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {data.purchase_summary.transactions}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Gross purchase')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.purchase_summary.gross_purchase)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Taxable amount')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.purchase_summary.taxable_amount)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Tax')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.purchase_summary.tax)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Net purchase')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.purchase_summary.net_purchase)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Items purchased')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {data.purchase_summary.items_purchased}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Returns')}</p>
                                                    <p className="text-xs font-semibold font-mono text-red-600 dark:text-red-400">
                                                        {formatCurrency(data.purchase_summary.returns)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">{t('Average purchase')}</p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.purchase_summary.average_purchase)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* 3. Profit */}
                                    {canViewProfit && (
                                        <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-white dark:bg-card shadow-sm space-y-3">
                                            <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-800">
                                                <TrendingUp className="h-4 w-4 text-primary" />
                                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                    {t('Profit')}
                                                </h3>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">
                                                        {t('Cost of goods sold')}
                                                    </p>
                                                    <p className="text-xs font-semibold font-mono text-gray-900 dark:text-gray-100">
                                                        {formatCurrency(data.profit.cogs)}
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">
                                                        {t('Gross profit')}
                                                    </p>
                                                    <p
                                                        className={`text-xs font-semibold font-mono ${data.profit.gross_profit_amount >= 0
                                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                                : 'text-red-600 dark:text-red-400'
                                                            }`}
                                                    >
                                                        {formatCurrency(data.profit.gross_profit_amount)}{' '}
                                                        <span className="text-[11px] font-normal">
                                                            ({data.profit.gross_profit_percent.toFixed(2)}%)
                                                        </span>
                                                    </p>
                                                </div>

                                                <div className="space-y-0.5">
                                                    <p className="text-[11px] text-muted-foreground">
                                                        {t('Net profit')}
                                                    </p>
                                                    <p
                                                        className={`text-xs font-semibold font-mono ${data.profit.net_profit_amount >= 0
                                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                                : 'text-red-600 dark:text-red-400'
                                                            }`}
                                                    >
                                                        {formatCurrency(data.profit.net_profit_amount)}{' '}
                                                        <span className="text-[11px] font-normal">
                                                            ({data.profit.net_profit_percent.toFixed(2)}%)
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </>
                    ) : null}
                </div>
            </DialogContent>
        </Dialog>
    );
}

