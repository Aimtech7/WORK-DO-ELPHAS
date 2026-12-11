import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTranslation } from 'react-i18next';
import { Boxes, Building2, Calendar, DollarSign, Eye, FileText, FolderOpen, Hash, ShieldCheck, Wrench } from 'lucide-react';

interface ViewProps {
    record: any;
}

export default function View({ record }: ViewProps) {
    const { t } = useTranslation();

    const imageUrl = record?.image
        ? (record.image.startsWith('http') ? record.image : `${window.appSettings?.baseUrl || window.location.origin}${record.image.startsWith('/') ? '' : '/'}${record.image}`)
        : `${window.appSettings?.imageUrl || ''}/images/default/image-not-found.jpg`;

    const statusBadge = (status: string) => {
        switch (status) {
            case 'working':
                return (
                    <span className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-950/40 dark:text-green-400">
                        {t('Working')}
                    </span>
                );
            case 'in_repair':
                return (
                    <span className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium bg-yellow-50 text-yellow-700 ring-1 ring-inset ring-yellow-600/20 dark:bg-yellow-950/40 dark:text-yellow-400">
                        {t('In Repair')}
                    </span>
                );
            case 'damaged':
                return (
                    <span className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20 dark:bg-red-950/40 dark:text-red-400">
                        {t('Damaged')}
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-600/20 dark:bg-gray-800 dark:text-gray-300">
                        {status || '-'}
                    </span>
                );
        }
    };

    if (!record) return null;

    return (
        <DialogContent className="w-[95vw] sm:max-w-xl md:max-w-2xl max-h-[90vh] overflow-y-auto p-0 rounded-xl" onOpenAutoFocus={(e) => e.preventDefault()}>
            <DialogHeader className="px-4 sm:px-6 pt-5 sm:pt-6 pb-4 border-b">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg shrink-0">
                        <Boxes className="h-5 w-5 text-primary" />
                    </div>
                    <DialogTitle className="text-lg sm:text-xl font-semibold truncate">{t('Asset Details')}</DialogTitle>
                </div>
            </DialogHeader>

            <div className="px-4 sm:px-6 mb-4 space-y-4 min-w-0">
                {/* Asset Header Profile Card */}
                <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
                    {imageUrl ? (
                        <div
                            className="relative group w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden border-2 border-white dark:border-gray-700 shadow-sm cursor-pointer bg-white dark:bg-gray-900"
                            onClick={() => window.open(imageUrl, '_blank')}
                            title={t('Click to view full image')}
                        >
                            <img
                                src={imageUrl}
                                alt={record.name}
                                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                                onError={(e: any) => {
                                    e.target.src = `${window.appSettings?.imageUrl || ''}/images/default/image-not-found.jpg`;
                                }}
                            />
                            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                                <Eye className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    ) : (
                        <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl bg-gray-100 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-400">
                            <Boxes className="h-9 w-9 text-gray-400 dark:text-gray-500" />
                        </div>
                    )}

                    <div className="flex-1 min-w-0 w-full">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                                <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white break-words leading-snug">
                                    {record.name || '-'}
                                </h3>
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 break-words mt-1">
                                    {record.category?.name || t('No Category')}
                                </p>
                            </div>
                            <div className="shrink-0 pt-0.5">
                                {statusBadge(record.status)}
                            </div>
                        </div>

                        {record.branch?.name && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300 mt-2">
                                <Building2 className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                                <span className="break-words">{record.branch.name}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="min-w-0">
                        <label className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5">
                            <Hash className="h-4 w-4 shrink-0 text-gray-400" />
                            <span>{t('Serial / Tag Number')}</span>
                        </label>
                        <p className="mt-1 text-sm font-mono text-gray-900 dark:text-white break-words">{record.serial_number || '-'}</p>
                    </div>
                    <div className="min-w-0">
                        <label className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5">
                            <FolderOpen className="h-4 w-4 shrink-0 text-gray-400" />
                            <span>{t('Category')}</span>
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white break-words">{record.category?.name || '-'}</p>
                    </div>

                    <div className="min-w-0">
                        <label className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5">
                            <Building2 className="h-4 w-4 shrink-0 text-gray-400" />
                            <span>{t('Assigned Branch')}</span>
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white break-words">{record.branch?.name || '-'}</p>
                    </div>
                    <div className="min-w-0">
                        <label className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5">
                            <DollarSign className="h-4 w-4 shrink-0 text-gray-400" />
                            <span>{t('Purchase Price')}</span>
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white font-mono whitespace-nowrap">
                            {record.purchase_price != null ? window.appSettings?.formatCurrency(record.purchase_price) : '-'}
                        </p>
                    </div>

                    <div className="min-w-0">
                        <label className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 shrink-0 text-gray-400" />
                            <span>{t('Purchase Date')}</span>
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                            {record.purchase_date
                                ? (window.appSettings?.formatDateTime(record.purchase_date, false) || new Date(record.purchase_date).toLocaleDateString())
                                : '-'}
                        </p>
                    </div>
                    <div className="min-w-0">
                        <label className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5">
                            <ShieldCheck className="h-4 w-4 shrink-0 text-gray-400" />
                            <span>{t('Warranty Expiry Date')}</span>
                        </label>
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                            {record.warranty_expiry
                                ? (window.appSettings?.formatDateTime(record.warranty_expiry, false) || new Date(record.warranty_expiry).toLocaleDateString())
                                : '-'}
                        </p>
                    </div>
                </div>

                {/* Description */}
                {record.description && (
                    <div className="min-w-0 pt-1">
                        <label className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5 mb-1.5">
                            <FileText className="h-4 w-4 shrink-0 text-gray-400" />
                            <span>{t('Description')}</span>
                        </label>
                        <div className="max-h-28 overflow-y-auto rounded-lg p-3 bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed break-words">{record.description}</p>
                        </div>
                    </div>
                )}
            </div>
        </DialogContent>
    );
}

