import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTranslation } from 'react-i18next';
import {
    User, Mail, Phone, Lock, Calendar, MapPin, FileText,
    Award, ArrowUpRight, ArrowDownLeft, RotateCcw, History,
    RefreshCw, Repeat, Coins, ShoppingBag
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import axios from 'axios';

interface ViewProps {
    record: any;
}

export default function View({ record }: ViewProps) {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<'details' | 'loyalty'>('details');
    const [transactions, setTransactions] = useState<any[]>(record?.loyalty_transactions || []);
    const [loading, setLoading] = useState<boolean>(false);
    const [summary, setSummary] = useState({
        balance: Number(record?.loyalty_points_balance || 0),
        reward_count: Number(record?.reward_count || 0),
        max_rewards_count: Number(record?.max_rewards_count || 0),
        total_earned: (record?.loyalty_transactions || [])
            .filter((t: any) => t.type === 'earned')
            .reduce((sum: number, t: any) => sum + Number(t.points || 0), 0),
        total_redeemed: (record?.loyalty_transactions || [])
            .filter((t: any) => t.type === 'redeemed')
            .reduce((sum: number, t: any) => sum + Number(t.points || 0), 0),
        total_refunded: (record?.loyalty_transactions || [])
            .filter((t: any) => t.type === 'refunded')
            .reduce((sum: number, t: any) => sum + Number(t.points || 0), 0),
    });

    const fetchHistory = async () => {
        if (!record?.id) return;
        setLoading(true);
        try {
            const response = await axios.get(route('customers.loyalty-history', record.id));
            if (response.data) {
                setTransactions(response.data.transactions || []);
                if (response.data.summary) {
                    setSummary(response.data.summary);
                }
            }
        } catch (error) {
            console.error('Failed to load loyalty history', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (record?.id) {
            setTransactions(record.loyalty_transactions || []);
            setSummary({
                balance: Number(record?.loyalty_points_balance || 0),
                reward_count: Number(record?.reward_count || 0),
                max_rewards_count: Number(record?.max_rewards_count || 0),
                total_earned: (record?.loyalty_transactions || [])
                    .filter((t: any) => t.type === 'earned')
                    .reduce((sum: number, t: any) => sum + Number(t.points || 0), 0),
                total_redeemed: (record?.loyalty_transactions || [])
                    .filter((t: any) => t.type === 'redeemed')
                    .reduce((sum: number, t: any) => sum + Number(t.points || 0), 0),
                total_refunded: (record?.loyalty_transactions || [])
                    .filter((t: any) => t.type === 'refunded')
                    .reduce((sum: number, t: any) => sum + Number(t.points || 0), 0),
            });
            // Fetch fresh on mount to ensure complete data
            fetchHistory();
        }
    }, [record?.id]);

    if (!record) return null;

    return (
        <DialogContent
            className="w-[calc(100%-2rem)] sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[92vh] pl-0 pr-0 pb-0 rounded-lg"
            onOpenAutoFocus={(e) => e.preventDefault()}
        >
            <DialogHeader className="px-6 pb-3 border-b">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 dark:bg-primary/20 rounded-lg">
                            <User className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-semibold text-foreground">{record.name}</DialogTitle>
                            <p className="text-xs text-muted-foreground">{record.email || t('Customer Details')}</p>
                        </div>
                    </div>
                </div>

                {/* Tabs Header */}
                <div className="pt-3">
                    <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as 'details' | 'loyalty')} className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="details" className="flex items-center gap-2 cursor-pointer">
                                <User className="h-4 w-4" />
                                <span>{t('Customer Details')}</span>
                            </TabsTrigger>
                            <TabsTrigger value="loyalty" className="flex items-center gap-2 cursor-pointer">
                                <Award className="h-4 w-4" />
                                <span>{t('Rewards History')}</span>
                                {transactions.length > 0 && (
                                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-primary/15 text-primary">
                                        {transactions.length}
                                    </span>
                                )}
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </DialogHeader>

            <ScrollArea className="max-h-[68vh]">
                {activeTab === 'details' ? (
                    <div className="px-6 py-5 space-y-4">
                        {/* Name & Email */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1">
                                    <User className="h-3.5 w-3.5" />
                                    {t('Name')}
                                </label>
                                <p className="text-sm font-semibold text-foreground break-words">{record.name || '-'}</p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1">
                                    <Mail className="h-3.5 w-3.5" />
                                    {t('Email')}
                                </label>
                                <p className="text-sm font-semibold text-foreground break-words">{record.email || '-'}</p>
                            </div>
                        </div>

                        {/* Phone & Date of Birth */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1">
                                    <Phone className="h-3.5 w-3.5" />
                                    {t('Phone')}
                                </label>
                                <p className="text-sm font-semibold text-foreground break-words">{record.phone || '-'}</p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1">
                                    <Calendar className="h-3.5 w-3.5" />
                                    {t('Date of Birth')}
                                </label>
                                <p className="text-sm font-semibold text-foreground break-words">
                                    {record.date_of_birth
                                        ? (window.appSettings?.formatDateTime(record.date_of_birth, false) || record.date_of_birth)
                                        : '-'}
                                </p>
                            </div>
                        </div>

                        {/* Status & Gender */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1">
                                    <Lock className="h-3.5 w-3.5" />
                                    {t('Status')}
                                </label>
                                <div>
                                    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                                        record.status === 'active'
                                            ? 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400 ring-green-600/20'
                                            : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 ring-red-600/20'
                                    }`}>
                                        {record.status === 'active' ? t('Active') : t('Inactive')}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1">
                                    <User className="h-3.5 w-3.5" />
                                    {t('Gender')}
                                </label>
                                <p className="text-sm font-semibold text-foreground capitalize break-words">{record.gender || '-'}</p>
                            </div>
                        </div>

                        {/* Loyalty Points & Rewards Card */}
                        <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-lg p-3.5">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-primary flex items-center gap-1.5">
                                    <Award className="h-4 w-4" />
                                    {t('Loyalty & Rewards')}
                                </span>
                                <span className="text-sm font-bold text-primary">
                                    {Number(summary.balance || 0).toFixed(2)} {t('Points')}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                                <span>{t('Rewards Earned')}</span>
                                <span className="font-medium text-foreground">
                                    {summary.reward_count} / {summary.max_rewards_count}
                                </span>
                            </div>
                            <div className="pt-2 border-t border-primary/15 flex justify-end">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setActiveTab('loyalty')}
                                    className="h-7 text-xs gap-1.5 text-primary border-primary/30 hover:bg-primary/10 cursor-pointer"
                                >
                                    <History className="h-3.5 w-3.5" />
                                    {t('View Rewards History')}
                                </Button>
                            </div>
                        </div>

                        {/* Billing Address */}
                        <div>
                            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                                <MapPin className="h-3.5 w-3.5" />
                                {t('Billing Address')}
                            </label>
                            <div className="bg-muted/40 p-3 rounded-lg space-y-0.5">
                                <p className="text-sm text-foreground/90 break-words">{record.billing_address || '-'}</p>
                                {(record.billing_city || record.billing_state || record.billing_postal_code) && (
                                    <p className="text-sm text-foreground/90 break-words">
                                        {[record.billing_city, record.billing_state, record.billing_postal_code].filter(Boolean).join(', ')}
                                    </p>
                                )}
                                {record.billing_country && <p className="text-sm text-foreground/90 break-words">{record.billing_country}</p>}
                            </div>
                        </div>

                        {/* Shipping Address */}
                        {(record.shipping_address || record.shipping_city) && (
                            <div>
                                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                                    <MapPin className="h-3.5 w-3.5" />
                                    {t('Shipping Address')}
                                </label>
                                <div className="bg-muted/40 p-3 rounded-lg space-y-0.5">
                                    <p className="text-sm text-foreground/90 break-words">{record.shipping_address || '-'}</p>
                                    {(record.shipping_city || record.shipping_state || record.shipping_postal_code) && (
                                        <p className="text-sm text-foreground/90 break-words">
                                            {[record.shipping_city, record.shipping_state, record.shipping_postal_code].filter(Boolean).join(', ')}
                                        </p>
                                    )}
                                    {record.shipping_country && <p className="text-sm text-foreground/90 break-words">{record.shipping_country}</p>}
                                </div>
                            </div>
                        )}

                        {/* Notes */}
                        {record.notes && (
                            <div>
                                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                                    <FileText className="h-3.5 w-3.5" />
                                    {t('Notes')}
                                </label>
                                <div className="bg-muted/40 p-3 rounded-lg max-h-40 overflow-y-auto">
                                    <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed break-words">{record.notes}</p>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    /* Loyalty & Rewards History Tab */
                    <div className="px-6 py-5 space-y-5">
                        {/* Summary Metrics Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {/* Balance */}
                            <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-lg p-3">
                                <div className="flex items-center gap-1.5 text-xs text-primary font-medium mb-1">
                                    <Coins className="h-3.5 w-3.5" />
                                    <span>{t('Current Balance')}</span>
                                </div>
                                <div className="text-lg font-bold text-primary">
                                    {Number(summary.balance || 0).toFixed(2)}
                                </div>
                                <div className="text-[11px] text-muted-foreground">{t('Points')}</div>
                            </div>

                            {/* Total Earned */}
                            <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 rounded-lg p-3">
                                <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium mb-1">
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                    <span>{t('Total Earned')}</span>
                                </div>
                                <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                                    +{Number(summary.total_earned || 0).toFixed(2)}
                                </div>
                                <div className="text-[11px] text-muted-foreground">{t('Points')}</div>
                            </div>

                            {/* Total Redeemed */}
                            <div className="bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/40 rounded-lg p-3">
                                <div className="flex items-center gap-1.5 text-xs text-purple-700 dark:text-purple-400 font-medium mb-1">
                                    <ArrowDownLeft className="h-3.5 w-3.5" />
                                    <span>{t('Total Redeemed')}</span>
                                </div>
                                <div className="text-lg font-bold text-purple-700 dark:text-purple-400">
                                    -{Number(summary.total_redeemed || 0).toFixed(2)}
                                </div>
                                <div className="text-[11px] text-muted-foreground">{t('Points')}</div>
                            </div>

                            {/* Max Rewards Count */}
                            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 rounded-lg p-3">
                                <div className="flex items-center gap-1.5 text-xs text-blue-700 dark:text-blue-400 font-medium mb-1">
                                    <Repeat className="h-3.5 w-3.5" />
                                    <span>{t('Reward Cycles')}</span>
                                </div>
                                <div className="text-lg font-bold text-blue-700 dark:text-blue-400">
                                    {summary.reward_count} / {summary.max_rewards_count}
                                </div>
                                <div className="text-[11px] text-muted-foreground">{t('Earned / Max')}</div>
                            </div>
                        </div>

                        {/* Transactions Section Header */}
                        <div className="flex items-center justify-between pt-1">
                            <div>
                                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                    <History className="h-4 w-4 text-primary" />
                                    <span>{t('Rewards Earned & Redeemed Transactions')}</span>
                                </h4>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    {t('Showing full history of loyalty points earned, redeemed, or refunded')}
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={fetchHistory}
                                disabled={loading}
                                className="h-8 px-2 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 cursor-pointer"
                                title={t('Refresh history')}
                            >
                                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                            </Button>
                        </div>

                        {/* Transactions List / Table */}
                        {transactions.length === 0 ? (
                            <div className="text-center py-12 px-4 border border-dashed rounded-lg bg-muted/20">
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                                    <Award className="h-6 w-6 text-primary" />
                                </div>
                                <h5 className="text-sm font-semibold text-foreground mb-1">
                                    {t('No Rewards History Found')}
                                </h5>
                                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                                    {t('This customer has not earned or redeemed any rewards points yet. Points will be recorded automatically when purchases or redemptions occur.')}
                                </p>
                            </div>
                        ) : (
                            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-left rtl:text-right">
                                        <thead className="bg-gray-50 dark:bg-gray-800/60 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                                            <tr>
                                                <th className="px-3.5 py-2.5">{t('Date & Time')}</th>
                                                <th className="px-3.5 py-2.5">{t('Type')}</th>
                                                <th className="px-3.5 py-2.5">{t('Points')}</th>
                                                <th className="px-3.5 py-2.5">{t('Balance After')}</th>
                                                <th className="px-3.5 py-2.5">{t('Sale / Rule')}</th>
                                                <th className="px-3.5 py-2.5">{t('Notes')}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-xs bg-white dark:bg-gray-800">
                                            {transactions.map((tx: any) => {
                                                const isEarned = tx.type === 'earned';
                                                const isRedeemed = tx.type === 'redeemed';
                                                const isRefunded = tx.type === 'refunded';

                                                return (
                                                    <tr key={tx.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors">
                                                        <td className="px-3.5 py-2.5 whitespace-nowrap text-muted-foreground font-mono text-[11px]">
                                                            {window.appSettings?.formatDateTime
                                                                ? window.appSettings.formatDateTime(tx.created_at, true)
                                                                : new Date(tx.created_at).toLocaleString()}
                                                        </td>
                                                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                                                            {isEarned && (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                                                                    <ArrowUpRight className="h-3 w-3" />
                                                                    {t('Earned')}
                                                                </span>
                                                            )}
                                                            {isRedeemed && (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                                                                    <ArrowDownLeft className="h-3 w-3" />
                                                                    {t('Redeemed')}
                                                                </span>
                                                            )}
                                                            {isRefunded && (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                                                                    <RotateCcw className="h-3 w-3" />
                                                                    {t('Refunded')}
                                                                </span>
                                                            )}
                                                            {!isEarned && !isRedeemed && !isRefunded && (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                                                    {t('Adjustment')}
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-3.5 py-2.5 whitespace-nowrap font-bold">
                                                            <span className={
                                                                isEarned
                                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                                    : isRedeemed
                                                                    ? 'text-purple-600 dark:text-purple-400'
                                                                    : 'text-amber-600 dark:text-amber-400'
                                                            }>
                                                                {isEarned ? '+' : '-'}{Number(tx.points || 0).toFixed(2)} {t('Pts')}
                                                            </span>
                                                        </td>
                                                        <td className="px-3.5 py-2.5 whitespace-nowrap font-medium text-foreground">
                                                            {Number(tx.balance_after || 0).toFixed(2)} {t('Pts')}
                                                        </td>
                                                        <td className="px-3.5 py-2.5 whitespace-nowrap text-muted-foreground">
                                                            {tx.sale?.sale_number ? (
                                                                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-foreground font-medium">
                                                                    <ShoppingBag className="h-3 w-3 text-muted-foreground" />
                                                                    #{tx.sale.sale_number}
                                                                </span>
                                                            ) : tx.loyalty_rule?.rule_name ? (
                                                                <span className="text-foreground text-[11px]">
                                                                    {tx.loyalty_rule.rule_name}
                                                                </span>
                                                            ) : (
                                                                '-'
                                                            )}
                                                        </td>
                                                        <td className="px-3.5 py-2.5 text-muted-foreground max-w-xs truncate" title={tx.notes || ''}>
                                                            {tx.notes || '-'}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </ScrollArea>
        </DialogContent>
    );
}
