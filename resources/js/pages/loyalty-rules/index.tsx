import { useState } from 'react';
import { PageTemplate } from '@/components/page-template';
import { usePage, router } from '@inertiajs/react';
import { Edit, Trash2, Search, X, Lock, Award, FolderOpen } from 'lucide-react';
import { hasPermission } from '@/utils/authorization';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { toast } from '@/components/custom-toast';
import { useTranslation } from 'react-i18next';
import { Pagination } from '@/components/ui/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

export default function LoyaltyRules() {
  const { t } = useTranslation();
  const { auth, rules, filters: pageFilters = {} } = usePage().props as any;
  const permissions = auth?.permissions || [];

  const [searchTerm, setSearchTerm] = useState(pageFilters.search || '');
  const [selectedStatus, setSelectedStatus] = useState(pageFilters.status || '_empty_');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [formData, setFormData] = useState({
    rule_name: '',
    min_spent: '',
    max_spent: '',
    points: '',
    status: 'active',
  });
  const [formErrors, setFormErrors] = useState<any>({});

  const canCreate = hasPermission(permissions, 'create-loyalty-rules');
  const canEdit = hasPermission(permissions, 'edit-loyalty-rules');
  const canDelete = hasPermission(permissions, 'delete-loyalty-rules');
  const canToggleStatus = hasPermission(permissions, 'manage-loyalty-rules-status');
  const hasAnyAction = canToggleStatus || canEdit || canDelete;

  const resetForm = () => {
    setFormData({
      rule_name: '',
      min_spent: '',
      max_spent: '',
      points: '',
      status: 'active',
    });
    setFormErrors({});
    setFormMode('create');
    setCurrentItem(null);
  };

  const loadItemForEdit = (item: any) => {
    setFormData({
      rule_name: item.rule_name || '',
      min_spent: item.min_spent !== undefined ? String(item.min_spent) : '',
      max_spent: item.max_spent !== undefined ? String(item.max_spent) : '',
      points: item.points !== undefined ? String(item.points) : '',
      status: item.status ? 'active' : 'inactive',
    });
    setFormMode('edit');
    setCurrentItem(item);
    setFormErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const validate = (): boolean => {
    const errors: any = {};
    if (!formData.rule_name.trim()) {
      errors.rule_name = t('Rule name is required');
    } else if (formData.rule_name.trim().length > 255) {
      errors.rule_name = t('Rule name must not exceed 255 characters');
    }

    if (formData.min_spent === '' || isNaN(Number(formData.min_spent)) || Number(formData.min_spent) < 0) {
      errors.min_spent = t('Min spent must be 0 or greater');
    }

    if (formData.max_spent === '' || isNaN(Number(formData.max_spent)) || Number(formData.max_spent) < Number(formData.min_spent)) {
      errors.max_spent = t('Max spent must be greater than or equal to min spent');
    }

    if (formData.points === '' || isNaN(Number(formData.points)) || Number(formData.points) <= 0) {
      errors.points = t('Points must be greater than 0');
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const hasActiveFilters = () => {
    return selectedStatus !== '_empty_' || searchTerm !== '';
  };

  const applyFilters = (overrides: Record<string, any> = {}) => {
    router.get(route('loyalty-rules.index'), {
      page: 1,
      search: searchTerm || undefined,
      status: selectedStatus !== '_empty_' ? selectedStatus : undefined,
      per_page: pageFilters.per_page || 10,
      sort_field: pageFilters.sort_field || undefined,
      sort_direction: pageFilters.sort_direction || undefined,
      ...overrides,
    }, { preserveState: true, preserveScroll: true });
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    applyFilters();
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('_empty_');
    router.get(route('loyalty-rules.index'), { page: 1, per_page: pageFilters.per_page || 10 }, { preserveState: true, preserveScroll: true });
  };

  const handleSort = (field: string) => {
    const direction = pageFilters.sort_field === field && pageFilters.sort_direction === 'asc' ? 'desc' : 'asc';
    applyFilters({ sort_field: field, sort_direction: direction });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      rule_name: formData.rule_name,
      min_spent: parseFloat(formData.min_spent),
      max_spent: parseFloat(formData.max_spent),
      points: parseFloat(formData.points),
      status: formData.status === 'active',
    };

    if (formMode === 'create') {
      toast.loading(t('Creating loyalty rule...'));
      router.post(route('loyalty-rules.store'), payload, {
        onSuccess: (page) => {
          toast.dismiss();
          const flash = (page.props as any)?.flash;
          if (flash?.success) {
            toast.success(t(flash.success));
            resetForm();
          } else if (flash?.error) {
            toast.error(t(flash.error));
          }
        },
        onError: (errors) => {
          toast.dismiss();
          setFormErrors(errors);
          toast.error(t('Please check the form for errors'));
        },
      });
    } else {
      toast.loading(t('Updating loyalty rule...'));
      router.put(route('loyalty-rules.update', currentItem.id), payload, {
        onSuccess: (page) => {
          toast.dismiss();
          const flash = (page.props as any)?.flash;
          if (flash?.success) {
            toast.success(t(flash.success));
            resetForm();
          } else if (flash?.error) {
            toast.error(t(flash.error));
          }
        },
        onError: (errors) => {
          toast.dismiss();
          setFormErrors(errors);
          toast.error(t('Please check the form for errors'));
        },
      });
    }
  };

  const handleDeleteConfirm = () => {
    toast.loading(t('Deleting loyalty rule...'));
    router.delete(route('loyalty-rules.destroy', currentItem.id), {
      onSuccess: (page) => {
        setIsDeleteModalOpen(false);
        toast.dismiss();
        const flash = (page.props as any)?.flash;
        if (flash?.success) toast.success(t(flash.success));
        else if (flash?.error) toast.error(t(flash.error));
      },
      onError: (errors) => {
        toast.dismiss();
        toast.error(typeof errors === 'string' ? t(errors) : t('Failed to delete loyalty rule') + `: ${Object.values(errors).join(', ')}`);
      },
    });
  };

  const handleToggleStatus = (rule: any) => {
    const newStatus = rule.status ? 'inactive' : 'active';
    toast.loading(`${newStatus === 'active' ? t('Activating') : t('Deactivating')} loyalty rule...`);
    router.put(route('loyalty-rules.toggle-status', rule.id), {}, {
      onSuccess: (page) => {
        toast.dismiss();
        const flash = (page.props as any)?.flash;
        if (flash?.success) toast.success(t(flash.success));
        else if (flash?.error) toast.error(t(flash.error));
      },
      onError: (errors) => {
        toast.dismiss();
        toast.error(typeof errors === 'string' ? t(errors) : t('Failed to update loyalty rule status') + `: ${Object.values(errors).join(', ')}`);
      },
    });
  };

  const breadcrumbs = [
    { title: t('Dashboard'), href: route('dashboard') },
    { title: t('Point of Sale'), href: route('loyalty-rules.index') },
    { title: t('Loyalty Rules') },
  ];

  const SortIcon = ({ field }: { field: string }) =>
    pageFilters.sort_field === field
      ? <span>{pageFilters.sort_direction === 'asc' ? ' ↑' : ' ↓'}</span>
      : <span className="opacity-40">↕</span>;

  return (
    <PageTemplate
      title={t('Loyalty Rules')}
      description={t('Manage your loyalty rewards tiers and spending rules.')}
      url="/loyalty-rules"
      breadcrumbs={breadcrumbs}
      noPadding
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Form */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 sticky top-4">
            <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {formMode === 'create' ? t('Add New Loyalty Rule') : t('Edit Loyalty Rule')}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {formMode === 'create'
                  ? t('Fill in the details to create a new loyalty rule')
                  : t('Update the loyalty rule details below')}
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="p-4 sm:p-6 space-y-4">
              {/* Rule Name */}
              <div className="space-y-2">
                <Label required htmlFor="rule_name">{t('Rule Name')}</Label>
                <Input
                  required
                  id="rule_name"
                  type="text"
                  value={formData.rule_name}
                  onChange={(e) => setFormData({ ...formData, rule_name: e.target.value })}
                  placeholder={t('e.g. Spend $100 to $200 Tier')}
                  className={formErrors.rule_name ? 'border-red-500' : ''}
                  disabled={!canCreate && !canEdit}
                />
                {formErrors.rule_name && <p className="text-sm text-red-500">{formErrors.rule_name}</p>}
              </div>

              {/* Min Spent */}
              <div className="space-y-2">
                <Label required htmlFor="min_spent">{t('Min Spent')} ({window.appSettings.currencySettings.currencySymbol || '$'})</Label>
                <Input
                  required
                  id="min_spent"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.min_spent}
                  onChange={(e) => setFormData({ ...formData, min_spent: e.target.value })}
                  placeholder="100.00"
                  className={formErrors.min_spent ? 'border-red-500' : ''}
                  disabled={!canCreate && !canEdit}
                />
                {formErrors.min_spent && <p className="text-sm text-red-500">{formErrors.min_spent}</p>}
              </div>

              {/* Max Spent */}
              <div className="space-y-2">
                <Label required htmlFor="max_spent">{t('Max Spent')} ({window.appSettings.currencySettings.currencySymbol || '$'})</Label>
                <Input
                  required
                  id="max_spent"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.max_spent}
                  onChange={(e) => setFormData({ ...formData, max_spent: e.target.value })}
                  placeholder="200.00"
                  className={formErrors.max_spent ? 'border-red-500' : ''}
                  disabled={!canCreate && !canEdit}
                />
                {formErrors.max_spent && <p className="text-sm text-red-500">{formErrors.max_spent}</p>}
              </div>

              {/* Points */}
              <div className="space-y-2">
                <Label required htmlFor="points">{t('Points to Award')}</Label>
                <Input
                  required
                  id="points"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.points}
                  onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                  placeholder="10"
                  className={formErrors.points ? 'border-red-500' : ''}
                  disabled={!canCreate && !canEdit}
                />
                {formErrors.points && <p className="text-sm text-red-500">{formErrors.points}</p>}
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status">{t('Status')}</Label>
                <Select
                  value={formData.status}
                  onValueChange={(val) => setFormData({ ...formData, status: val })}
                  disabled={!canCreate && !canEdit}
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t('Active')}</SelectItem>
                    <SelectItem value="inactive">{t('Inactive')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Live Preview Pill */}
              <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-md p-3 text-xs text-muted-foreground">
                {t('When a customer spends between')}{' '}
                <strong className="text-foreground">
                  {window.appSettings?.formatCurrency
                    ? window.appSettings.formatCurrency(Number(formData.min_spent || 0))
                    : `$${formData.min_spent || '0'}`}
                </strong>{' '}
                {t('and')}{' '}
                <strong className="text-foreground">
                  {window.appSettings?.formatCurrency
                    ? window.appSettings.formatCurrency(Number(formData.max_spent || 0))
                    : `$${formData.max_spent || '0'}`}
                </strong>, {t('they will earn')}{' '}
                <strong className="text-primary font-bold">
                  +{formData.points || '0'} {t('Points')}
                </strong>.
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row lg:flex-col 2xl:flex-row items-stretch sm:items-center lg:items-stretch 2xl:items-center gap-2.5 pt-4 border-t border-gray-200 dark:border-gray-700">
                {(formMode === 'create' ? canCreate : canEdit) && (
                  <Button type="submit" className="w-full sm:flex-1 lg:w-full 2xl:flex-1">
                    {formMode === 'create' ? t('Add Loyalty Rule') : t('Update Loyalty Rule')}
                  </Button>
                )}
                {formMode === 'edit' && (
                  <Button type="button" variant="outline" className="w-full sm:w-auto lg:w-full 2xl:w-auto" onClick={resetForm}>
                    {t('Cancel')}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Right: Table */}
        <div className="lg:col-span-2 space-y-4">

          {/* Search and Filter */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder={t('Search loyalty rules...')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
                    className="pl-10"
                  />
                </div>
                <Button onClick={() => handleSearch()} variant="default">{t('Search')}</Button>
                {hasActiveFilters() && (
                  <Button onClick={handleResetFilters} variant="outline">
                    <X className="h-4 w-4 mr-2" />{t('Reset')}
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Select
                  value={selectedStatus}
                  onValueChange={(val) => {
                    setSelectedStatus(val);
                    applyFilters({ status: val !== '_empty_' ? val : undefined });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('All Statuses')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_empty_">{t('All Statuses')}</SelectItem>
                    <SelectItem value="active">{t('Active')}</SelectItem>
                    <SelectItem value="inactive">{t('Inactive')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            {(rules?.data || []).length > 0 ? (
              <>
                {/* Desktop table */}
                <div className="hidden lg:block overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-[#F0F0F1] dark:bg-gray-800">
                      <tr>
                        <th
                          className="px-4 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider cursor-pointer select-none"
                          onClick={() => handleSort('rule_name')}
                        >
                          <div className="flex items-center gap-1">{t('Rule Name')} <SortIcon field="rule_name" /></div>
                        </th>
                        <th
                          className="px-4 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider cursor-pointer select-none"
                          onClick={() => handleSort('min_spent')}
                        >
                          <div className="flex items-center gap-1">{t('Spend Range')} <SortIcon field="min_spent" /></div>
                        </th>
                        <th
                          className="px-4 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider cursor-pointer select-none"
                          onClick={() => handleSort('points')}
                        >
                          <div className="flex items-center gap-1">{t('Points')} <SortIcon field="points" /></div>
                        </th>
                        <th className="px-4 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider">
                          {t('Status')}
                        </th>
                        {hasAnyAction && (
                          <th className="px-4 py-3 ltr:pr-[55px] rtl:pl-[55px] ltr:text-right rtl:text-left text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider">
                            {t('Actions')}
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {(rules?.data || []).map((item: any) => (
                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          <td className="px-4 py-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{item.rule_name}</div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="text-sm text-gray-700 dark:text-gray-300 font-mono">
                              {window.appSettings?.formatCurrency
                                ? window.appSettings.formatCurrency(Number(item.min_spent))
                                : `$${Number(item.min_spent).toFixed(2)}`}
                              {' '}{t('to')}{' '}
                              {window.appSettings?.formatCurrency
                                ? window.appSettings.formatCurrency(Number(item.max_spent))
                                : `$${Number(item.max_spent).toFixed(2)}`}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className="text-xs font-medium">
                            {/* <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary ring-1 ring-inset ring-primary/20"> */}
                              {/* <Award className="h-3.5 w-3.5" /> */}
                              +{parseFloat(item.points).toFixed(2)} {t('Pts')}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${item.status
                              ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20'
                              : 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20'}`}>
                              {item.status ? t('Active') : t('Inactive')}
                            </span>
                          </td>
                          {hasAnyAction && (
                            <td className="px-4 py-4 text-end">
                              <div className="flex items-center justify-end space-x-2 rtl:space-x-reverse">
                                {canToggleStatus && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleToggleStatus(item)}
                                        className="h-8 w-8 p-0 text-gray-500"
                                      >
                                        <Lock className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>{t('Toggle Status')}</TooltipContent>
                                  </Tooltip>
                                )}
                                {canEdit && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => loadItemForEdit(item)}
                                        className="h-8 w-8 p-0 text-gray-500"
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>{t('Edit')}</TooltipContent>
                                  </Tooltip>
                                )}
                                {canDelete && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => { setCurrentItem(item); setIsDeleteModalOpen(true); }}
                                        className="h-8 w-8 p-0 text-gray-500"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>{t('Delete')}</TooltipContent>
                                  </Tooltip>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="lg:hidden space-y-4 p-4">
                  {(rules?.data || []).map((item: any) => (
                    <div key={item.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-1.5">
                          <h3 className="text-sm font-medium text-gray-900 dark:text-white">{item.rule_name}</h3>
                          <div className="text-xs text-gray-600 dark:text-gray-300 font-mono">
                            {window.appSettings?.formatCurrency
                              ? window.appSettings.formatCurrency(Number(item.min_spent))
                              : `$${Number(item.min_spent).toFixed(2)}`}
                            {' '}{t('to')}{' '}
                            {window.appSettings?.formatCurrency
                              ? window.appSettings.formatCurrency(Number(item.max_spent))
                              : `$${Number(item.max_spent).toFixed(2)}`}
                          </div>
                          <div>
                            <span className="text-xs font-medium">
                            {/* <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary"> */}
                              {/* <Award className="h-3 w-3" /> */}
                              +{parseFloat(item.points).toFixed(2)} {t('Pts')}
                            </span>
                          </div>
                          <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${item.status
                            ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20'
                            : 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20'}`}>
                            {item.status ? t('Active') : t('Inactive')}
                          </span>
                        </div>
                        {hasAnyAction && (
                          <div className="flex items-center space-x-1 ml-2 rtl:ml-0">
                            {canToggleStatus && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(item)} className="h-8 w-8 p-0 text-gray-500">
                                    <Lock className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('Toggle Status')}</TooltipContent>
                              </Tooltip>
                            )}
                            {canEdit && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="sm" onClick={() => loadItemForEdit(item)} className="h-8 w-8 p-0 text-gray-500">
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('Edit')}</TooltipContent>
                              </Tooltip>
                            )}
                            {canDelete && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="sm" onClick={() => { setCurrentItem(item); setIsDeleteModalOpen(true); }} className="h-8 w-8 p-0 text-gray-500">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('Delete')}</TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {rules?.total > (rules?.per_page || 10) && (
                  <div className="border-t border-gray-200 dark:border-gray-700">
                    <Pagination
                      from={rules?.from || 0}
                      to={rules?.to || 0}
                      total={rules?.total || 0}
                      links={rules?.links}
                      entityName={t('loyalty rules')}
                      onPageChange={(url) => {
                        const page = new URL(url).searchParams.get('page');
                        router.get(route('loyalty-rules.index'), {
                          page,
                          per_page: pageFilters.per_page || 10,
                          search: searchTerm || undefined,
                          status: selectedStatus !== '_empty_' ? selectedStatus : undefined,
                          sort_field: pageFilters.sort_field || undefined,
                          sort_direction: pageFilters.sort_direction || undefined,
                        }, { preserveState: true, preserveScroll: true });
                      }}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="p-12 text-center">
                <div className="mx-auto w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                  <FolderOpen className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  {t('No loyalty rules found')}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
                  {hasActiveFilters()
                    ? t('No loyalty rules match your search criteria. Try adjusting your filters.')
                    : t('Create loyalty rules to reward customers on their spending tiers.')}
                </p>
                {!hasActiveFilters() && canCreate && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {t('Use the form on the left to add your first loyalty rule.')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <CrudDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        itemName={currentItem?.rule_name || ''}
        entityName={t('Loyalty Rule')}
      />
    </PageTemplate>
  );
}
