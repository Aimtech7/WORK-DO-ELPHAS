import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { History, ReceiptText, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePage } from '@inertiajs/react';
import { toast } from '@/components/custom-toast';
import ReceiptModal from '@/components/receipt-modal';

interface SaleCustomer {
    id: number;
    name: string;
    email?: string;
    phone?: string;
}

interface SaleItem {
    id: number;
    product_name?: string;
    name?: string;
    quantity: number;
    unit_price: number;
    tax_rate?: number;
    tax_amount?: number;
    line_total: number;
    product?: {
        id: number;
        name: string;
    };
}

interface Sale {
    id: number;
    sale_number: string;
    sale_date: string;
    total_amount: number;
    subtotal: number;
    tax_amount: number;
    discount_amount?: number;
    paid_amount: number;
    payment_method: string;
    status: string;
    notes?: string;
    customer?: SaleCustomer | null;
    items?: SaleItem[];
    branch?: { name: string };
    cash_register?: {
        name: string;
        branch?: { name: string; address?: string; phone?: string };
    };
    cashRegister?: {
        name: string;
        branch?: { name: string; address?: string; phone?: string };
    };
    creator?: any;
}

interface RecentSalesModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentRegisterId?: number;
}

export default function RecentSalesModal({
    isOpen,
    onClose,
    currentRegisterId
}: RecentSalesModalProps) {
    const { t } = useTranslation();
    const { auth } = usePage().props as any;

    const [sales, setSales] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedSaleForReceipt, setSelectedSaleForReceipt] = useState<Sale | null>(null);
    const [showReceiptModal, setShowReceiptModal] = useState(false);
    const [fetchingReceiptId, setFetchingReceiptId] = useState<number | null>(null);

    const formatCurrency = (amount: number | string | undefined | null) => {
        const num = Number(amount) || 0;
        return window.appSettings?.formatCurrency?.(num) ?? `$${num.toFixed(2)}`;
    };

    const formatSaleDate = (dateString?: string) => {
        if (!dateString) return '';
        try {
            return window.appSettings.formatDateTime(dateString, true);
        } catch {
            return dateString;
        }
    };

    const formatAmountAndCustomer = (sale: Sale) => {
        const amountStr = formatCurrency(sale.total_amount);
        const customerIdentifier = (sale.customer?.name || t('Walk-in Customer')) || sale.customer?.phone;
        if (customerIdentifier) {
            return `${amountStr} · ${customerIdentifier}`;
        }
        return amountStr;
    };

    const fetchSales = useCallback(async () => {
        if (!currentRegisterId) return;
        setLoading(true);
        try {
            const params = new URLSearchParams({
                per_page: '20',
                sort_field: 'created_at',
                sort_direction: 'desc',
                year: '',
                month: '',
                cash_register_id: String(currentRegisterId)
            });

            const res = await fetch(`${route('sales.index')}?${params.toString()}`, {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (!res.ok) throw new Error('Failed to fetch sales');
            const data = await res.json();
            setSales(data.data || []);
        } catch {
            toast.error(t('Failed to load recent sales'));
        } finally {
            setLoading(false);
        }
    }, [currentRegisterId, t]);

    useEffect(() => {
        if (isOpen) {
            fetchSales();
        }
    }, [isOpen, fetchSales]);

    const handleViewReceipt = async (sale: Sale) => {
        setFetchingReceiptId(sale.id);
        try {
            const res = await fetch(route('sales.show', sale.id), {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            if (res.ok) {
                const fullSale = await res.json();
                setSelectedSaleForReceipt(fullSale);
            } else {
                setSelectedSaleForReceipt(sale);
            }
        } catch {
            setSelectedSaleForReceipt(sale);
        } finally {
            setFetchingReceiptId(null);
            setShowReceiptModal(true);
        }
    };

    const getCompanyInfo = (sale: any) => ({
        name: window.appSettings?.get?.('companyName') || '',
        address: window.appSettings?.get?.('companyAddress') || '',
        phone: window.appSettings?.get?.('companyPhone') || window.appSettings?.get?.('companyTelephone') || '',
        email: sale?.creator?.email || auth?.user?.email || ''
    });

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-xl flex flex-col p-0 overflow-hidden">
                    {/* Header */}
                    <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
                        <DialogTitle className="flex items-center gap-2 text-base font-semibold">
                            <History className="h-5 w-5 text-primary" />
                            <span>{t('Recent sales')}</span>
                        </DialogTitle>
                    </DialogHeader>

                    {/* Sales List Content */}
                    <div className="flex-1 overflow-y-auto px-6 mb-4 min-h-0 space-y-3">
                        {loading && sales.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                                <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
                                <p className="text-xs">{t('Loading recent sales...')}</p>
                            </div>
                        ) : sales.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
                                <div className="w-16 h-16 rounded-full bg-primary/10 dark:bg-primary/10 flex items-center justify-center mb-3">
                                    <History className="h-8 w-8 text-primary" />
                                </div>
                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    {t('No recent sales')}
                                </h3>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-xs">
                                    {t('Completed sales for this cash counter will appear here.')}
                                </p>
                            </div>
                        ) : (
                            sales.map((sale) => {
                                const isReceiptLoading = fetchingReceiptId === sale.id;

                                return (
                                    <div
                                        key={sale.id}
                                        className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-white dark:bg-card shadow-sm hover:shadow transition-shadow flex items-center justify-between gap-4"
                                    >
                                        <div className="flex-1 min-w-0 space-y-1">
                                            {/* Sale Number */}
                                            <div className="font-mono font-bold text-sm text-gray-900 dark:text-gray-100 tracking-tight">
                                                {sale.sale_number}
                                            </div>

                                            {/* Date and Time */}
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                {formatSaleDate(sale.sale_date)}
                                            </div>

                                            {/* Total Amount (and customer name/phone if present) */}
                                            <div className="text-xs text-gray-700 dark:text-gray-300 font-medium">
                                                {formatAmountAndCustomer(sale)}
                                            </div>
                                        </div>

                                        {/* View Receipt Button */}
                                        <Button
                                            variant='outline'
                                            disabled={isReceiptLoading}
                                            onClick={() => handleViewReceipt(sale)}
                                            className="text-gray-500 text-xs sm:text-sm font-medium px-4 py-2 h-auto inline-flex items-center gap-2 shadow-sm shrink-0"
                                        >
                                            {isReceiptLoading ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <ReceiptText className="h-4 w-4" />
                                            )}
                                            <span>{t('View receipt')}</span>
                                        </Button>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Receipt Preview Modal Component */}
            {selectedSaleForReceipt && (
                <ReceiptModal
                    isOpen={showReceiptModal}
                    onClose={() => {
                        setShowReceiptModal(false);
                        setSelectedSaleForReceipt(null);
                    }}
                    sale={selectedSaleForReceipt as any}
                    companyInfo={getCompanyInfo(selectedSaleForReceipt)}
                />
            )}
        </>
    );
}
