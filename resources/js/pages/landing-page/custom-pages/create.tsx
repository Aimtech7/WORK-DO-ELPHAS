import React, { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Code, Eye, FileCode } from 'lucide-react';
import { PageTemplate } from '@/components/page-template';
import { toast } from '@/components/custom-toast';
import { useTranslation } from 'react-i18next';
import { Toaster } from '@/components/ui/toaster';

export const SAMPLE_PAGE_CONTENT = `<div class="container mx-auto px-4 py-8">
  <h1 class="text-4xl font-bold mb-4">About US</h1>
  <p class="text-lg mb-6">Welcome to POS SaaS. We provide the best products at the most affordable prices.</p>

  <h2 class="text-2xl font-semibold mt-8 mb-4">Our Services</h2>
  <ul class="list-disc pl-6 mb-6">
    <li>Fast Delivery</li>
    <li>24/7 Support</li>
    <li>High Quality Products</li>
  </ul>

  <div class="bg-gray-100 p-6 rounded-lg mt-8">
    <h3 class="text-xl font-medium mb-2">Contact Us</h3>
    <p>If you have any questions, feel free to reach out to our support team.</p>
  </div>
</div>`;

export default function CreateCustomPage() {
  const { t } = useTranslation();
  const { globalSettings } = usePage().props as any;

  const [contentError, setContentError] = useState('');
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('code');

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    meta_title: '',
    meta_description: '',
    is_active: true,
    sort_order: 0
  });

  const handleInsertSample = () => {
    setFormData(prev => ({
      ...prev,
      content: SAMPLE_PAGE_CONTENT
    }));
    setContentError('');
    toast.success(t('Sample HTML inserted successfully!'));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.content || formData.content.trim() === '') {
      setContentError(t('Content field is required'));
      setActiveTab('code');
      return;
    }
    setContentError('');

    if (!globalSettings?.is_demo) {
      toast.loading(t('Creating page...'));
    }

    router.post(route('landing-page.custom-pages.store'), formData, {
      onSuccess: (page) => {
        if (!globalSettings?.is_demo) {
          toast.dismiss();
        }
        if (page.props.flash?.success) {
          toast.success(t(page.props.flash.success));
        } else if (page.props.flash?.error) {
          toast.error(t(page.props.flash.error));
        }
      },
      onError: (errors) => {
        if (!globalSettings?.is_demo) {
          toast.dismiss();
        }
        if (typeof errors === 'object' && errors !== null) {
          Object.values(errors).flat().forEach((error) => toast.error(t(error as string)));
        } else if (typeof errors === 'string') {
          toast.error(t(errors));
        } else {
          toast.error(t('Failed to create page'));
        }
      }
    });
  };

  return (
    <PageTemplate
      title={t('Create Custom Page')}
      url="/custom-pages/create"
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Landing Page'), href: route('landing-page') },
        { title: t('Custom Pages'), href: route('landing-page.custom-pages.index') },
        { title: t('Create') }
      ]}
      actions={[
        {
          label: t('Back'),
          icon: <ArrowLeft className="h-4 w-4" />,
          variant: 'outline',
          onClick: () => router.get(route('landing-page.custom-pages.index'))
        }
      ]}
      description={t('Create a new custom page for your landing site.')}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('Page Information')}</CardTitle>
          <CardDescription>{t('Create a new custom page for your landing site')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium">
                {t('Page Title')} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder={t('e.g., About Us, Privacy Policy')}
                required
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                {t('The title will be used to automatically generate the URL slug')}
              </p>
            </div>

            {/* Page Content Section */}
            <div className="space-y-2">
              <Label htmlFor="content" className="text-sm font-medium">
                {t('Page Content')} <span className="text-red-500">*</span>
              </Label>
              <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4 space-y-4">
                <Tabs value={activeTab} onValueChange={(val: any) => setActiveTab(val)} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-gray-100 dark:bg-gray-800 p-1">
                    <TabsTrigger value="code" className="gap-2 text-xs sm:text-sm font-medium cursor-pointer">
                      <Code className="h-4 w-4" />
                      {t('HTML Source')}
                    </TabsTrigger>
                    <TabsTrigger value="preview" className="gap-2 text-xs sm:text-sm font-medium cursor-pointer">
                      <Eye className="h-4 w-4" />
                      {t('Preview')}
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="code" className="space-y-4 mt-4 focus-visible:ring-0">
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleInsertSample}
                        className="gap-2 text-xs font-normal border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                      >
                        <FileCode className="h-4 w-4" />
                        {t('Insert Sample HTML')}
                      </Button>
                    </div>

                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => {
                        setFormData({ ...formData, content: e.target.value });
                        if (e.target.value.trim() !== '') setContentError('');
                      }}
                      placeholder={t('Write your HTML content here...')}
                      rows={16}
                      className="w-full font-mono text-xs sm:text-sm leading-relaxed p-4 border border-gray-200 dark:border-gray-800 rounded-md focus-visible:ring-1"
                      spellCheck={false}
                    />

                    {contentError && <p className="text-xs text-red-500 font-medium">{contentError}</p>}
                  </TabsContent>

                  <TabsContent value="preview" className="space-y-4 mt-4 focus-visible:ring-0">
                    <div className="rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 min-h-[380px] p-6">
                      {formData.content && formData.content.trim() ? (
                        <div
                          className="w-full text-gray-800 dark:text-gray-100 leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: formData.content }}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
                          <Eye className="h-10 w-10 text-gray-300 dark:text-gray-600 mb-3" />
                          <p className="text-sm font-medium">{t('No content to preview yet')}</p>
                          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                            {t('Switch to HTML Source tab or click "Insert Sample HTML" to add content.')}
                          </p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 rounded-md">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    <strong>{t('Note')}:</strong>{' '}
                    {t('Write HTML content directly without using <html>, <head>, and <body> tags. Use Tailwind CSS classes for styling.')}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold">{t('SEO Settings')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="meta_title" className="text-sm font-medium">{t('Meta Title')}</Label>
                  <Input
                    id="meta_title"
                    value={formData.meta_title}
                    onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                    placeholder={t('SEO optimized title')}
                    maxLength={60}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('Recommended: 50-60 characters')} ({formData.meta_title.length}/60)
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sort_order" className="text-sm font-medium">{t('Sort Order')}</Label>
                  <Input
                    id="sort_order"
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    min="0"
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('Lower numbers appear first in navigation')}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="meta_description" className="text-sm font-medium">{t('Meta Description')}</Label>
                <Textarea
                  id="meta_description"
                  value={formData.meta_description}
                  onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                  placeholder={t('Brief description for search engines')}
                  rows={3}
                  maxLength={160}
                />
                <p className="text-xs text-muted-foreground">
                  {t('Recommended: 150-160 characters')} ({formData.meta_description.length}/160)
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold">{t('Publish Settings')}</h3>
              <div className="flex items-start space-x-3 p-4 bg-muted/50 rounded-lg">
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
                <div className="flex-1">
                  <Label htmlFor="is_active" className="text-sm font-medium cursor-pointer">
                    {t('Publish Page')}
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formData.is_active
                      ? t('This page will be visible to the public immediately')
                      : t('This page will be saved as a draft and hidden from public view')}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button type="button" variant="outline" onClick={() => router.get(route('landing-page.custom-pages.index'))}>
                {t('Cancel')}
              </Button>
              <Button type="submit">
                {t('Create Page')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <Toaster />
    </PageTemplate>
  );
}
