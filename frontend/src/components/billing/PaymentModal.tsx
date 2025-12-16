import { useState, FormEvent } from 'react';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { X, Lock, CreditCard, Loader } from 'lucide-react';
import { toast } from '../../utils/toast';
import { apiClient } from '../../lib/api';

// Initialize Stripe only if publishable key is available
const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  planId?: string; // Optional for invoice payments
  planName: string;
  amount: number;
  credits: number;
  onSuccess: () => void;
  invoiceId?: string; // For invoice payments
  invoiceNumber?: string; // For invoice payments
}

function PaymentForm({
  planId,
  planName,
  amount,
  credits,
  onSuccess,
  onClose,
  invoiceId,
  invoiceNumber,
}: {
  planId?: string;
  planName: string;
  amount: number;
  credits: number;
  onSuccess: () => void;
  onClose: () => void;
  invoiceId?: string;
  invoiceNumber?: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error('Card element not found');
      }

      // Create payment intent on backend
      // Use invoice payment endpoint if invoiceId is provided
      let clientSecret: string;
      if (invoiceId) {
        const result = await apiClient.payInvoice(invoiceId);
        clientSecret = result.clientSecret;
      } else if (planId) {
        const result = await apiClient.createPaymentIntent({
        amount: Math.round(amount * 100), // Convert to cents
        planId: planId,
      });
        clientSecret = result.clientSecret;
      } else {
        throw new Error('Either invoiceId or planId must be provided');
      }

      // Confirm payment with Stripe
      const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              // You can add billing details here if needed
            },
          },
        }
      );

      if (confirmError) {
        setError(confirmError.message || 'Payment failed');
        setLoading(false);
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        // Immediately verify and process payment (don't wait for webhook)
        try {
          if (paymentIntent.id) {
            console.log('Verifying payment:', paymentIntent.id);
            const verifyResult = await apiClient.verifyPayment(paymentIntent.id);
            console.log('Payment verified:', verifyResult);
            
            if (invoiceId) {
              toast.success(`Payment successful! Invoice ${invoiceNumber || invoiceId} has been paid. ${verifyResult.credits} credits added to your account.`);
            } else {
              toast.success(`Payment successful! ${verifyResult.credits} credits added to your account.`);
            }
          } else {
            // Fallback if no payment intent ID
            toast.success(`Payment successful! Credits will be added shortly.`);
          }
        } catch (verifyError: any) {
          console.error('Payment verification error:', verifyError);
          // Payment succeeded but verification failed - show warning
          toast.success(`Payment successful! If credits don't appear, please refresh the page.`);
        }
        
        // Wait a moment for processing, then refresh
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error('Payment error:', err);
      setError(err.message || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#ffffff',
        '::placeholder': {
          color: '#9ca3af',
        },
        fontFamily: 'system-ui, sans-serif',
      },
      invalid: {
        color: '#ef4444',
        iconColor: '#ef4444',
      },
    },
    hidePostalCode: true,
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Plan/Invoice Summary */}
      <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
        {invoiceNumber && (
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-300">Invoice</span>
            <span className="text-white font-semibold">#{invoiceNumber}</span>
          </div>
        )}
        <div className="flex justify-between items-center mb-2">
          <span className="text-slate-300">{invoiceId ? 'Plan' : 'Plan'}</span>
          <span className="text-white font-semibold">{planName}</span>
        </div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-slate-300">Credits</span>
          <span className="text-white font-semibold">{credits} minutes</span>
        </div>
        <div className="flex justify-between items-center pt-2 border-t border-slate-700">
          <span className="text-slate-300">Total</span>
          <span className="text-2xl font-bold text-white">${amount.toFixed(2)}</span>
        </div>
      </div>

      {/* Card Element */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Card Information
        </label>
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <CardElement options={cardElementOptions} />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Security Notice */}
      <div className="flex items-center gap-2 text-slate-400 text-sm">
        <Lock className="w-4 h-4" />
        <span>Your payment is secure and encrypted</span>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
      >
        {loading ? (
          <>
            <Loader className="w-5 h-5 animate-spin" />
            Processing Payment...
          </>
        ) : (
          <>
            <CreditCard className="w-5 h-5" />
            Pay ${amount.toFixed(2)}
          </>
        )}
      </button>
    </form>
  );
}

export function PaymentModal({
  isOpen,
  onClose,
  planId,
  planName,
  amount,
  credits,
  onSuccess,
  invoiceId,
  invoiceNumber,
}: PaymentModalProps) {
  if (!isOpen) return null;

  // Show error if Stripe is not configured
  if (!stripePromise) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-slate-900 rounded-xl shadow-2xl max-w-md w-full border border-slate-700">
          <div className="flex items-center justify-between p-6 border-b border-slate-700">
            <h2 className="text-2xl font-bold text-white">Payment Unavailable</h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="p-6">
            <p className="text-slate-300">
              Stripe payment processing is not configured. Please add VITE_STRIPE_PUBLISHABLE_KEY to your .env file.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const elementsOptions: StripeElementsOptions = {
    mode: 'payment',
    amount: Math.round(amount * 100),
    currency: 'usd',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-xl shadow-2xl max-w-md w-full border border-slate-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold text-white">Complete Payment</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <Elements stripe={stripePromise} options={elementsOptions}>
            <PaymentForm
              planId={planId}
              planName={planName}
              amount={amount}
              credits={credits}
              onSuccess={onSuccess}
              onClose={onClose}
              invoiceId={invoiceId}
              invoiceNumber={invoiceNumber}
            />
          </Elements>
        </div>
      </div>
    </div>
  );
}

