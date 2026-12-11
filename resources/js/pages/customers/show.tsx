import { useState, useEffect, useRef } from 'react';
import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import { route } from 'ziggy-js';
import {
    ArrowLeft, User, Mail, Phone, Calendar, MapPin,
    Award, ArrowUpRight, ArrowDownLeft, RotateCcw,
    Repeat, Coins, ShoppingBag, X,
    Sparkles, Building2, Lock, Tag, List, StickyNote
} from 'lucide-react';

interface CustomerShowProps {
    customer: any;
    loyaltySummary: {
        balance: number;
        reward_count: number;
        max_rewards_count: number;
        total_earned: number;
        total_redeemed: number;
        total_refunded: number;
        total_transactions: number;
        earned_count: number;
        redeemed_count: number;
        refunded_count: number;
    };
    statusCounts?: {
        total?: number;
        all?: number;
        earned?: number;
        redeemed?: number;
        refunded?: number;
    };
    transactions: any[] | {
        data?: any[];
        total?: number;
    };
    filters: {
        search?: string;
        type?: string;
        created_from?: string;
        created_to?: string;
    };
}

export default function CustomerShow() {
    const { t } = useTranslation();
    const getInitials = useInitials();

    const { customer, loyaltySummary, statusCounts, transactions, filters } = usePage().props as unknown as CustomerShowProps;

    const [searchTerm, setSearchTerm] = useState(filters?.search || '');
    const [selectedType, setSelectedType] = useState(filters?.type || 'all');
    const [createdFrom, setCreatedFrom] = useState(filters?.created_from || '');
    const [createdTo, setCreatedTo] = useState(filters?.created_to || '');

    const isInitialMount = useRef(true);

    const parseYMDToDate = (str?: string): Date | undefined => {
        if (!str) return undefined;
        const parts = str.split('-');
        if (parts.length === 3) {
            return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        }
        return new Date(str);
    };

    const formatDateToYMD = (d: any): string => {
        if (!d) return '';
        if (d instanceof Date) {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
        return String(d);
    };

    const hasActiveFilters = () => {
        return (
            (searchTerm && searchTerm !== '') ||
            (selectedType && selectedType !== 'all') ||
            (createdFrom && createdFrom !== '') ||
            (createdTo && createdTo !== '')
        );
    };

    const activeFilterCount = () => {
        let count = 0;
        if (searchTerm) count++;
        if (selectedType !== 'all') count++;
        if (createdFrom) count++;
        if (createdTo) count++;
        return count;
    };

    const applyFilters = (overrides: Record<string, any> = {}) => {
        const params: any = {
            search: searchTerm !== '' ? searchTerm : undefined,
            type: selectedType !== 'all' ? selectedType : undefined,
            created_from: createdFrom !== '' ? createdFrom : undefined,
            created_to: createdTo !== '' ? createdTo : undefined,
            ...overrides,
        };

        // Clean undefined keys
        Object.keys(params).forEach((key) => {
            if (params[key] === undefined || params[key] === '') {
                delete params[key];
            }
        });

        router.get(route('customers.show', customer.id), params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Auto-apply when dates change (after mount)
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
        } else {
            applyFilters();
        }
    }, [createdFrom, createdTo]);

    const handleSearch = (e: React.FormEvent) => {
        if (e) e.preventDefault();
        applyFilters();
    };

    const handleTypeChange = (type: string) => {
        setSelectedType(type);
        applyFilters({ type: type !== 'all' ? type : undefined });
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setSelectedType('all');
        setCreatedFrom('');
        setCreatedTo('');

        router.get(route('customers.show', customer.id), {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const breadcrumbs = [
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Customers'), href: route('customers.index') },
        { title: t('Customer Details') }
    ];

    const actions = [
        {
            label: t('Back'),
            icon: <ArrowLeft className="h-4 w-4" />,
            variant: 'outline' as const,
            onClick: () => router.visit(route('customers.index'))
        }
    ];

    // Status / Type Tabs matching index pages with dynamic counts from controller
    const typeTabs = [
        { key: 'all', label: t('All Transactions'), icon: List, count: statusCounts?.all ?? statusCounts?.total ?? (loyaltySummary?.total_transactions || 0) },
        { key: 'earned', label: t('Earned'), icon: ArrowUpRight, count: statusCounts?.earned ?? (loyaltySummary?.earned_count || 0) },
        { key: 'redeemed', label: t('Redeemed'), icon: ArrowDownLeft, count: statusCounts?.redeemed ?? (loyaltySummary?.redeemed_count || 0) },
        { key: 'refunded', label: t('Refunded'), icon: RotateCcw, count: statusCounts?.refunded ?? (loyaltySummary?.refunded_count || 0) },
    ];

    // Normalize transactions to array
    const transactionList: any[] = Array.isArray(transactions)
        ? transactions
        : (transactions?.data || []);

    // Group transactions by Date (YYYY-MM-DD)
    const groupedByDate: Record<string, any[]> = {};
    transactionList.forEach((tx: any) => {
        const dateKey = tx.created_at ? tx.created_at.split('T')[0] : 'Unknown';
        if (!groupedByDate[dateKey]) {
            groupedByDate[dateKey] = [];
        }
        groupedByDate[dateKey].push(tx);
    });

    return (
        <PageTemplate
            title={t('Customer Details')}
            description={t('Customer profile, addresses, and rewards transaction history')}
            url={`/customers/${customer.id}`}
            breadcrumbs={breadcrumbs}
            actions={actions}
        >
            <div className="space-y-6 w-full max-w-full">
                {/* ── 1. Customer Hero / Profile Header Card ── */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-4">
                            {/* Avatar with EXACT same color logic & styling as customers/index.tsx */}
                            <Avatar className="h-12 w-12 sm:h-14 sm:w-14 shrink-0">
                                <AvatarFallback className="text-base sm:text-lg font-bold">
                                    {getInitials(customer.name)}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                                        {customer.name}
                                    </h1>
                                    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                                        customer.status === 'active'
                                            ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-900/30 dark:text-green-400 dark:ring-green-400/30'
                                            : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-900/30 dark:text-red-400 dark:ring-red-400/30'
                                    }`}>
                                        {customer.status === 'active' ? t('Active') : t('Inactive')}
                                    </span>
                                    {customer.gender && (
                                        <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset bg-gray-50 text-gray-700 ring-gray-600/20 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-600/30 capitalize">
                                            {t(customer.gender)}
                                        </span>
                                    )}
                                    <span className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-900/30 dark:text-purple-400 dark:ring-purple-400/30">
                                        <Award className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
                                        {t('Max Rewards')}: {customer.max_rewards_count === 0 ? `0 (${t('Disabled')})` : (customer.max_rewards_count ?? '-')}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 mt-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex-wrap">
                                    {customer.email && (
                                        <span className="flex items-center gap-1.5">
                                            <Mail className="h-3.5 w-3.5 text-gray-400" />
                                            {customer.email}
                                        </span>
                                    )}
                                    {customer.phone && (
                                        <span className="flex items-center gap-1.5">
                                            <Phone className="h-3.5 w-3.5 text-gray-400" />
                                            {customer.phone}
                                        </span>
                                    )}
                                    {customer.date_of_birth && (
                                        <span className="flex items-center gap-1.5">
                                            <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                            {t('DOB')}: {window.appSettings?.formatDateTime
                                                ? window.appSettings.formatDateTime(customer.date_of_birth, false)
                                                : customer.date_of_birth}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                        {t('Joined')}: {window.appSettings?.formatDateTime
                                            ? window.appSettings.formatDateTime(customer.created_at, false)
                                            : (customer.created_at ? new Date(customer.created_at).toLocaleDateString() : '-')}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Top quick-balance badge on right */}
                        {/* <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100 dark:border-gray-700">
                            <span className="text-xs text-gray-500 dark:text-gray-400">{t('Available Points')}</span>
                            <div className="text-2xl font-bold text-primary flex items-center gap-1">
                                <Sparkles className="h-5 w-5" />
                                <span>{Number(loyaltySummary?.balance || 0).toFixed(2)}</span>
                                <span className="text-xs font-normal text-muted-foreground">{t('Pts')}</span>
                            </div>
                        </div> */}
                    </div>
                </div>

                {/* ── 2. Billing & Addresses (matching Sale Return Details page structure) ── */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <MapPin className="h-4 w-4 text-primary" />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{t('Billing & Addresses')}</h3>
                    </div>
                    <div className="p-4 sm:p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Billing Address */}
                            <div>
                                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 tracking-wide mb-2 flex items-center gap-1.5">
                                    <Building2 className="h-3.5 w-3.5 text-primary" />
                                    {t('Billing Address')}
                                </p>
                                {customer.billing_address || customer.billing_city ? (
                                    <div className="space-y-0.5">
                                        <p className="text-sm font-bold text-gray-900 dark:text-white">{customer.billing_address || '-'}</p>
                                        {(customer.billing_city || customer.billing_state || customer.billing_postal_code) && (
                                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                                {[customer.billing_city, customer.billing_state, customer.billing_postal_code].filter(Boolean).join(', ')}
                                            </p>
                                        )}
                                        {customer.billing_country && (
                                            <p className="text-sm text-gray-600 dark:text-gray-300">{customer.billing_country}</p>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-400">-</p>
                                )}
                            </div>

                            {/* Shipping Address */}
                            <div className="pt-6 md:pt-0 border-t md:border-t-0 md:border-l md:border-gray-200 md:dark:border-gray-700 md:pl-6 rtl:md:border-l-0 rtl:md:border-r rtl:md:pr-6 border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 tracking-wide flex items-center gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 text-primary" />
                                        {t('Shipping Address')}
                                    </p>
                                    {customer.same_as_billing && (
                                        <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-900/30 dark:text-blue-400 dark:ring-blue-400/30">
                                            {t('Same as billing')}
                                        </span>
                                    )}
                                </div>
                                {customer.shipping_address || customer.shipping_city ? (
                                    <div className="space-y-0.5">
                                        <p className="text-sm font-bold text-gray-900 dark:text-white">{customer.shipping_address || '-'}</p>
                                        {(customer.shipping_city || customer.shipping_state || customer.shipping_postal_code) && (
                                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                                {[customer.shipping_city, customer.shipping_state, customer.shipping_postal_code].filter(Boolean).join(', ')}
                                            </p>
                                        )}
                                        {customer.shipping_country && (
                                            <p className="text-sm text-gray-600 dark:text-gray-300">{customer.shipping_country}</p>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-400">-</p>
                                )}
                            </div>
                        </div>

                        {/* Customer Notes */}
                        <div className="border-t border-gray-200 dark:border-gray-700 mt-6 pt-4">
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 tracking-wide mb-1.5 flex items-center gap-1.5">
                                <StickyNote className="h-3.5 w-3.5 text-primary" />
                                {t('Customer Notes')}
                            </p>
                            <div className="max-h-28 overflow-y-auto pr-1">
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                    {customer.notes || '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── 3. KPI Cards UI (Matching standard POSGo SaaS KPI style) ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* 1. Current Balance */}
                    <div className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-green-50 dark:bg-green-700/20 rounded-bl-full rtl:left-0 rtl:right-auto rtl:rounded-bl-none rtl:rounded-br-full"></div>
                        <div className="p-4 relative">
                            <div className="flex items-start justify-between mb-3">
                                <div className="text-left rtl:text-right">
                                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize tracking-wide mb-1">{t('Current Balance')}</p>
                                    <p className="text-xl font-bold text-gray-900 dark:text-white">{Number(loyaltySummary?.balance || 0).toFixed(2)} {t('Pts')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t('Available to redeem')}</p>
                                </div>
                                <div className="relative z-10 p-2.5 bg-green-50 dark:bg-green-700/20 rounded-xl mt-0.5">
                                    <Coins className="h-5 w-5 text-green-600 dark:text-green-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. Total Earned */}
                    <div className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 dark:bg-blue-700/20 rounded-bl-full rtl:left-0 rtl:right-auto rtl:rounded-bl-none rtl:rounded-br-full"></div>
                        <div className="p-4 relative">
                            <div className="flex items-start justify-between mb-3">
                                <div className="text-left rtl:text-right">
                                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize tracking-wide mb-1">{t('Total Earned')}</p>
                                    <p className="text-xl font-bold text-gray-900 dark:text-white">+{Number(loyaltySummary?.total_earned || 0).toFixed(2)} {t('Pts')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{loyaltySummary?.earned_count || 0} {t('transactions')}</p>
                                </div>
                                <div className="relative z-10 p-2.5 bg-blue-50 dark:bg-blue-700/20 rounded-xl mt-0.5">
                                    <ArrowUpRight className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 3. Total Redeemed (Red theme as requested) */}
                    <div className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-red-50 dark:bg-red-700/20 rounded-bl-full rtl:left-0 rtl:right-auto rtl:rounded-bl-none rtl:rounded-br-full"></div>
                        <div className="p-4 relative">
                            <div className="flex items-start justify-between mb-3">
                                <div className="text-left rtl:text-right">
                                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize tracking-wide mb-1">{t('Total Redeemed')}</p>
                                    <p className="text-xl font-bold text-red-600 dark:text-red-400">{Number(loyaltySummary?.total_redeemed || 0).toFixed(2)} {t('Pts')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{loyaltySummary?.redeemed_count || 0} {t('redemptions')}</p>
                                </div>
                                <div className="relative z-10 p-2.5 bg-red-50 dark:bg-red-700/20 rounded-xl mt-0.5">
                                    <ArrowDownLeft className="h-5 w-5 text-red-600 dark:text-red-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 4. Reward Cycles */}
                    <div className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-purple-50 dark:bg-purple-700/20 rounded-bl-full rtl:left-0 rtl:right-auto rtl:rounded-bl-none rtl:rounded-br-full"></div>
                        <div className="p-4 relative">
                            <div className="flex items-start justify-between mb-3">
                                <div className="text-left rtl:text-right">
                                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize tracking-wide mb-1">{t('Reward Cycles')}</p>
                                    <p className="text-xl font-bold text-gray-900 dark:text-white">{loyaltySummary?.reward_count || 0} / {loyaltySummary?.max_rewards_count || 0}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        {customer.max_rewards_count === 0
                                            ? t('Earning disabled')
                                            : customer.reward_count >= customer.max_rewards_count
                                            ? t('Max limit reached')
                                            : t('{{count}} remaining', { count: Math.max(0, customer.max_rewards_count - customer.reward_count) })}
                                    </p>
                                </div>
                                <div className="relative z-10 p-2.5 bg-purple-50 dark:bg-purple-700/20 rounded-xl mt-0.5">
                                    <Repeat className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── 4. Rewards Transactions Section ── */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    {/* Header */}
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h3 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <Award className="h-5 w-5 text-primary" />
                                <span>{t('Rewards Earned & Redeemed Transactions')}</span>
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                {t('Date-wise timeline history of loyalty points earned, redeemed, or refunded')}
                            </p>
                        </div>
                    </div>

                    {/* Standard SearchAndFilterBar & Status Tabs Container */}
                    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                        <SearchAndFilterBar
                            searchTerm={searchTerm}
                            onSearchChange={setSearchTerm}
                            onSearch={handleSearch}
                            searchPlaceholder={t('Search...')}
                            filters={[
                                {
                                    name: 'created_from',
                                    label: t('Created From'),
                                    type: 'date',
                                    value: createdFrom ? parseYMDToDate(createdFrom) : undefined,
                                    onChange: (val) => setCreatedFrom(formatDateToYMD(val))
                                },
                                {
                                    name: 'created_to',
                                    label: t('Created To'),
                                    type: 'date',
                                    value: createdTo ? parseYMDToDate(createdTo) : undefined,
                                    onChange: (val) => setCreatedTo(formatDateToYMD(val))
                                }
                            ]}
                            hasActiveFilters={hasActiveFilters}
                            activeFilterCount={activeFilterCount}
                            onResetFilters={handleResetFilters}
                            showViewToggle={false}
                        />

                        {/* Horizontal Separator */}
                        <div className="border-t border-gray-200 dark:border-gray-700 mb-1"></div>

                        {/* Standard Status Tabs with Underline Indicator */}
                        <div className="bg-white dark:bg-gray-900 ml-2 mr-2">
                            <div className="flex space-x-0 overflow-x-auto">
                                {typeTabs.map((tab) => {
                                    const IconComponent = tab.icon;
                                    const isActive = selectedType === tab.key;
                                    return (
                                        <div key={tab.key} className="relative">
                                            <button
                                                type="button"
                                                onClick={() => handleTypeChange(tab.key)}
                                                className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                                    isActive
                                                        ? 'text-primary'
                                                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                                }`}
                                            >
                                                <IconComponent className="h-4 w-4" />
                                                <span>{tab.label}</span>
                                                <span className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold rounded-full ${
                                                    isActive
                                                        ? 'bg-primary text-white'
                                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                                                }`}>
                                                    {tab.count}
                                                </span>
                                            </button>
                                            {isActive && (
                                                <div
                                                    className="absolute bottom-0 left-1/2 transform -translate-x-1/2 h-0.5 bg-primary rounded-full transition-all duration-200"
                                                    style={{ width: 'calc(100% - 2rem)' }}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Timeline Body - Scrollable Container */}
                    <div className="p-6 max-h-[550px] overflow-y-auto pr-3">
                        {transactionList.length > 0 ? (
                            <div className="space-y-8">
                                {Object.keys(groupedByDate).map((dateStr) => {
                                    const itemsOnDate = groupedByDate[dateStr];

                                    return (
                                        <div key={dateStr} className="relative">
                                            {/* Date Node Badge */}
                                            <div className="mb-4">
                                                <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset bg-gray-50 text-gray-700 ring-gray-600/20 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-600/30">
                                                    <Calendar className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                                                    <span>
                                                        {window.appSettings?.formatDateTime
                                                            ? window.appSettings.formatDateTime(dateStr, false)
                                                            : dateStr}
                                                    </span>
                                                </span>
                                            </div>

                                            {/* Timeline items container with vertical connecting line */}
                                            <div className="customer-timeline-container relative pl-6 ml-4 rtl:pl-0 rtl:ml-0 rtl:pr-6 rtl:mr-4 border-l-2 rtl:border-l-0 rtl:border-r-2 border-gray-200 dark:border-gray-700 space-y-4">
                                                {itemsOnDate.map((tx: any) => {
                                                    const isEarned = tx.type === 'earned';
                                                    const isRedeemed = tx.type === 'redeemed';
                                                    const isRefunded = tx.type === 'refunded';
                                                    const pointsAbs = Math.abs(parseFloat(tx.points || 0)).toFixed(2);
                                                    const balanceAbs = parseFloat(tx.balance_after || 0).toFixed(2);

                                                    return (
                                                        <div key={tx.id} className="relative group">
                                                            {/* Node bullet connected to the line */}
                                                            <div className="customer-timeline-node absolute -left-[37px] rtl:left-auto rtl:-right-[37px] top-4">
                                                                {isEarned && (
                                                                    <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 border-2 border-white dark:border-gray-800 flex items-center justify-center shadow-xs">
                                                                        <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                                                    </div>
                                                                )}
                                                                {isRedeemed && (
                                                                    <div className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-950 border-2 border-white dark:border-gray-800 flex items-center justify-center shadow-xs">
                                                                        <ArrowDownLeft className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                                                                    </div>
                                                                )}
                                                                {isRefunded && (
                                                                    <div className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-950 border-2 border-white dark:border-gray-800 flex items-center justify-center shadow-xs">
                                                                        <RotateCcw className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                                                                    </div>
                                                                )}
                                                                {!isEarned && !isRedeemed && !isRefunded && (
                                                                    <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 border-2 border-white dark:border-gray-800 flex items-center justify-center shadow-xs">
                                                                        <ArrowUpRight className="h-3.5 w-3.5 text-gray-600 dark:text-gray-300" />
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Transaction Card Body */}
                                                            <div className="bg-white dark:bg-gray-800/90 rounded-xl border border-gray-200 dark:border-gray-700/80 p-4 transition-all duration-200 hover:shadow-sm hover:border-gray-300 dark:hover:border-gray-600">
                                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                                    {/* Left side details */}
                                                                    <div className="space-y-1.5 flex-1 min-w-0">
                                                                        <div className="flex items-center gap-2 flex-wrap">
                                                                            {/* Sale Reference Pill */}
                                                                            {tx.sale?.sale_number && (
                                                                                <span className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-mono font-medium ring-1 ring-inset bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-900/30 dark:text-blue-400 dark:ring-blue-400/30">
                                                                                    <ShoppingBag className="h-3 w-3" />
                                                                                    #{tx.sale.sale_number}
                                                                                </span>
                                                                            )}

                                                                            {/* Rule Name Pill */}
                                                                            {tx.loyalty_rule?.rule_name && (
                                                                                <span className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset bg-gray-50 text-gray-700 ring-gray-600/20 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-600/30">
                                                                                    <Tag className="h-3 w-3 text-gray-400" />
                                                                                    {tx.loyalty_rule.rule_name}
                                                                                </span>
                                                                            )}

                                                                            {/* Type Badge - matching customer index page Status badge exactly */}
                                                                            {isEarned && (
                                                                                <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-900/30 dark:text-green-400 dark:ring-green-400/30">
                                                                                    {t('Earned')}
                                                                                </span>
                                                                            )}
                                                                            {isRedeemed && (
                                                                                <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-900/30 dark:text-red-400 dark:ring-red-400/30">
                                                                                    {t('Redeemed')}
                                                                                </span>
                                                                            )}
                                                                            {isRefunded && (
                                                                                <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset bg-yellow-50 text-yellow-700 ring-yellow-600/20 dark:bg-yellow-900/30 dark:text-yellow-400 dark:ring-yellow-400/30">
                                                                                    {t('Refunded')}
                                                                                </span>
                                                                            )}
                                                                        </div>

                                                                        {/* Notes / Reason */}
                                                                        <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-relaxed">
                                                                            {tx.notes || '-'}
                                                                        </p>
                                                                    </div>

                                                                    {/* Right side: Points & Balance */}
                                                                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100 dark:border-gray-700 shrink-0">
                                                                        <div className={`text-base sm:text-lg font-bold whitespace-nowrap ${
                                                                            isEarned
                                                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                                                : isRedeemed
                                                                                ? 'text-red-600 dark:text-red-400'
                                                                                : 'text-amber-600 dark:text-amber-400'
                                                                        }`}>
                                                                            <span dir="ltr" className="inline-block">
                                                                                {isEarned ? '+' : '-'}{pointsAbs}
                                                                            </span>{' '}
                                                                            <span>{t('Pts')}</span>
                                                                        </div>
                                                                        <div className="text-xs text-muted-foreground font-mono">
                                                                            {t('Balance')}: <span dir="ltr" className="font-semibold text-gray-800 dark:text-gray-200 inline-block">{balanceAbs}</span> {t('Pts')}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-12 px-4 border border-dashed rounded-xl bg-muted/20">
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                                    <Award className="h-6 w-6 text-primary" />
                                </div>
                                <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                                    {hasActiveFilters() ? t('No Matching Transactions Found') : t('No Rewards History Yet')}
                                </h5>
                                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-4">
                                    {hasActiveFilters()
                                        ? t('Try adjusting or clearing your filters to see more transaction history.')
                                        : t('This customer has not earned or redeemed any rewards points yet. Points will appear automatically when eligible transactions take place.')}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PageTemplate>
    );
}
