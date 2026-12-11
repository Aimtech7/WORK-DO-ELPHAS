import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from '@/components/custom-toast';
import { usePaymentProcessor } from '@/hooks/usePaymentProcessor';

interface FlutterwavePaymentFormProps {
  planId: number;
  planPrice: number;
  couponCode: string;
  billingCycle: string;
  flutterwaveKey: string;
  currency: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function FlutterwavePaymentForm({ 
  planId, 
  planPrice,
  couponCode, 
  billingCycle, 
  flutterwaveKey,
  currency,
  onSuccess, 
  onCancel 
}: FlutterwavePaymentFormProps) {
  const { t } = useTranslation();
  const initialized = useRef(false);

  const { processPayment } = usePaymentProcessor({
    onSuccess,
    onError: (error) => toast.error(error)
  });

  useEffect(() => {
    if (!flutterwaveKey || initialized.current) return;

    const restoreOverlays = () => {
      const overlays = document.querySelectorAll('[data-radix-dialog-overlay]');
      overlays.forEach(overlay => {
        (overlay as HTMLElement).style.display = '';
      });

      // Also restore pointer events if they were messed with
      document.body.style.pointerEvents = '';
    };

    const openFlutterwaveCheckout = () => {
      initialized.current = true;

      // Hide dialog overlays before opening Flutterwave to prevent them from blocking the modal
      const dialogOverlays = document.querySelectorAll('[data-radix-dialog-overlay]');
      dialogOverlays.forEach(overlay => {
        (overlay as HTMLElement).style.display = 'none';
      });

      const modal = window.FlutterwaveCheckout({
        public_key: flutterwaveKey,
        tx_ref: `plan_${planId}_${Date.now()}`,
        amount: planPrice,
        currency: currency.toUpperCase(),
        payment_options: 'card,mobilemoney,ussd',
        customer: {
          email: 'user@example.com', // Should be dynamic
          phone_number: '',
          name: 'Customer',
        },
        customizations: {
          title: 'Plan Subscription',
          description: 'Payment for subscription plan',
          logo: '',
        },
        callback: function (data: any) {
          restoreOverlays();
          if (data.status === 'successful') {
            processPayment('flutterwave', {
              planId,
              billingCycle,
              couponCode,
              payment_id: data.transaction_id,
              tx_ref: data.tx_ref,
            });
            modal.close();
          } else {
            toast.error(t('Payment was not completed'));
            onCancel();
          }
        },
        onclose: function () {
          restoreOverlays();
          onCancel();
        },
      });

      // Ensure Flutterwave modal is on top and pointer events are enabled
      setTimeout(() => {
        const flutterwaveIframe = document.querySelector('iframe#flwpugpaidid, iframe[name="checkout"], iframe[src*="flutterwave"]');
        if (flutterwaveIframe) {
          (flutterwaveIframe as HTMLElement).style.zIndex = '2147483647';
          (flutterwaveIframe as HTMLElement).style.position = 'fixed';
        }
        document.body.style.pointerEvents = 'auto';
      }, 500);
    };

    // Check if Flutterwave script is already loaded
    if (window && (window as any).FlutterwaveCheckout) {
      openFlutterwaveCheckout();
      return () => {
        restoreOverlays();
      };
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.flutterwave.com/v3.js';
    script.async = true;
    
    script.onload = () => {
      openFlutterwaveCheckout();
    };

    script.onerror = () => {
      toast.error(t('Failed to load Flutterwave checkout. Please try again.'));
    };

    document.head.appendChild(script);

    return () => {
      restoreOverlays();
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, [flutterwaveKey, planId, billingCycle, couponCode, currency]);

  if (!flutterwaveKey) {
    return <div className="p-4 text-center text-red-500">{t('Flutterwave not configured')}</div>;
  }

  return (
    <div className="p-4 text-center">
      <p>{t('Redirecting to Flutterwave...')}</p>
    </div>
  );
}

declare global {
  interface Window {
    FlutterwaveCheckout?: any;
  }
}