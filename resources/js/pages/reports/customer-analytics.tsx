import { useState } from 'react';
import { PageTemplate } from '@/components/page-template';
import { usePage, router } from '@inertiajs/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from 'react-i18next';
import { useLayout } from '@/contexts/LayoutContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Users, UserPlus, TrendingUp, ShoppingCart, Download } from 'lucide-react';
import { hasPermission } from '@/utils/authorization';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function CustomerAnalytics() {
  const { t } = useTranslation();
  const { position } = useLayout();
  const isRtl = position === 'right';
  const { filters, summary, topCustomers, customerAcquisition, auth } = usePage().props as any;
  const permissions = auth?.permissions || [];
  const getInitials = useInitials();
  
  const [dateFrom, setDateFrom] = useState(filters.date_from);
  const [dateTo, setDateTo] = useState(filters.date_to);
  const [chartView, setChartView] = useState(filters.chart_view || 'daily');

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(window.location.pathname, {
      date_from: dateFrom,
      date_to: dateTo,
      chart_view: chartView,
    });
  };

  const handleChartViewChange = (view: string) => {
    setChartView(view);
    router.get(window.location.pathname, {
      date_from: dateFrom,
      date_to: dateTo,
      chart_view: view,
    });
  };

  const breadcrumbs = [
    { title: t('Dashboard'), href: route('dashboard') },
    { title: t('Reports'), href: '#' },
    { title: t('Customer Report') }
  ];

  const handleExport = () => {
    const params = new URLSearchParams({
      date_from: dateFrom,
      date_to: dateTo,
    });
    window.location.href = `${route('reports.customer-analytics.export')}?${params.toString()}`;
  };



  return (
    <PageTemplate 
      title={t("Customer Report")} 
      breadcrumbs={breadcrumbs} 
      noPadding
      actions={hasPermission(permissions, 'export-reports') ? [
        {
          label: t('Export'),
          icon: <Download className="h-4 w-4" />,
          onClick: handleExport
        }
      ] : []}
      description={t('Customer acquisition and revenue analytics.')}
    >

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 overflow-hidden relative">
          <div className="absolute top-0 ltr:right-0 rtl:left-0 w-20 h-20 bg-blue-50 dark:bg-blue-700/20 ltr:rounded-bl-full rtl:rounded-br-full rtl:left-0 rtl:right-auto rtl:rounded-bl-none rtl:rounded-br-full"></div>
          <div className="p-4 relative">
            <div className="flex items-start justify-between mb-3">
              <div className="text-start">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize tracking-wide mb-1">{t('Total Customers')}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{summary.total_customers}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t('All time customers')}</p>
              </div>
              <div className="relative z-10 p-2.5 bg-blue-50 dark:bg-blue-700/20 rounded-xl mt-0.5">
                <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 overflow-hidden relative">
          <div className="absolute top-0 ltr:right-0 rtl:left-0 w-20 h-20 bg-green-50 dark:bg-green-700/20 ltr:rounded-bl-full rtl:rounded-br-full rtl:left-0 rtl:right-auto rtl:rounded-bl-none rtl:rounded-br-full"></div>
          <div className="p-4 relative">
            <div className="flex items-start justify-between mb-3">
              <div className="text-start">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize tracking-wide mb-1">{t('New Customers')}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{summary.new_customers}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t('New in selected period')}</p>
              </div>
              <div className="relative z-10 p-2.5 bg-green-50 dark:bg-green-700/20 rounded-xl mt-0.5">
                <UserPlus className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 overflow-hidden relative">
          <div className="absolute top-0 ltr:right-0 rtl:left-0 w-20 h-20 bg-purple-50 dark:bg-purple-700/20 ltr:rounded-bl-full rtl:rounded-br-full rtl:left-0 rtl:right-auto rtl:rounded-bl-none rtl:rounded-br-full"></div>
          <div className="p-4 relative">
            <div className="flex items-start justify-between mb-3">
              <div className="text-start">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize tracking-wide mb-1">{t('Repeat Customers')}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{summary.repeat_customers || 0}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t('Returning customers')}</p>
              </div>
              <div className="relative z-10 p-2.5 bg-purple-50 dark:bg-purple-700/20 rounded-xl mt-0.5">
                <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Filters */}
      <Card className="mb-6 p-4">
        <form onSubmit={handleFilterSubmit} className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex-1 w-full">
            <Label htmlFor="date_from" className="text-start block mb-1.5">{t('From Date')}</Label>
            <Input
              id="date_from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="flex-1 w-full">
            <Label htmlFor="date_to" className="text-start block mb-1.5">{t('To Date')}</Label>
            <Input
              id="date_to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full"
            />
          </div>
          <Button type="submit" disabled={router.processing} className="w-full sm:w-auto shrink-0">
            {t('Apply Filters')}
          </Button>
        </form>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 mb-6">
        {/* Customer Acquisition Trend */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-start">{t('Customer Acquisition Trend')}</h3>
            <div className="flex gap-2">
              <Button
                variant={chartView === 'daily' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleChartViewChange('daily')}
              >
                {t('Daily')}
              </Button>
              <Button
                variant={chartView === 'monthly' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleChartViewChange('monthly')}
              >
                {t('Monthly')}
              </Button>
            </div>
          </div>
          {customerAcquisition && customerAcquisition.length > 0 ? (
            <div className="w-full h-[300px]" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart 
                  data={customerAcquisition}
                  margin={{
                    top: 10,
                    right: isRtl ? 25 : 15,
                    left: isRtl ? 15 : 25,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/40" />
                  <XAxis 
                    dataKey="date" 
                    reversed={isRtl}
                    tick={{ fontSize: 12, fill: 'currentColor' }}
                    className="text-muted-foreground"
                    interval={customerAcquisition?.length > 10 ? Math.ceil(customerAcquisition.length / 8) : 0}
                    tickFormatter={(value) => {
                      if (!value) return '';
                      if (chartView === 'monthly') {
                        return value; // Show as 2025-01
                      }
                      return value; // Show as 2025-01-15
                    }}
                  />
                  <YAxis 
                    orientation={isRtl ? 'right' : 'left'}
                    tick={{ fontSize: 12, fill: 'currentColor' }}
                    className="text-muted-foreground"
                    allowDecimals={false}
                    tickFormatter={(value) => {
                      if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                      if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
                      return `${value}`;
                    }}
                  />
                  <Tooltip 
                    contentStyle={{
                      direction: isRtl ? 'rtl' : 'ltr',
                      textAlign: isRtl ? 'right' : 'left',
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px',
                      color: 'hsl(var(--card-foreground))',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      fontSize: '12px',
                    }}
                    itemStyle={{
                      direction: isRtl ? 'rtl' : 'ltr',
                      textAlign: isRtl ? 'right' : 'left',
                    }}
                    labelStyle={{
                      direction: isRtl ? 'rtl' : 'ltr',
                      textAlign: isRtl ? 'right' : 'left',
                      fontWeight: 600,
                      marginBottom: '4px',
                      color: 'hsl(var(--card-foreground))',
                    }}
                    formatter={(value) => [Number(value).toLocaleString(), t('New Customers')]}
                    labelFormatter={(value) => {
                      if (!value) return '';
                      return value; // Show raw date format
                    }}
                  />
                  <Legend 
                    align={isRtl ? 'right' : 'left'}
                    verticalAlign="top"
                    wrapperStyle={{
                      direction: isRtl ? 'rtl' : 'ltr',
                      paddingBottom: '12px',
                      fontSize: '12px',
                    }}
                    formatter={() => (
                      <span className="text-xs font-medium text-muted-foreground mx-1">
                        {t('New Customers')}
                      </span>
                    )}
                  />
                  <Line 
                    name={t('New Customers')}
                    type="monotone" 
                    dataKey="new_customers" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    dot={{ fill: '#8884d8', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#8884d8' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              <p className="text-sm">{t('No data available')}</p>
            </div>
          )}
        </Card>
      </div>

      {/* Top Customers Table */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-start">{t('Top Customers by Revenue')}</h3>
        <div className="max-h-115 overflow-auto border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-start">{t('Customer')}</TableHead>
                <TableHead className="text-start">{t('Phone')}</TableHead>
                <TableHead className="text-start">{t('Total Orders')}</TableHead>
                <TableHead className="text-start">{t('Total Spent')}</TableHead>
                <TableHead className="text-start">{t('Avg Order Value')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topCustomers && topCustomers.length > 0 ? (
                topCustomers.map((customer: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell className="text-start text-sm font-medium text-gray-900">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarFallback>{getInitials(customer.name)}</AvatarFallback>
                        </Avatar>
                        <div className="text-start">
                          <div className="font-medium text-gray-900 dark:text-gray-100">{customer.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{customer.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-start text-sm text-gray-500">
                      {customer.phone || '-'}
                    </TableCell>
                    <TableCell className="text-start text-sm text-gray-500">
                      {customer.total_orders}
                    </TableCell>
                    <TableCell className="text-start font-mono text-sm text-gray-500">
                      {window.appSettings?.formatCurrency(customer.total_spent) || `$${customer.total_spent.toLocaleString()}`}
                    </TableCell>
                    <TableCell className="text-start font-mono text-sm text-gray-500">
                      {window.appSettings?.formatCurrency(customer.avg_order_value) || `$${customer.avg_order_value.toLocaleString()}`}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500">
                    {t('No customers found')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </PageTemplate>
  );
}