import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PauseCircle, Play, Trash2, User, Clock, Tag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    heldCarts: any[];
    onResume: (cart: any) => void;
    onCancel: (cart: any) => void;
    isProcessing?: boolean;
}

export default function HoldOrdersModal({ isOpen, onClose, heldCarts, onResume, onCancel, isProcessing }: Props) {
    const { t } = useTranslation();
    const [cartToDelete, setCartToDelete] = useState<any | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const formatCurrency = (amount: number) => {
        return window.appSettings?.formatCurrency?.(amount) ?? `${amount.toFixed(2)}`;
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return window.appSettings.formatDateTime(dateString,true);
        } catch {
            return dateString;
        }
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto p-0 rounded-xl">
                    <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
                        <DialogTitle className="flex items-center gap-2 text-base font-semibold">
                            <PauseCircle className="h-5 w-5 text-primary" />
                            <span>{t('Held Orders')}</span>
                            {/* <Badge variant="outline" className="ml-2 font-mono text-xs bg-amber-50 text-amber-700 border-amber-200">
                                {heldCarts.length}
                            </Badge> */}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="flex-1 overflow-y-auto px-6 py-0 mb-4 min-h-0">
                        {heldCarts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
                                <div className="w-16 h-16 rounded-full bg-primary/10 dark:bg-primary/10 flex items-center justify-center mb-3">
                                    <PauseCircle className="h-8 w-8 text-primary" />
                                </div>
                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    {t('No held orders')}
                                </h3>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-xs">
                                    {t('When you click Hold, items are stored here and inventory is safely reserved.')}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {heldCarts.map((cart) => {
                                    const totalQty = (cart.items || []).reduce((sum: number, item: any) => sum + Number(item.quantity), 0);
                                    const subtotal = (cart.items || []).reduce((sum: number, item: any) => sum + Number(item.line_total), 0);
                                    const discount = Number(cart.discount_amount) || 0;
                                    const finalTotal = Math.max(0, subtotal - discount);
                                    const holdName = cart.hold_name || cart.customer?.name || t('No label');
                                    const customerName = cart.customer ? cart.customer.name : t('Walk-in Customer');

                                    return (
                                        <div
                                            key={cart.id}
                                            className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-white dark:bg-card shadow-sm hover:shadow transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                        >
                                            <div className="flex-1 min-w-0 space-y-1.5">
                                                {/* HOLD Name */}
                                                <div className="flex items-center gap-2">
                                                    <Tag className="h-4 w-4 text-primary shrink-0" />
                                                    <span className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate">
                                                        {holdName}
                                                    </span>
                                                </div>

                                                {/* Customer Name */}
                                                <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                                                    <User className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                    <span className="text-gray-500">{t('Customer')}:</span>
                                                    <span className="font-medium text-gray-700 dark:text-gray-300 truncate">
                                                        {customerName}
                                                    </span>
                                                </div>

                                                {/* Date and Time */}
                                                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                                    <Clock className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                    <span>{formatDate(cart.updated_at || cart.created_at)}</span>
                                                </div>

                                                {/* Total Items & Total Amount */}
                                                <div className="flex items-center gap-4 text-xs pt-1">
                                                    <span className="text-gray-500">
                                                        {t('Total Items')}: <strong className="text-gray-800 dark:text-gray-200">{totalQty}</strong>
                                                    </span>
                                                    <span>
                                                        <span className='text-gray-500'>{t('Total Amount')}:</span> <strong className="font-mono text-sm">{formatCurrency(finalTotal)}</strong>
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Actions: Delete & Resume */}
                                            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                        setCartToDelete(cart);
                                                        setIsDeleteModalOpen(true);
                                                    }}
                                                    className="h-8 text-xs text-gray-500 w-full sm:w-auto flex-1 sm:flex-initial"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                    {t('Delete')}
                                                </Button>

                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onResume(cart)}
                                                    className="h-8 text-xs text-gray-500 w-full sm:w-auto flex-1 sm:flex-initial"
                                                >
                                                    <Play className="h-3.5 w-3.5" />
                                                    {t('Resume')}
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Confirm Delete Modal Popup */}
            <CrudDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setCartToDelete(null);
                }}
                onConfirm={() => {
                    if (cartToDelete) {
                        onCancel(cartToDelete);
                    }
                    setIsDeleteModalOpen(false);
                    setCartToDelete(null);
                }}
                itemName={t("Hold Order")}
                entityName={t("Hold Order")}
            />
        </>
    );
}
