import { useState, useEffect, useRef } from 'react';
import { PageTemplate } from '@/components/page-template';
import { usePage, router } from '@inertiajs/react';
import { Pagination } from '@/components/ui/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Printer, Settings, QrCode, Search, X, CopyPlus, RotateCcw, Eye, FlaskConical } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from '@/components/custom-toast';
import JsBarcode from 'jsbarcode';

// Helper to escape HTML attributes and text
function escapeHtml(str: string): string {
    return (str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Safely resolve JsBarcode function across ESM/CJS/global environments
function getJsBarcode(): any {
    if (typeof JsBarcode === 'function') return JsBarcode;
    if (JsBarcode && typeof (JsBarcode as any).default === 'function') return (JsBarcode as any).default;
    if (typeof window !== 'undefined' && typeof (window as any).JsBarcode === 'function') return (window as any).JsBarcode;
    return null;
}

// Pre-render SVG barcode markup using bundled JsBarcode (works offline, no CDN needed)
function renderBarcodeSvg(
    value: string,
    options: {
        format?: string;
        width?: number;
        height?: number;
    }
): string {
    if (!value || typeof value !== 'string' || !value.trim()) return '';
    try {
        const svgNode = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        const barcodeFn = getJsBarcode();
        if (barcodeFn) {
            barcodeFn(svgNode, value.trim(), {
                format: options.format || 'CODE128',
                width: options.width || 1,
                height: options.height || 28,
                displayValue: false,
                margin: 0,
            });
            svgNode.setAttribute('style', 'display:block;max-width:100%;height:auto;shape-rendering:crispEdges;margin:0 auto;');
            return svgNode.outerHTML;
        }
        return '';
    } catch (e) {
        console.error('Barcode render error for:', value, e);
        return `<div style="font-size:7px;color:#c00;padding:2px;text-align:center;">INVALID BARCODE</div>`;
    }
}

function BarcodePreviewItem({
    value,
    name,
    price,
    showName,
    showPrice,
    barcodeType,
    barcodeWidth,
    barcodeHeight,
    isLabel,
    labelHeight,
}: {
    value: string;
    name: string;
    price: string;
    showName: boolean;
    showPrice: boolean;
    barcodeType: string;
    barcodeWidth: number;
    barcodeHeight: number;
    isLabel?: boolean;
    labelHeight?: number;
}) {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
        if (!svgRef.current || !value?.trim()) return;
        try {
            const barcodeFn = getJsBarcode();
            if (!barcodeFn) return;
            // For labels, ensure barcode width and height fit comfortably
            const effectiveW = isLabel ? Math.min(barcodeWidth, value.length > 8 ? 1 : 1.5) : barcodeWidth;
            const effectiveH = isLabel ? Math.min(barcodeHeight, (labelHeight || 22) > 22 ? 35 : 28) : barcodeHeight;
            barcodeFn(svgRef.current, value.trim(), {
                format: barcodeType || 'CODE128',
                width: effectiveW,
                height: effectiveH,
                displayValue: false,
                margin: 0,
            });
            svgRef.current.style.shapeRendering = 'crispEdges';
        } catch {
            if (svgRef.current) svgRef.current.innerHTML = '';
        }
    }, [value, barcodeType, barcodeWidth, barcodeHeight, isLabel, labelHeight]);

    return (
        <div className="border rounded p-1.5 text-center bg-white text-neutral-900 text-xs flex flex-col items-center justify-between shadow-sm min-h-[72px]">
            {showName && (
                <div className="font-semibold truncate w-full text-neutral-900 leading-tight mb-0.5" style={{ fontSize: 9 }}>
                    {name}
                </div>
            )}
            <div className="my-0.5 flex items-center justify-center w-full overflow-hidden">
                <svg ref={svgRef} className="max-w-full" />
            </div>
            {showPrice && (
                <div className="text-neutral-700 font-mono font-medium leading-tight mt-0.5" style={{ fontSize: 9 }}>
                    {price}
                </div>
            )}
            <div className="text-neutral-500 font-mono leading-tight tracking-wider" style={{ fontSize: 8 }}>
                {value}
            </div>
        </div>
    );
}

export default function BarcodePrint() {
    const { t } = useTranslation();
    const { products, categories: propCategories, filters: pageFilters = {} } = usePage().props as any;

    const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
    const [selectedProductMap, setSelectedProductMap] = useState<{ [key: number]: any }>({});
    const [barcodeField, setBarcodeField] = useState('sku');
    const [productCopies, setProductCopies] = useState<{ [key: number]: number }>({});
    const [searchTerm, setSearchTerm] = useState(pageFilters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(pageFilters.category || 'all');

    const isInitialSearchMount = useRef(true);

    const applyFilters = (overrides: Record<string, any> = {}) => {
        const routeUrl = typeof route === 'function' ? route('barcode-print.index') : '/barcode-print';
        const currentSearch = overrides.hasOwnProperty('search') ? overrides.search : searchTerm;
        const currentCategory = overrides.hasOwnProperty('category') ? overrides.category : selectedCategory;

        const params: any = {
            page: 1,
            per_page: overrides.per_page || pageFilters.per_page || products?.per_page || 10,
        };

        if (currentSearch) {
            params.search = currentSearch;
        }

        if (currentCategory && currentCategory !== 'all') {
            params.category = currentCategory;
        }

        router.get(routeUrl, params, { preserveState: true, preserveScroll: true });
    };

    useEffect(() => {
        if (isInitialSearchMount.current) {
            isInitialSearchMount.current = false;
            return;
        }

        const timer = setTimeout(() => {
            applyFilters({ search: searchTerm });
        }, 300);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    const handleCategoryChange = (value: string) => {
        setSelectedCategory(value);
        applyFilters({ category: value });
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setSelectedCategory('all');
        applyFilters({ search: '', category: 'all' });
    };

    useEffect(() => {
        if (products?.data?.length && selectedProducts.length > 0) {
            setSelectedProductMap(prev => {
                let updated = false;
                const next = { ...prev };
                products.data.forEach((p: any) => {
                    if (selectedProducts.includes(p.id) && !next[p.id]) {
                        next[p.id] = p;
                        updated = true;
                    }
                });
                return updated ? next : prev;
            });
        }
    }, [products?.data, selectedProducts]);

    const [columnsPerRow, setColumnsPerRow] = useState('2');
    const [showPrice, setShowPrice] = useState(true);
    const [showProductName, setShowProductName] = useState(true);
    const [paperSize, setPaperSize] = useState('A4');
    const [bulkCopies, setBulkCopies] = useState('');
    const [barcodeType, setBarcodeType] = useState('CODE128');
    const [barcodeWidth, setBarcodeWidth] = useState(2);
    const [barcodeHeight, setBarcodeHeight] = useState(50);
    const [barcodeWidthInput, setBarcodeWidthInput] = useState('2');
    const [barcodeHeightInput, setBarcodeHeightInput] = useState('50');
    const barcodeWidthDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const barcodeHeightDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const totalBarcodes = Object.values(productCopies).reduce((sum, copies) => sum + (copies || 0), 0);

    const categories = (propCategories && propCategories.length > 0)
        ? propCategories
        : Array.from(
            new Map(
                (products?.data || [])
                    .filter((p: any) => p.category)
                    .map((p: any) => [p.category.id, p.category])
            ).values()
        ) as any[];

    const filteredProducts = products?.data || [];

    const formatPrice = (val: number) => {
        if (typeof window !== 'undefined' && window.appSettings?.formatCurrency) {
            return window.appSettings.formatCurrency(val);
        }
        return `$ ${Number(val).toFixed(2)}`;
    };

    // Build preview barcodes from selected products
    const selectedProductsList = selectedProducts
        .map(id => selectedProductMap[id] || products?.data?.find((p: any) => p.id === id))
        .filter(Boolean);

    const previewBarcodes = selectedProductsList
        .flatMap((product: any) => {
            let barcodeValue = product[barcodeField] || product.sku;
            if (barcodeField === 'name') {
                barcodeValue = barcodeValue.replace(/[^A-Za-z0-9\s]/g, '').substring(0, 25);
                if (barcodeValue.trim().length < 3) barcodeValue = `PRD${product.id}`;
            } else if (barcodeField === 'id') {
                barcodeValue = `PRD${String(product.id).padStart(6, '0')}`;
            }
            const copies = productCopies[product.id] || 1;
            return Array(copies).fill(null).map(() => ({
                value: barcodeValue,
                name: product.name,
                price: formatPrice(product.selling_price || 0),
            }));
        });

    const handleProductSelect = (productId: number, checked: boolean) => {
        if (checked) {
            const product = products?.data?.find((p: any) => p.id === productId);
            setSelectedProducts([...selectedProducts, productId]);
            setProductCopies({ ...productCopies, [productId]: 1 });
            if (product) {
                setSelectedProductMap(prev => ({ ...prev, [productId]: product }));
            }
        } else {
            setSelectedProducts(selectedProducts.filter(id => id !== productId));
            const newCopies = { ...productCopies };
            delete newCopies[productId];
            setProductCopies(newCopies);
            setSelectedProductMap(prev => {
                const next = { ...prev };
                delete next[productId];
                return next;
            });
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const productIds = filteredProducts?.map((p: any) => p.id) || [];
            const newSelected = Array.from(new Set([...selectedProducts, ...productIds]));
            setSelectedProducts(newSelected);
            const newCopies: { [key: number]: number } = { ...productCopies };
            const newMap: { [key: number]: any } = { ...selectedProductMap };
            filteredProducts?.forEach((p: any) => {
                if (!newCopies[p.id]) newCopies[p.id] = 1;
                newMap[p.id] = p;
            });
            setProductCopies(newCopies);
            setSelectedProductMap(newMap);
        } else {
            const currentFilteredIds = new Set(filteredProducts?.map((p: any) => p.id) || []);
            setSelectedProducts(selectedProducts.filter(id => !currentFilteredIds.has(id)));
            const newCopies = { ...productCopies };
            const newMap = { ...selectedProductMap };
            currentFilteredIds.forEach(id => {
                delete newCopies[id];
                delete newMap[id];
            });
            setProductCopies(newCopies);
            setSelectedProductMap(newMap);
        }
    };

    const handleClearSelection = () => {
        setSelectedProducts([]);
        setProductCopies({});
        setSelectedProductMap({});
    };

    const handlePageChange = (url: string) => {
        if (!url) return;
        router.get(url, {}, { preserveState: true, preserveScroll: true });
    };

    const handlePerPageChange = (value: string) => {
        applyFilters({ per_page: parseInt(value) });
    };

    const handleSetAllCopies = () => {
        const val = parseInt(bulkCopies);
        if (!val || val <= 0) {
            toast.error(t('Please enter a valid number'));
            return;
        }
        const newCopies: { [key: number]: number } = {};
        selectedProducts.forEach(id => newCopies[id] = val);
        setProductCopies(newCopies);
        toast.success(t('Copies updated for all selected products'));
    };

    // Shared helper — builds the print HTML used for both real print and test print
    const buildPrintHtml = (
        barcodes: { value: string; name: string; formattedPrice: string }[],
        opts: { isTest: boolean }
    ) => {
        const barcodeF = barcodeType || 'CODE128';
        const cols     = parseInt(columnsPerRow) || 2;

        type PageCfg = {
            isLabel   : boolean;
            labelW    : number;   // mm per label
            labelH    : number;   // mm per label
            gapH      : number;   // mm horizontal gap between labels
            gapV      : number;   // mm vertical gap between rows
            pageW     : string;   // CSS value for @page size
            pageH     : string;   // CSS value for @page size
            bodyW     : string;   // CSS width of <body>
            margin    : string;   // @page margin
            namePx    : number;   // font-size px for product name
            pricePx   : number;
            valuePx   : number;
        };

        // Calculate dynamic page width for label rolls based on columns
        const calcRollWidth = (labelWidth: number, gap: number) => {
            if (cols === 1) return `${labelWidth}mm`;
            // For 2 cols of 50mm + 2mm gap + 2mm outer margins = 104mm (Standard 4-inch roll feed)
            return `${cols * labelWidth + (cols - 1) * gap + 2}mm`;
        };

        const cfgMap: Record<string, PageCfg> = {
            // Thermal (50 × 25mm roll) — supports 50 × 22mm & 50 × 25mm sticker rolls
            'Label-50x23': {
                isLabel: true,  labelW: 50, labelH: 22, gapH: 2, gapV: 2,
                pageW: calcRollWidth(50, 2), pageH: '22mm', bodyW: calcRollWidth(50, 2), margin: '0',
                namePx: 8, pricePx: 8, valuePx: 7,
            },
            // Standard paper sheets — continuous flowing grid
            'A4':     { isLabel: false, labelW: 0, labelH: 0, gapH: 4, gapV: 4, pageW: '210mm', pageH: '297mm', bodyW: '210mm', margin: '8mm', namePx: 10, pricePx: 9, valuePx: 8 },
            'A5':     { isLabel: false, labelW: 0, labelH: 0, gapH: 3, gapV: 3, pageW: '148mm', pageH: '210mm', bodyW: '148mm', margin: '6mm', namePx: 9,  pricePx: 8, valuePx: 7 },
            'A6':     { isLabel: false, labelW: 0, labelH: 0, gapH: 2, gapV: 2, pageW: '105mm', pageH: '148mm', bodyW: '105mm', margin: '5mm', namePx: 8,  pricePx: 7, valuePx: 6 },
            'Letter': { isLabel: false, labelW: 0, labelH: 0, gapH: 4, gapV: 4, pageW: '216mm', pageH: '279mm', bodyW: '216mm', margin: '8mm', namePx: 10, pricePx: 9, valuePx: 8 },
            'Legal':  { isLabel: false, labelW: 0, labelH: 0, gapH: 4, gapV: 4, pageW: '216mm', pageH: '356mm', bodyW: '216mm', margin: '8mm', namePx: 10, pricePx: 9, valuePx: 8 },
            'Thermal-80': { isLabel: false, labelW: 0, labelH: 0, gapH: 2, gapV: 2, pageW: '80mm', pageH: 'auto', bodyW: '80mm', margin: '3mm', namePx: 9, pricePx: 8, valuePx: 7 },
        };

        const cfg = cfgMap[paperSize] ?? cfgMap['A4'];

        // Determine comfortable barcode height for label format
        const labelMaxBcHeight = cfg.labelH <= 22
            ? (showProductName && showPrice ? 28 : (!showProductName && !showPrice ? 50 : 36))
            : (showProductName && showPrice ? 35 : (!showProductName && !showPrice ? 60 : 45));

        const effectiveBcHeight = cfg.isLabel
            ? Math.min(barcodeHeight, labelMaxBcHeight)
            : barcodeHeight;

        // Determine bar thickness (width 1 guarantees SKU fits within 50mm sticker width)
        const effectiveBcWidth = cfg.isLabel
            ? Math.min(barcodeWidth, 1.2)
            : barcodeWidth;

        // Pre-render SVGs directly into memory (100% offline, no CDN, no race condition)
        const preparedBarcodes = barcodes.map(b => ({
            ...b,
            svgHtml: renderBarcodeSvg(b.value, {
                format: barcodeF,
                width: cfg.isLabel && b.value.length > 8 ? 1 : effectiveBcWidth,
                height: effectiveBcHeight,
            }),
        }));

        const pageRule = cfg.pageH === 'auto'
            ? `@page { size: ${cfg.pageW}; margin: ${cfg.margin}; }`
            : `@page { size: ${cfg.pageW} ${cfg.pageH}; margin: ${cfg.margin}; }`;

        let bodyContent = '';

        if (cfg.isLabel) {
            // Label rolls: chunk by row, each row is exactly 1 page
            const rows: typeof preparedBarcodes[] = [];
            for (let i = 0; i < preparedBarcodes.length; i += cols) {
                rows.push(preparedBarcodes.slice(i, i + cols));
            }

            bodyContent = rows.map((row) => `
                <div class="label-row">
                    ${row.map(b => `
                        <div class="barcode-item">
                            ${showProductName ? `<div class="lbl-name">${escapeHtml(b.name)}</div>` : ''}
                            <div class="lbl-svg">${b.svgHtml}</div>
                            ${showPrice ? `<div class="lbl-price">${escapeHtml(b.formattedPrice)}</div>` : ''}
                            <div class="lbl-value">${escapeHtml(b.value)}</div>
                        </div>
                    `).join('')}
                    ${Array(Math.max(0, cols - row.length)).fill(null).map(() => `
                        <div class="barcode-item" style="visibility:hidden;border:none;"></div>
                    `).join('')}
                </div>
            `).join('\n');
        } else {
            // Standard continuous sheet paper (A4, Letter, etc.)
            bodyContent = `
                <div class="barcode-grid">
                    ${preparedBarcodes.map(b => `
                        <div class="barcode-item">
                            ${showProductName ? `<div class="lbl-name">${escapeHtml(b.name)}</div>` : ''}
                            <div class="lbl-svg">${b.svgHtml}</div>
                            ${showPrice ? `<div class="lbl-price">${escapeHtml(b.formattedPrice)}</div>` : ''}
                            <div class="lbl-value">${escapeHtml(b.value)}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${opts.isTest ? `Test — ${paperSize} ${cols}col` : 'Barcodes'}</title>
  <style>
    ${pageRule}
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      margin: 0; padding: 0;
      width: ${cfg.bodyW};
      background: #fff;
      color: #000;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .test-banner {
      background: #fef9c3; border: 1px dashed #ca8a04; color: #854d0e;
      font-size: 9px; text-align: center; padding: 3px; margin-bottom: 3px;
    }
    .hint {
      font-size: 8px; color: #666; text-align: center; margin-bottom: 3px;
    }
    .label-row {
      display: flex;
      flex-direction: row;
      justify-content: ${cols > 1 ? 'space-between' : 'center'};
      align-items: center;
      width: ${cfg.bodyW};
      height: ${cfg.labelH}mm;
      max-height: ${cfg.labelH}mm;
      box-sizing: border-box;
      padding: 0 1mm;
      margin: 0;
      page-break-after: always;
      break-after: page;
      overflow: hidden;
    }
    .barcode-grid {
      display: grid;
      grid-template-columns: repeat(${cols}, 1fr);
      gap: ${cfg.gapH}mm;
      width: 100%;
    }
    .barcode-item {
      ${cfg.isLabel
        ? `width: ${cfg.labelW}mm; height: ${cfg.labelH}mm; max-height: ${cfg.labelH}mm;
           box-sizing: border-box; padding: 0.6mm 1mm; display: flex; flex-direction: column;
           align-items: center; justify-content: space-evenly; overflow: hidden; text-align: center;
           border: 1px solid #e5e5e5; page-break-inside: avoid; break-inside: avoid;`
        : `border: 1px solid #ccc; padding: 4px; text-align: center; display: flex; flex-direction: column;
           align-items: center; justify-content: center; page-break-inside: avoid; break-inside: avoid;`
      }
    }
    .lbl-svg {
      display: flex;
      align-items: center;
      justify-content: center;
      max-width: 100%;
      overflow: hidden;
      margin: 1px 0;
    }
    .lbl-svg svg {
      display: block;
      max-width: 100%;
      height: auto;
      shape-rendering: crispEdges;
    }
    .lbl-name {
      font-size: ${cfg.namePx}px;
      font-weight: 700;
      line-height: 1.1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
      text-align: center;
      margin-bottom: 1px;
    }
    .lbl-price {
      font-size: ${cfg.pricePx}px;
      font-weight: 600;
      color: #111;
      margin-top: 1px;
      text-align: center;
      font-family: monospace;
    }
    .lbl-value {
      font-size: ${cfg.valuePx}px;
      color: #333;
      text-align: center;
      font-family: monospace;
      letter-spacing: 0.5px;
    }
    @media print {
      .test-banner, .hint { display: none !important; }
      body { margin: 0; padding: 0; }
      ${cfg.isLabel ? '.barcode-item { border: none !important; }' : ''}
    }
  </style>
</head>
<body>
  ${opts.isTest
    ? `<div class="test-banner">&#9888; TEST PRINT — hidden when printing</div>
       <div class="hint">Print settings: Scale = 100% (Actual Size) &nbsp;|&nbsp; Margins = None</div>`
    : ''}
  ${bodyContent}
  <script>
    window.onload = function () {
      setTimeout(function () {
        window.print();
        window.addEventListener('afterprint', function () { window.close(); });
      }, 350);
    };
  </script>
</body>
</html>`;
    };

    const handleTestPrint = () => {
        const cols = parseInt(columnsPerRow) || 2;
        // Generate cols * 2 samples so at least 2 full rows are visible
        const samples = Array.from({ length: cols * 2 }, (_, i) => {
            let value: string;
            let name: string;
            if (barcodeField === 'id') {
                value = `PRD${String(i + 1).padStart(6, '0')}`;
                name  = `Sample Product ${i + 1}`;
            } else if (barcodeField === 'name') {
                value = `SampleProduct${i + 1}`;
                name  = `Sample Product ${i + 1}`;
            } else {
                value = `SKU-SAMPLE-${String(i + 1).padStart(3, '0')}`;
                name  = `Sample Product ${i + 1}`;
            }
            return { value, name, formattedPrice: formatPrice((i + 1) * 9.99) };
        });

        const printWindow = window.open('', '_blank', 'width=800,height=600');
        if (!printWindow) { toast.error(t('Unable to open print window')); return; }
        printWindow.document.write(buildPrintHtml(samples, { isTest: true }));
        printWindow.document.close();

        printWindow.onafterprint = () => printWindow.close();
        const pollClose = setInterval(() => {
            if (!printWindow || printWindow.closed) { clearInterval(pollClose); return; }
            try {
                if (printWindow.document.readyState === 'complete') {
                    printWindow.onafterprint = () => { clearInterval(pollClose); printWindow.close(); };
                }
            } catch { clearInterval(pollClose); }
        }, 500);

        toast.success(t('Test print opened — check preview before printing real barcodes'));
    };

    const handleResetSettings = () => {
        setBarcodeField('sku');
        setBarcodeType('CODE128');
        setBarcodeWidth(1);
        setBarcodeHeight(30);
        setBarcodeWidthInput('1');
        setBarcodeHeightInput('30');
        setColumnsPerRow('2');
        setShowPrice(true);
        setShowProductName(true);
        setPaperSize('Label-50x23');
        setBulkCopies('');
        toast.success(t('Settings reset to default'));
    };

    const handlePrintBarcodes = () => {
        if (selectedProducts.length === 0) {
            toast.error(t('Please select at least one product'));
            return;
        }
        const invalidProducts = selectedProducts.filter(id => !productCopies[id] || productCopies[id] <= 0);
        if (invalidProducts.length > 0) {
            toast.error(t('Please enter valid copy quantities for all selected products'));
            return;
        }
        const selectedProductsData = selectedProducts
            .map(id => selectedProductMap[id] || products?.data?.find((p: any) => p.id === id))
            .filter(Boolean);
        generateBarcodeSheet(selectedProductsData, barcodeField, productCopies);
        setSelectedProducts([]);
        setProductCopies({});
        setSelectedProductMap({});
    };

    const generateBarcodeSheet = (productsData: any[], field: string, copiesMap: { [key: number]: number }) => {
        const printWindow = window.open('', '_blank', 'width=800,height=600');
        if (!printWindow) { toast.error(t('Unable to open print window')); return; }

        const barcodes = productsData.flatMap(product =>
            Array(copiesMap[product.id] || 1).fill(null).map(() => {
                let barcodeValue = product[field] || product.sku;
                if (field === 'name') {
                    barcodeValue = barcodeValue.replace(/[^A-Za-z0-9\s]/g, '').substring(0, 25);
                    if (barcodeValue.trim().length < 3) barcodeValue = `PRD${product.id}`;
                } else if (field === 'id') {
                    barcodeValue = `PRD${String(product.id).padStart(6, '0')}`;
                }
                return {
                    value: barcodeValue,
                    name: product.name,
                    formattedPrice: formatPrice(product.selling_price || 0),
                };
            })
        );

        printWindow.document.write(buildPrintHtml(barcodes, { isTest: false }));
        printWindow.document.close();

        printWindow.onafterprint = () => printWindow.close();
        const pollClose = setInterval(() => {
            if (!printWindow || printWindow.closed) { clearInterval(pollClose); return; }
            try {
                if (printWindow.document.readyState === 'complete') {
                    printWindow.onafterprint = () => { clearInterval(pollClose); printWindow.close(); };
                }
            } catch { clearInterval(pollClose); }
        }, 500);

        toast.success(t('Barcode sheet generated'));
    };

    const breadcrumbs = [
        { title: t('Dashboard'), href: typeof route === 'function' ? route('dashboard') : '/dashboard' },
        { title: t('Product Management'), href: typeof route === 'function' ? route('products.index') : '/products' },
        { title: t('Barcode Print') }
    ];

    const previewCols = parseInt(columnsPerRow) || 2;
    const isLabelPaper = paperSize === 'Label-50x23';
    const labelHeightNum = 22;

    return (
        <PageTemplate title={t("Barcode Print")} url="/barcode-print" breadcrumbs={breadcrumbs} description={t('Generate and print barcodes for products.')}>
            <style>{`
                main {
                    max-width: 100vw;
                    overflow-x: hidden !important;
                }
                body {
                    overflow-x: hidden !important;
                }
            `}</style>
            <div className="space-y-6">

                {/* Settings Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center">
                                <Settings className="h-5 w-5 mr-2 rtl:ml-2" />
                                <span className="text-sm sm:text-base">{t('Barcode Settings')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm" onClick={handleTestPrint}>
                                    <FlaskConical className="h-4 w-4 sm:mr-1" />
                                    <span className="hidden sm:inline">{t('Test Print')}</span>
                                </Button>
                                <Button variant="outline" size="sm" onClick={handleResetSettings}>
                                    <RotateCcw className="h-4 w-4 sm:mr-1" />
                                    <span className="hidden sm:inline">{t('Reset')}</span>
                                </Button>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <Label>{t('Barcode Field')}</Label>
                                <Select value={barcodeField} onValueChange={setBarcodeField}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="sku">{t('SKU')}</SelectItem>
                                        <SelectItem value="name">{t('Product Name')}</SelectItem>
                                        <SelectItem value="id">{t('Product ID')}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>{t('Columns Per Row')}</Label>
                                <Select value={columnsPerRow} onValueChange={setColumnsPerRow}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1</SelectItem>
                                        <SelectItem value="2">2</SelectItem>
                                        <SelectItem value="3">3</SelectItem>
                                        <SelectItem value="4">4</SelectItem>
                                        <SelectItem value="5">5</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>{t('Paper Size')}</Label>
                                <Select value={paperSize} onValueChange={(val) => {
                                    setPaperSize(val);
                                    if (val === 'Label-50x23' && parseInt(columnsPerRow) > 2) {
                                        setColumnsPerRow('2');
                                    }
                                }}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="A4">A4 (210 × 297mm)</SelectItem>
                                        <SelectItem value="A5">A5 (148 × 210mm)</SelectItem>
                                        <SelectItem value="A6">A6 (105 × 148mm)</SelectItem>
                                        <SelectItem value="Letter">Letter (216 × 279mm)</SelectItem>
                                        <SelectItem value="Legal">Legal (216 × 356mm)</SelectItem>
                                        <SelectItem value="Label-50x23">Thermal (50 × 25mm roll)</SelectItem>
                                        <SelectItem value="Thermal-80">Thermal (80mm roll)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>{t('Barcode Width')} <span className="text-muted-foreground text-xs">({t('bar thickness')} 1–4)</span></Label>
                                <Input
                                    type="number" min={1} max={4} step={0.5}
                                    value={barcodeWidthInput}
                                    onChange={(e) => {
                                        setBarcodeWidthInput(e.target.value);
                                        if (barcodeWidthDebounceRef.current) clearTimeout(barcodeWidthDebounceRef.current);
                                        barcodeWidthDebounceRef.current = setTimeout(() => {
                                            const v = Number(e.target.value);
                                            if (v >= 1 && v <= 4) setBarcodeWidth(v);
                                        }, 600);
                                    }}
                                    onBlur={(e) => {
                                        if (barcodeWidthDebounceRef.current) clearTimeout(barcodeWidthDebounceRef.current);
                                        const clamped = Math.min(4, Math.max(1, Number(e.target.value) || 1));
                                        setBarcodeWidth(clamped);
                                        setBarcodeWidthInput(String(clamped));
                                    }}
                                />
                            </div>
                            <div>
                                <Label>{t('Barcode Height')} <span className="text-muted-foreground text-xs">(px, 20–120)</span></Label>
                                <Input
                                    type="number" min={20} max={120} step={5}
                                    value={barcodeHeightInput}
                                    onChange={(e) => {
                                        setBarcodeHeightInput(e.target.value);
                                        if (barcodeHeightDebounceRef.current) clearTimeout(barcodeHeightDebounceRef.current);
                                        barcodeHeightDebounceRef.current = setTimeout(() => {
                                            const v = Number(e.target.value);
                                            if (v >= 20 && v <= 120) {
                                                setBarcodeHeight(v);
                                            } else if (v < 20) {
                                                setBarcodeHeight(20);
                                                setBarcodeHeightInput('20');
                                            } else if (v > 120) {
                                                setBarcodeHeight(120);
                                                setBarcodeHeightInput('120');
                                            }
                                        }, 600);
                                    }}
                                    onBlur={(e) => {
                                        if (barcodeHeightDebounceRef.current) clearTimeout(barcodeHeightDebounceRef.current);
                                        const clamped = Math.min(120, Math.max(20, Number(e.target.value) || 28));
                                        setBarcodeHeight(clamped);
                                        setBarcodeHeightInput(String(clamped));
                                    }}
                                />
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                            <div className="flex items-center gap-2">
                                <Switch id="show-price" checked={showPrice} onCheckedChange={setShowPrice} />
                                <Label htmlFor="show-price" className="text-sm">{t('Show Price')}</Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Switch id="show-name" checked={showProductName} onCheckedChange={setShowProductName} />
                                <Label htmlFor="show-name" className="text-sm">{t('Show Product Name')}</Label>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Summary Bar */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-3 rounded-lg border bg-muted/40 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className="flex items-center gap-1.5">
                            <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-900/30 dark:text-blue-300">{selectedProducts.length}</span>
                            <span className="text-xs text-muted-foreground">{t('products selected')}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-900/30 dark:text-green-300">{totalBarcodes}</span>
                            <span className="text-xs text-muted-foreground">{t('total barcodes')}</span>
                        </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <div className="flex items-center gap-2">
                            <Input
                                type="number" min="1" max="50"
                                placeholder={t('Copies')}
                                value={bulkCopies}
                                onChange={(e) => setBulkCopies(e.target.value)}
                                className="w-20 h-8 text-sm"
                            />
                            <Button variant="outline" size="sm" onClick={handleSetAllCopies}>
                                <CopyPlus className="h-4 w-4 sm:mr-1" />
                                <span className="hidden sm:inline">{t('Set All')}</span>
                            </Button>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleClearSelection}>
                            <X className="h-4 w-4 sm:mr-1" />
                            <span className="hidden sm:inline">{t('Clear')}</span>
                        </Button>
                        <Button onClick={handlePrintBarcodes} size="sm" className="flex-1 sm:flex-none">
                            <Printer className="h-4 w-4 mr-1 sm:mr-2" />
                            <span className="hidden xs:inline sm:inline">{t('Print Barcodes')}</span>
                            <span className="sm:hidden">{t('Print')}</span>
                            <span className="ml-1">({totalBarcodes})</span>
                        </Button>
                    </div>
                </div>

                {/* Products + Preview side by side */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

                    {/* Left — Products Selection */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-2">
                                <div className="flex items-center">
                                    <QrCode className="h-5 w-5 mr-2 rtl:ml-2 shrink-0" />
                                    <span className="text-sm sm:text-base">{t('Select Products')}</span>
                                    {selectedProducts.length > 0 && (
                                        <span className="ml-2 rtl:mr-2 inline-flex items-center rounded-md px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-900/30 dark:text-blue-300">{selectedProducts.length}</span>
                                    )}
                                </div>
                                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                                    <div className="relative flex-1 sm:flex-none">
                                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder={t('Search...')}
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    applyFilters({ search: searchTerm });
                                                }
                                            }}
                                            className={`pl-8 w-full sm:w-44 ${searchTerm ? 'pr-8' : ''}`}
                                        />
                                        {searchTerm && (
                                            <X
                                                className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground cursor-pointer hover:text-foreground"
                                                onClick={() => {
                                                    setSearchTerm('');
                                                    applyFilters({ search: '' });
                                                }}
                                            />
                                        )}
                                    </div>
                                    {categories.length > 0 && (
                                        <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                                            <SelectTrigger className="w-full sm:w-36">
                                                <SelectValue placeholder={t('All Categories')} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">{t('All Categories')}</SelectItem>
                                                {categories.map((cat: any) => (
                                                    <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                </div>
                            </CardTitle>
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t mt-2">
                                <p className="text-sm text-muted-foreground">
                                    {t('Showing')} <span className="font-medium text-foreground">{filteredProducts?.length || 0}</span> {t('of')} <span className="font-medium text-foreground">{products?.total || products?.data?.length || 0}</span> {t('products')}
                                </p>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <Checkbox
                                            id="select-all"
                                            checked={filteredProducts?.length > 0 && filteredProducts.every((p: any) => selectedProducts.includes(p.id))}
                                            onCheckedChange={handleSelectAll}
                                        />
                                        <Label htmlFor="select-all" className="text-sm cursor-pointer">{t('Select All')}</Label>
                                    </div>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {filteredProducts?.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                                    <Search className="h-10 w-10 mb-3 opacity-30" />
                                    <p className="text-sm">{t('No products found')}</p>
                                    {(searchTerm || selectedCategory !== 'all') && (
                                        <Button variant="link" size="sm" className="mt-1" onClick={handleResetFilters}>
                                            {t('Clear filters')}
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-2 max-h-[520px] overflow-y-auto pr-1">
                                    {filteredProducts?.map((product: any) => {
                                        const isSelected = selectedProducts.includes(product.id);
                                        return (
                                            <div
                                                key={product.id}
                                                className={`flex flex-col gap-2 p-3 border rounded-lg transition-all cursor-pointer ${
                                                    isSelected ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-muted/40 hover:border-muted-foreground/30'
                                                }`}
                                                onClick={() => handleProductSelect(product.id, !isSelected)}
                                            >
                                                {/* Top row: checkbox + image + info + copies (lg+) */}
                                                <div className="flex items-center gap-3">
                                                    <Checkbox
                                                        id={`product-${product.id}`}
                                                        checked={isSelected}
                                                        onCheckedChange={(checked) => handleProductSelect(product.id, !!checked)}
                                                        onClick={(e) => e.stopPropagation()}
                                                    />
                                                    <div className="w-10 h-10 rounded-md border overflow-hidden bg-muted shrink-0">
                                                        {product.image ? (
                                                            <img
                                                                src={typeof window !== 'undefined' && window.appSettings?.getImageUrl ? window.appSettings.getImageUrl(product.image) : product.image}
                                                                alt={product.name}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center">
                                                                <QrCode className="h-4 w-4 text-muted-foreground opacity-40" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <Label htmlFor={`product-${product.id}`} className="font-medium cursor-pointer leading-tight line-clamp-1 block">
                                                            {product.name}
                                                        </Label>
                                                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                                            <span className="text-xs text-muted-foreground">SKU: {product.sku}</span>
                                                            {product.category && (
                                                                <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-900/30 dark:text-blue-300">{product.category.name}</span>
                                                            )}
                                                        </div>
                                                        <span className="text-xs text-green-600 font-semibold mt-1 block font-mono">
                                                            {formatPrice(product.selling_price || 0)}
                                                        </span>
                                                    </div>
                                                    {/* Copies — right side on lg+ screens only */}
                                                    {isSelected && (
                                                        <div className="hidden lg:flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                                                            <Label className="text-xs text-muted-foreground whitespace-nowrap">{t('Copies')}:</Label>
                                                            <Input
                                                                type="number" min="1" max="50"
                                                                value={productCopies[product.id] || ''}
                                                                onChange={(e) => setProductCopies({ ...productCopies, [product.id]: Number(e.target.value) || 1 })}
                                                                className="h-7 text-sm w-16"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                                {/* Copies — full-width bottom row below lg */}
                                                {isSelected && (
                                                    <div className="flex lg:hidden items-center gap-2 pl-9" onClick={(e) => e.stopPropagation()}>
                                                        <Label className="text-xs text-muted-foreground whitespace-nowrap shrink-0">{t('Copies')}:</Label>
                                                        <Input
                                                            type="number" min="1" max="50"
                                                            value={productCopies[product.id] || ''}
                                                            onChange={(e) => setProductCopies({ ...productCopies, [product.id]: Number(e.target.value) || 1 })}
                                                            className="h-8 text-sm flex-1"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                        {products?.total > 0 && (
                            <Pagination
                                from={products?.from || 0}
                                to={products?.to || 0}
                                total={products?.total || 0}
                                links={products?.links || []}
                                currentPage={products?.current_page || 1}
                                lastPage={products?.last_page || 1}
                                entityName={t("products")}
                                perPageOptions={[10, 25, 50, 100]}
                                currentPerPage={products?.per_page?.toString() || "10"}
                                onPerPageChange={handlePerPageChange}
                                onPageChange={handlePageChange}
                            />
                        )}
                    </Card>

                    {/* Right — Live Preview */}
                    <Card className="sticky top-4">
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <Eye className="h-5 w-5 mr-2 rtl:ml-2" />
                                    {t('Live Preview')}
                                </div>
                                {previewBarcodes.length > 0 && (
                                    <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-900/30 dark:text-blue-300">{previewBarcodes.length} {t('labels')}</span>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {previewBarcodes.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                                    <QrCode className="h-12 w-12 mb-3 opacity-20" />
                                    <p className="text-sm font-medium">{t('No products selected')}</p>
                                    <p className="text-xs mt-1 opacity-70">{t('Select products to see live barcode preview')}</p>
                                </div>
                            ) : (
                                <div className="max-h-[580px] overflow-y-auto pr-1">
                                    {/* Paper preview wrapper */}
                                    <div className="bg-gray-100 dark:bg-neutral-800 rounded-lg p-3">
                                        <div className="bg-white dark:bg-neutral-900 rounded shadow-sm p-3 overflow-x-auto">
                                            <div
                                                className="grid gap-2"
                                                style={{ gridTemplateColumns: `repeat(${previewCols}, minmax(80px, 1fr))` }}
                                            >
                                                {previewBarcodes.map((barcode, index) => (
                                                    <BarcodePreviewItem
                                                        key={index}
                                                        value={barcode.value}
                                                        name={barcode.name}
                                                        price={barcode.price}
                                                        showName={showProductName}
                                                        showPrice={showPrice}
                                                        barcodeType={barcodeType}
                                                        barcodeWidth={barcodeWidth}
                                                        barcodeHeight={barcodeHeight}
                                                        isLabel={isLabelPaper}
                                                        labelHeight={labelHeightNum}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-xs text-muted-foreground text-center mt-2">
                                        {t('Preview reflects current settings')}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </PageTemplate>
    );
}
