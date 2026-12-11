import { useState, useEffect, useRef } from 'react';
import { PageTemplate } from '@/components/page-template';
import { usePage, router } from '@inertiajs/react';
import { Plus, Boxes, CheckCircle, Clock, AlertTriangle, Calendar } from 'lucide-react';
import { hasPermission } from '@/utils/authorization';
import { CrudTable } from '@/components/CrudTable';
import { CrudFormModal } from '@/components/CrudFormModal';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { Dialog } from '@/components/ui/dialog';
import ViewPopup from './view';
import { toast } from '@/components/custom-toast';
import { useTranslation } from 'react-i18next';
import { Pagination } from '@/components/ui/pagination';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Input } from '@/components/ui/input';

// Summary Cards Component
const SummaryCards = ({ statusCounts, totalAssets, t }: { statusCounts: any, totalAssets: number, t: any }) => {
  const cards = [
    {
      title: t('Total Assets'),
      value: totalAssets || 0,
      icon: Boxes,
      description: t('All time assets'),
      iconColor: 'text-blue-600 dark:text-blue-400',
      iconBg: 'bg-blue-50 dark:bg-blue-700/20',
      cardBg: 'bg-blue-50 dark:bg-blue-700/20'
    },
    {
      title: t('Working'),
      value: statusCounts?.working || 0,
      icon: CheckCircle,
      description: totalAssets > 0
        ? `${(((statusCounts?.working || 0) / totalAssets) * 100).toFixed(1)}% ${t('of total')}`
        : `0% ${t('of total')}`,
      iconColor: 'text-green-600 dark:text-green-400',
      iconBg: 'bg-green-50 dark:bg-green-700/20',
      cardBg: 'bg-green-50 dark:bg-green-700/20'
    },
    {
      title: t('In Repair'),
      value: statusCounts?.in_repair || 0,
      icon: Clock,
      description: totalAssets > 0
        ? `${(((statusCounts?.in_repair || 0) / totalAssets) * 100).toFixed(1)}% ${t('of total')}`
        : `0% ${t('of total')}`,
      iconColor: 'text-yellow-600 dark:text-yellow-400',
      iconBg: 'bg-yellow-50 dark:bg-yellow-700/20',
      cardBg: 'bg-yellow-50 dark:bg-yellow-700/20'
    },
    {
      title: t('Damaged'),
      value: statusCounts?.damaged || 0,
      icon: AlertTriangle,
      description: totalAssets > 0
        ? `${(((statusCounts?.damaged || 0) / totalAssets) * 100).toFixed(1)}% ${t('of total')}`
        : `0% ${t('of total')}`,
      iconColor: 'text-red-600 dark:text-red-400',
      iconBg: 'bg-red-50 dark:bg-red-700/20',
      cardBg: 'bg-red-50 dark:bg-red-700/20'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, index) => {
        const IconComponent = card.icon;
        return (
          <div key={index} className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-20 h-20 ${card.cardBg} rounded-bl-full rtl:left-0 rtl:right-auto rtl:rounded-bl-none rtl:rounded-br-full`}></div>
            <div className="p-4 relative">
              <div className="flex items-start justify-between mb-3">
                <div className="text-left">
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize tracking-wide mb-1">{card.title}</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{card.value.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{card.description}</p>
                </div>
                <div className={`relative z-10 p-2.5 ${card.iconBg} rounded-xl mt-0.5`}>
                  <IconComponent className={`h-5 w-5 ${card.iconColor}`} />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default function Assets() {
  const { t } = useTranslation();
  const { auth, assets, categories, branches, statusCounts, kpiCounts, totalAssets, filters: pageFilters = {} } = usePage().props as any;
  const permissions = auth?.permissions || [];
  const canView = hasPermission(permissions, 'view-assets') || hasPermission(permissions, 'manage-assets');
  const canEdit = hasPermission(permissions, 'edit-assets');
  const canDelete = hasPermission(permissions, 'delete-assets');

  const [searchTerm, setSearchTerm] = useState(pageFilters.search || '');
  const [activeStatusTab, setActiveStatusTab] = useState(pageFilters.status || 'all');
  const [branchFilter, setBranchFilter] = useState(pageFilters.branch_id || 'all');
  const [categoryFilter, setCategoryFilter] = useState(pageFilters.asset_category_id || 'all');
  const [dateFromFilter, setDateFromFilter] = useState(pageFilters.purchase_date_from || '');
  const [dateToFilter, setDateToFilter] = useState(pageFilters.purchase_date_to || '');

  const [filterValues, setFilterValues] = useState<Record<string, any>>({
    status: pageFilters.status || 'all',
    branch_id: pageFilters.branch_id || 'all',
    asset_category_id: pageFilters.asset_category_id || 'all',
    purchase_date_from: pageFilters.purchase_date_from || '',
    purchase_date_to: pageFilters.purchase_date_to || '',
  });

  const [sortField, setSortField] = useState(pageFilters.sort_field || 'created_at');
  const [sortDirection, setSortDirection] = useState(pageFilters.sort_direction || 'desc');

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');

  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
  }, []);

  const hasActiveFilters = () => {
    return (
      searchTerm !== '' ||
      activeStatusTab !== 'all' ||
      branchFilter !== 'all' ||
      categoryFilter !== 'all' ||
      dateFromFilter !== '' ||
      dateToFilter !== ''
    );
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    applyFilters();
  };

  const applyFilters = (overrides: Record<string, any> = {}) => {
    const params: any = {
      page: 1,
      search: searchTerm || undefined,
      status: activeStatusTab !== 'all' ? activeStatusTab : undefined,
      branch_id: branchFilter !== 'all' ? branchFilter : undefined,
      asset_category_id: categoryFilter !== 'all' ? categoryFilter : undefined,
      purchase_date_from: dateFromFilter || undefined,
      purchase_date_to: dateToFilter || undefined,
      per_page: pageFilters.per_page || 10,
      sort_field: sortField || undefined,
      sort_direction: sortDirection || undefined,
      ...overrides,
    };
    router.get(route('assets.index'), params, { preserveState: true, preserveScroll: true });
  };

  const handleStatusTabChange = (status: string) => {
    setActiveStatusTab(status);
    applyFilters({ status: status !== 'all' ? status : undefined });
  };

  const handleFilterChange = (name: string, value: any) => {
    setFilterValues((prev) => ({ ...prev, [name]: value }));
    if (name === 'branch_id') {
      setBranchFilter(value);
      applyFilters({ branch_id: value !== 'all' ? value : undefined });
    } else if (name === 'asset_category_id') {
      setCategoryFilter(value);
      applyFilters({ asset_category_id: value !== 'all' ? value : undefined });
    } else if (name === 'purchase_date_from') {
      setDateFromFilter(value);
      applyFilters({ purchase_date_from: value || undefined });
    } else if (name === 'purchase_date_to') {
      setDateToFilter(value);
      applyFilters({ purchase_date_to: value || undefined });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setActiveStatusTab('all');
    setBranchFilter('all');
    setCategoryFilter('all');
    setDateFromFilter('');
    setDateToFilter('');
    setSortField('created_at');
    setSortDirection('desc');
    setFilterValues({
      status: 'all',
      branch_id: 'all',
      asset_category_id: 'all',
      purchase_date_from: '',
      purchase_date_to: '',
    });
    router.get(route('assets.index'), {}, { preserveState: false, preserveScroll: false });
  };

  const handleSort = (field: string) => {
    const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortField(field);
    setSortDirection(newDirection);
    applyFilters({ sort_field: field, sort_direction: newDirection });
  };

  const handleAction = (action: string, item: any) => {
    setCurrentItem(item);
    switch (action) {
      case 'view':
        setIsViewModalOpen(true);
        break;
      case 'edit':
        setFormMode('edit');
        setIsFormModalOpen(true);
        break;
      case 'delete':
        setIsDeleteModalOpen(true);
        break;
    }
  };

  const handleAddNew = () => {
    setCurrentItem(null);
    setFormMode('create');
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = (formData: any) => {
    // Validate that warranty expiry is not earlier than purchase date
    if (formData.purchase_date && formData.warranty_expiry) {
      const pDate = new Date(formData.purchase_date);
      const wDate = new Date(formData.warranty_expiry);
      if (wDate < pDate) {
        toast.error(t('The warranty expiry date must be greater than or equal to the purchase date.'));
        return;
      }
    }

    if (formMode === 'create') {
      toast.loading(t('Creating asset...'));
      router.post(route('assets.store'), formData, {
        onSuccess: (page) => {
          setIsFormModalOpen(false);
          toast.dismiss();
          const flash = page.props.flash as any;
          if (flash?.success) toast.success(t(flash.success));
          else if (flash?.error) toast.error(t(flash.error));
        },
        onError: (errors) => {
          toast.dismiss();
          if (typeof errors === 'string') toast.error(t(errors));
          else toast.error(t('Failed to create asset') + `: ${Object.values(errors).join(', ')}`);
        },
      });
    } else if (formMode === 'edit') {
      toast.loading(t('Updating asset...'));
      router.put(route('assets.update', currentItem.id), formData, {
        onSuccess: (page) => {
          setIsFormModalOpen(false);
          toast.dismiss();
          const flash = page.props.flash as any;
          if (flash?.success) toast.success(t(flash.success));
          else if (flash?.error) toast.error(t(flash.error));
        },
        onError: (errors) => {
          toast.dismiss();
          if (typeof errors === 'string') toast.error(t(errors));
          else toast.error(t('Failed to update asset') + `: ${Object.values(errors).join(', ')}`);
        },
      });
    }
  };

  const handleDeleteConfirm = () => {
    toast.loading(t('Deleting asset...'));
    router.delete(route('assets.destroy', currentItem.id), {
      onSuccess: (page) => {
        setIsDeleteModalOpen(false);
        toast.dismiss();
        const flash = page.props.flash as any;
        if (flash?.success) toast.success(t(flash.success));
        else if (flash?.error) toast.error(t(flash.error));
      },
      onError: (errors) => {
        toast.dismiss();
        if (typeof errors === 'string') toast.error(t(errors));
        else toast.error(t('Failed to delete asset') + `: ${Object.values(errors).join(', ')}`);
      },
    });
  };

  const pageActions = [];
  if (hasPermission(permissions, 'create-assets')) {
    pageActions.push({
      label: t('Add Asset'),
      icon: <Plus className="h-4 w-4" />,
      variant: 'default',
      onClick: () => handleAddNew(),
    });
  }

  const breadcrumbs = [
    { title: t('Dashboard'), href: route('dashboard') },
    { title: t('Asset Management'), href: route('assets.index') },
    { title: t('Assets') },
  ];

  const filterOptions = [
    {
      name: 'branch_id',
      label: t('Branch'),
      type: 'select',
      value: branchFilter,
      onChange: (value: any) => handleFilterChange('branch_id', value),
      options: [
        { value: 'all', label: t('All Branches') },
        ...(branches?.map((branch: any) => ({
          value: branch.id.toString(),
          label: branch.name,
        })) || []),
      ],
    },
    {
      name: 'asset_category_id',
      label: t('Category'),
      type: 'select',
      value: categoryFilter,
      onChange: (value: any) => handleFilterChange('asset_category_id', value),
      options: [
        { value: 'all', label: t('All Categories') },
        ...(categories?.map((cat: any) => ({
          value: cat.id.toString(),
          label: cat.name,
        })) || []),
      ],
    },
    {
      name: 'purchase_date_from',
      label: t('Purchase Date From'),
      type: 'date',
      value: dateFromFilter,
      onChange: (value: any) => handleFilterChange('purchase_date_from', value),
    },
    {
      name: 'purchase_date_to',
      label: t('Purchase Date To'),
      type: 'date',
      value: dateToFilter,
      onChange: (value: any) => handleFilterChange('purchase_date_to', value),
    },
  ];

  // Status tabs configuration
  const statusTabs = [
    { key: 'all', label: t('All Assets'), count: statusCounts?.total ?? (assets?.total || totalAssets || 0), icon: Boxes },
    { key: 'working', label: t('Working'), count: statusCounts?.working || 0, icon: CheckCircle },
    { key: 'in_repair', label: t('In Repair'), count: statusCounts?.in_repair || 0, icon: Clock },
    { key: 'damaged', label: t('Damaged'), count: statusCounts?.damaged || 0, icon: AlertTriangle },
  ];

  const columns = [
    {
      key: 'name',
      label: t('Asset Name'),
      sortable: true,
      render: (value: string, row: any) => {
        const imageUrl = row.image
          ? (row.image.startsWith('http') ? row.image : `${window.appSettings?.baseUrl || window.location.origin}${row.image.startsWith('/') ? '' : '/'}${row.image}`)
          : `${window.appSettings?.imageUrl || ''}/images/default/image-not-found.jpg`;

        return (
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={imageUrl}
              alt={value}
              className="w-10 h-10 object-cover rounded-lg shrink-0 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
              onError={(e: any) => {
                e.target.src = `${window.appSettings?.imageUrl || ''}/images/default/image-not-found.jpg`;
              }}
            />
            <div className="flex flex-col items-start gap-0.5 min-w-0 max-w-[180px] sm:max-w-[240px] md:max-w-[300px]">
              {canView ? (
                <button
                  onClick={() => handleAction('view', row)}
                  title={value}
                  className="text-blue-600 dark:text-blue-400 hover:text-primary dark:hover:text-primary font-medium text-left leading-snug truncate w-full block"
                >
                  {value}
                </button>
              ) : (
                <span
                  title={value}
                  className="font-medium text-gray-900 dark:text-white text-left leading-snug truncate w-full block"
                >
                  {value}
                </span>
              )}
              {row.branch?.name ? (
                <span
                  className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 truncate w-full"
                  title={row.branch.name}
                >
                  {row.branch.name}
                </span>
              ) : null}
            </div>
          </div>
        );
      },
    },
    {
      key: 'category',
      label: t('Category'),
      render: (_: any, row: any) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {row.category?.name || '-'}
        </span>
      ),
    },
    {
      key: 'purchase_price',
      label: t('Purchase Price'),
      sortable: true,
      render: (value: number) => (
        <span className="font-mono text-sm">
          {value != null ? window.appSettings.formatCurrency(value) : '-'}
        </span>
      ),
    },
    {
      key: 'purchase_date',
      label: t('Purchase Date'),
      sortable: true,
      render: (value: string) => {
        if (!value) return <span className="text-gray-400">-</span>;
        const formattedDate = window.appSettings?.formatDateTime
          ? window.appSettings.formatDateTime(value, false)
          : new Date(value).toLocaleDateString();
        return (
          <div className="flex items-center gap-1.5 whitespace-nowrap text-gray-500 text-sm">
            <Calendar className="h-4 w-4 shrink-0 text-gray-400" />
            <span>{formattedDate}</span>
          </div>
        );
      },
    },
    {
      key: 'status',
      label: t('Status'),
      sortable: true,
      render: (value: string) => {
        const statusMap: Record<string, { label: string; class: string }> = {
          working: { label: t('Working'), class: 'bg-green-50 text-green-700 ring-green-600/20' },
          in_repair: { label: t('In Repair'), class: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20' },
          damaged: { label: t('Damaged'), class: 'bg-red-50 text-red-700 ring-red-600/20' },
        };
        const current = statusMap[value] || { label: value, class: 'bg-gray-50 text-gray-700 ring-gray-600/20' };
        return (
          <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${current.class}`}>
            {current.label}
          </span>
        );
      },
    },
  ];

  const actions = [
    ...(canView ? [{ label: t('View'), icon: 'Eye', action: 'view', className: 'text-blue-500', requiredPermission: 'view-assets' }] : []),
    ...(canEdit ? [{ label: t('Edit'), icon: 'Edit', action: 'edit', className: 'text-amber-500', requiredPermission: 'edit-assets' }] : []),
    ...(canDelete ? [{ label: t('Delete'), icon: 'Trash2', action: 'delete', className: 'text-red-500', requiredPermission: 'delete-assets' }] : []),
  ];

  return (
    <PageTemplate
      title={t('Assets')}
      url="/assets"
      actions={pageActions}
      breadcrumbs={breadcrumbs}
      noPadding
      description={t('Track and manage physical assets, equipment, and hardware.')}
    >
      {/* Summary Cards */}
      <SummaryCards statusCounts={kpiCounts || statusCounts} totalAssets={totalAssets} t={t} />

      {/* Search and Filter */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow mb-4 border">
        <SearchAndFilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          filters={filterOptions}
          hasActiveFilters={hasActiveFilters}
          activeFilterCount={() => {
            return (
              Object.values(filterValues).filter((v) => v && v !== '' && v !== 'all').length +
              (searchTerm ? 1 : 0) +
              (activeStatusTab !== 'all' ? 1 : 0)
            );
          }}
          onResetFilters={handleResetFilters}
        />
        <div className="border-t border-gray-200 dark:border-gray-700 mb-1"></div>

        {/* Status Tabs */}
        <div className="bg-white dark:bg-gray-900 ml-2 mr-2">
          <div className="flex space-x-0 overflow-x-auto">
            {statusTabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <div key={tab.key} className="relative">
                  <button
                    onClick={() => handleStatusTabChange(tab.key)}
                    className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors clickable ${
                      activeStatusTab === tab.key ? 'text-primary' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <IconComponent className="h-4 w-4" />
                    <span>{tab.label}</span>
                    <span
                      className={`inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full ${
                        activeStatusTab === tab.key ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                  {activeStatusTab === tab.key && (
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

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow overflow-hidden">
        <CrudTable
          columns={columns}
          actions={actions}
          data={assets?.data || []}
          from={assets?.from || 1}
          onAction={handleAction}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
          permissions={permissions}
          entityPermissions={{
            view: 'view-assets',
            create: 'create-assets',
            edit: 'edit-assets',
            delete: 'delete-assets',
          }}
        />

        <Pagination
          from={assets?.from || 0}
          to={assets?.to || 0}
          total={assets?.total || 0}
          links={assets?.links || []}
          entityName={t('assets')}
          onPageChange={(url) => {
            if (url) {
              const urlObj = new URL(url, window.location.origin);
              if (pageFilters.per_page) urlObj.searchParams.set('per_page', pageFilters.per_page.toString());
              if (searchTerm) urlObj.searchParams.set('search', searchTerm);
              if (activeStatusTab !== 'all') urlObj.searchParams.set('status', activeStatusTab);
              if (branchFilter && branchFilter !== 'all') urlObj.searchParams.set('branch_id', branchFilter);
              if (categoryFilter && categoryFilter !== 'all') urlObj.searchParams.set('asset_category_id', categoryFilter);
              if (dateFromFilter) urlObj.searchParams.set('purchase_date_from', dateFromFilter);
              if (dateToFilter) urlObj.searchParams.set('purchase_date_to', dateToFilter);
              if (sortField) {
                urlObj.searchParams.set('sort_field', sortField);
                urlObj.searchParams.set('sort_direction', sortDirection);
              }
              router.get(urlObj.toString(), {}, { preserveState: true, preserveScroll: true });
            }
          }}
          currentPerPage={pageFilters.per_page?.toString() || '10'}
          onPerPageChange={(value) => {
            const params: any = { page: 1, per_page: parseInt(value) };
            if (searchTerm) params.search = searchTerm;
            if (activeStatusTab !== 'all') params.status = activeStatusTab;
            if (branchFilter && branchFilter !== 'all') params.branch_id = branchFilter;
            if (categoryFilter && categoryFilter !== 'all') params.asset_category_id = categoryFilter;
            if (dateFromFilter) params.purchase_date_from = dateFromFilter;
            if (dateToFilter) params.purchase_date_to = dateToFilter;
            if (sortField) {
              params.sort_field = sortField;
              params.sort_direction = sortDirection;
            }
            router.get(route('assets.index'), params, { preserveState: true, preserveScroll: true });
          }}
        />
      </div>

      {/* View Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        {currentItem && <ViewPopup record={currentItem} />}
      </Dialog>

      {/* Form Modal (Add/Edit) */}
      <CrudFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        formConfig={{
          fields: [
            {
              name: 'name',
              label: t('Asset Name'),
              type: 'text',
              required: true,
              placeholder: t('e.g., Epson TM-T88VI Receipt Printer'),
            },
            {
              name: 'image',
              label: t('Image'),
              type: 'media-picker',
            },
            {
              name: 'asset_category_id',
              label: t('Category'),
              type: 'select',
              searchable: true,
              required: true,
              options: (categories || []).map((cat: any) => ({
                value: cat.id,
                label: cat.name,
              })),
            },
            {
              name: 'branch_id',
              label: t('Assigned Branch'),
              type: 'select',
              searchable: true,
              required: true,
              options: (branches || []).map((branch: any) => ({
                value: branch.id,
                label: branch.name,
              })),
            },
            {
              name: 'serial_number',
              label: t('Serial / Tag Number'),
              type: 'text',
              placeholder: t('e.g., EPS-982312'),
            },
            {
              name: 'purchase_price',
              label: t('Purchase Price'),
              type: 'number',
              step: '0.01',
              min: '0',
              placeholder: '0.00',
            },
            {
              name: 'purchase_date',
              label: t('Purchase Date'),
              type: 'date',
            },
            {
              name: 'warranty_expiry',
              label: t('Warranty Expiry Date'),
              type: 'custom',
              render: (field: any, formData: any, onChange: any, mode: any) => {
                const dateValue = formData[field.name]
                  ? (typeof formData[field.name] === 'string' && formData[field.name].includes('T')
                    ? formData[field.name].split('T')[0]
                    : formData[field.name])
                  : '';
                const purchaseDateValue = formData.purchase_date
                  ? (typeof formData.purchase_date === 'string' && formData.purchase_date.includes('T')
                    ? formData.purchase_date.split('T')[0]
                    : formData.purchase_date)
                  : undefined;
                return (
                  <Input
                    id={field.name}
                    name={field.name}
                    type="date"
                    min={purchaseDateValue}
                    placeholder={field.placeholder}
                    value={dateValue}
                    onChange={(e) => onChange(field.name, e.target.value)}
                    disabled={mode === 'view'}
                  />
                );
              },
            },
            {
              name: 'status',
              label: t('Condition / Status'),
              type: 'select',
              required: true,
              options: [
                { value: 'working', label: t('Working') },
                { value: 'in_repair', label: t('In Repair') },
                { value: 'damaged', label: t('Damaged') },
              ],
              defaultValue: 'working',
            },
            {
              name: 'description',
              label: t('Description'),
              type: 'textarea',
              placeholder: t('Enter any notes or description for this asset'),
            },
          ],
          modalSize: 'xl',
        }}
        initialData={currentItem}
        title={formMode === 'create' ? t('Add New Asset') : t('Edit Asset')}
        mode={formMode}
      />

      {/* Delete Confirmation Modal */}
      <CrudDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        itemName={currentItem?.name || ''}
        entityName="asset"
      />
    </PageTemplate>
  );
}

