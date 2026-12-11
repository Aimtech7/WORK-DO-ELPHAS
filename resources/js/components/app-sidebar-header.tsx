import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useLayout } from '@/contexts/LayoutContext';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { ProfileMenu } from '@/components/profile-menu';
import { LanguageSwitcher } from '@/components/language-switcher';
import { usePage, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, CalendarDays, ChartColumn } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import TodaySummaryModal from './TodaySummaryModal';
import { hasPermission } from '@/utils/authorization';

const setCookie = (name: string, value: string, days = 365) => {
    if (typeof document === 'undefined') return;
    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${encodeURIComponent(value)};path=/;max-age=${maxAge};SameSite=Lax`;
};

const getCookie = (name: string): string | null => {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
        const cookieValue = parts.pop()?.split(';').shift();
        return cookieValue ? decodeURIComponent(cookieValue) : null;
    }
    return null;
};

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { t } = useTranslation();
    const { position } = useLayout();
    const { globalSettings, auth } = usePage().props as any;
    const isDemo = globalSettings?.is_demo || false;
    const [showTodaySummaryModal, setShowTodaySummaryModal] = useState(false);

    const permissions: string[] = auth?.permissions || [];
    const isSuperAdmin = auth?.user?.type === 'superadmin' || auth?.user?.type === 'super admin';

    const hasAny = (perms: string[], names: string[]) => names.some(n => hasPermission(perms, n));
    const canViewCustomers = hasAny(permissions, ['view-customers', 'view-customer', 'view customers', 'view customer']);
    const canViewProducts = hasAny(permissions, ['view-products', 'view-product', 'view products', 'view product']);
    const canViewSales = hasAny(permissions, ['view-sales', 'view-sale', 'view sales', 'view sale']);
    const canViewPurchases = hasAny(permissions, ['view-purchases', 'view-purchase', 'view purchases', 'view purchase']);

    const canViewTodaySummary = !isSuperAdmin && (canViewCustomers || canViewProducts || canViewSales || canViewPurchases);

    const getCurrentMode = (): 'light' | 'dark' => {
        if (isDemo) {
            try {
                const cookie = getCookie('themeSettings');
                if (cookie) {
                    const parsed = JSON.parse(cookie);
                    return parsed.appearance === 'dark' ? 'dark' : 'light';
                }
            } catch {}
            return 'light';
        }
        return (globalSettings?.themeMode === 'dark') ? 'dark' : 'light';
    };

    const [isDark, setIsDark] = useState(() => getCurrentMode() === 'dark');

    useEffect(() => {
        setIsDark(getCurrentMode() === 'dark');
    }, [globalSettings?.themeMode]);

    useEffect(() => {
        if (!isDemo) return;
        const observer = new MutationObserver(() => {
            const domIsDark = document.documentElement.classList.contains('dark');
            setIsDark(domIsDark);
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, [isDemo]);

    const handleToggle = () => {
        const newMode = isDark ? 'light' : 'dark';
        setIsDark(!isDark);

        document.documentElement.classList.toggle('dark', newMode === 'dark');
        document.body.classList.toggle('dark', newMode === 'dark');

        if (isDemo) {
            try {
                const existing = getCookie('themeSettings');
                const parsed = existing ? JSON.parse(existing) : {};
                const updated = { ...parsed, appearance: newMode };
                setCookie('themeSettings', JSON.stringify(updated));
            } catch {
                setCookie('themeSettings', JSON.stringify({ appearance: newMode }));
            }
        } else {
            router.post(route('settings.brand.update'), {
                settings: {
                    themeMode: newMode,
                    // themeColor: globalSettings?.themeColor || 'green',
                    // customColor: globalSettings?.customColor || '#10b77f',
                    // sidebarVariant: globalSettings?.sidebarVariant || 'inset',
                    // sidebarStyle: globalSettings?.sidebarStyle || 'plain',
                    // layoutDirection: globalSettings?.layoutDirection || 'left',
                    // logoDark: globalSettings?.logoDark || '',
                    // logoLight: globalSettings?.logoLight || '',
                    // favicon: globalSettings?.favicon || '',
                    // titleText: globalSettings?.titleText || '',
                    // footerText: globalSettings?.footerText || '',
                }
            }, { preserveScroll: true, preserveState: true });
        }
    };

    return (
        <>
            <header className="border-sidebar-border/50 flex h-14 shrink-0 items-center gap-2 border-b px-[10px] lg:px-[50px] transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                    {<SidebarTrigger className="-ml-1" />}
                    <Breadcrumbs items={breadcrumbs.map(b => ({ label: b.title, href: b.href }))} />
                </div>
                <div className="flex items-center gap-2">
                    {(usePage().props as any).isImpersonating && (
                        <button 
                            onClick={() => router.post(route('impersonate.leave'))}
                            className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 cursor-pointer"
                        >
                            {t("Return Back")}
                        </button>
                    )}
                    {canViewTodaySummary && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    onClick={() => setShowTodaySummaryModal(true)}
                                    className="flex items-center justify-center h-9 w-9 rounded-md border shadow-sm bg-white dark:bg-gray-900 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                                >
                                    <ChartColumn className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('Today Summary')}</TooltipContent>
                        </Tooltip>
                    )}
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                onClick={handleToggle}
                                className="flex items-center justify-center h-9 w-9 rounded-md border shadow-sm bg-white dark:bg-gray-900 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                            >
                                {isDark
                                    ? <Sun className="h-4 w-4 text-yellow-500" />
                                    : <Moon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                                }
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>{isDark ? t('Switch to Light Mode') : t('Switch to Dark Mode')}</TooltipContent>
                    </Tooltip>
                    <LanguageSwitcher />
                    <ProfileMenu />
                    {/* {position === 'right' && <SidebarTrigger className="-mr-1" />} */}
                </div>
            </div>
        </header>
        {showTodaySummaryModal && (
            <TodaySummaryModal
                isOpen={showTodaySummaryModal}
                onClose={() => setShowTodaySummaryModal(false)}
            />
        )}
        </>
    );
}
