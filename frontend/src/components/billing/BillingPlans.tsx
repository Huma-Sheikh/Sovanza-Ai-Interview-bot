import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../lib/api';
import { Check, Zap, Loader, Sparkles } from 'lucide-react';
import { toast } from '../../utils/toast';
import { PaymentModal } from './PaymentModal';

interface Plan {
  id: string;
  name: string;
  price: number;
  credits: number;
  description: string;
  popular?: boolean;
  monthlyEquivalent?: number;
  savings?: string;
}

const monthlyPlans: Plan[] = [
  {
    id: 'starter-monthly',
    name: 'Starter Monthly',
    price: 8.99,
    credits: 80,
    description: '80 minutes',
  },
  {
    id: 'pro-monthly',
    name: 'Pro Monthly',
    price: 14.99,
    credits: 200,
    description: '200 minutes',
    popular: true,
  },
  {
    id: 'elite-monthly',
    name: 'Elite Monthly',
    price: 21.99,
    credits: 400,
    description: '400 minutes',
  },
];

const yearlyPlans: Plan[] = [
  {
    id: 'starter-yearly',
    name: 'Starter Yearly',
    price: 79,
    credits: 1200,
    description: '1200 minutes',
    monthlyEquivalent: 6.58,
    savings: '27%',
  },
  {
    id: 'pro-yearly',
    name: 'Pro Yearly',
    price: 129,
    credits: 2400,
    description: '2400 minutes',
    monthlyEquivalent: 10.75,
    savings: '28%',
    popular: true,
  },
  {
    id: 'elite-yearly',
    name: 'Elite Yearly',
    price: 179,
    credits: 4800,
    description: '4800 minutes',
    monthlyEquivalent: 14.91,
    savings: '32%',
  },
];

const topupPlans: Plan[] = [
  {
    id: 'topup-50',
    name: 'Top Up 50',
    price: 5,
    credits: 50,
    description: '50 extra minutes',
  },
  {
    id: 'topup-120',
    name: 'Top Up 120',
    price: 10,
    credits: 120,
    description: '120 extra minutes',
  },
  {
    id: 'topup-300',
    name: 'Top Up 300',
    price: 20,
    credits: 300,
    description: '300 extra minutes',
  },
  {
    id: 'topup-900',
    name: 'Top Up 900',
    price: 50,
    credits: 900,
    description: '900 extra minutes',
  },
];

export function BillingPlans() {
  const { profile, updateProfile } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);
  const [currentCredits, setCurrentCredits] = useState(0);
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly');
  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean;
    planId: string;
    planName: string;
    amount: number;
    credits: number;
  } | null>(null);

  useEffect(() => {
    if (profile) {
      setCurrentCredits(profile.credits || 0);
    }
  }, [profile]);

  const handleSubscribe = (planId: string) => {
    if (!profile) {
      toast.error('Please login to subscribe');
      return;
    }

    // Find the plan details
    const allPlans = [...monthlyPlans, ...yearlyPlans, ...topupPlans];
    const plan = allPlans.find((p) => p.id === planId);

    if (!plan) {
      toast.error('Plan not found');
      return;
    }

    // Open payment modal
    setPaymentModal({
      isOpen: true,
      planId: plan.id,
      planName: plan.name,
      amount: plan.price,
      credits: plan.credits,
    });
  };

  const handlePaymentSuccess = async () => {
    // Refresh profile to get updated credits
    try {
      const updatedProfile = await apiClient.getProfile();
      setCurrentCredits(updatedProfile.credits || 0);
      // Update profile in auth context if needed
      if (updateProfile) {
        await updateProfile({ credits: updatedProfile.credits });
      }
    } catch (error) {
      console.error('Error refreshing profile:', error);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Billing Plans</h1>
          <p className="text-slate-400">Choose a plan that fits your needs</p>
        </div>

        {/* Current Credits Display */}
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-xl border border-blue-500/30 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-300 text-sm mb-1">Current Credits</p>
              <p className="text-3xl font-bold text-white">{currentCredits}</p>
              <p className="text-slate-400 text-xs mt-1">1 credit = 1 minute</p>
            </div>
            <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center">
              <Zap className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </div>

        {/* Billing Interval Toggle */}
        <div className="mb-8 flex justify-center">
          <div className="bg-slate-800/50 rounded-lg p-1 inline-flex gap-1">
            <button
              onClick={() => setBillingInterval('monthly')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                billingInterval === 'monthly'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingInterval('yearly')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                billingInterval === 'yearly'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        {/* Subscription Plans Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Subscription Plans</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(billingInterval === 'monthly' ? monthlyPlans : yearlyPlans).map((plan) => (
              <div
                key={plan.id}
                className={`relative bg-slate-800/50 backdrop-blur-sm rounded-xl border-2 p-6 transition-all hover:scale-105 ${
                  plan.popular
                    ? 'border-blue-500 shadow-lg shadow-blue-500/20'
                    : 'border-slate-700 hover:border-slate-600'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-semibold px-4 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}

                {plan.savings && (
                  <div className="absolute -top-3 -right-3">
                    <span className="bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Save {plan.savings}
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-4xl font-bold text-white">${plan.price}</span>
                    <span className="text-slate-400">
                      {billingInterval === 'monthly' ? '/month' : '/year'}
                    </span>
                  </div>
                  {plan.monthlyEquivalent && (
                    <p className="text-slate-400 text-sm mt-1">
                      ${plan.monthlyEquivalent.toFixed(2)}/month
                    </p>
                  )}
                  <p className="text-slate-400 text-sm mt-2">{plan.description}</p>
                </div>

                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Check className="w-5 h-5 text-green-400" />
                    <span className="text-white font-semibold">{plan.credits.toLocaleString()} minutes</span>
                  </div>
                  <div className="flex items-center gap-2 mb-4">
                    <Check className="w-5 h-5 text-green-400" />
                    <span className="text-slate-300">
                      {billingInterval === 'yearly' ? 'Per year' : 'Per month'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-400" />
                    <span className="text-slate-300">Instant activation</span>
                  </div>
                </div>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    plan.popular
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
                      : 'bg-slate-700 text-white hover:bg-slate-600'
                  } flex items-center justify-center gap-2`}
                >
                  Subscribe
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Top-ups Section */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white">Pay-as-you-go Top-ups</h2>
          </div>
          <p className="text-slate-400 mb-6">
            High-margin add-ons that can be purchased on top of any active subscription or by free users.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {topupPlans.map((plan) => (
              <div
                key={plan.id}
                className="bg-slate-800/50 backdrop-blur-sm rounded-xl border-2 border-slate-700 p-6 transition-all hover:scale-105 hover:border-yellow-500/50"
              >
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-3xl font-bold text-white">${plan.price}</span>
                  </div>
                  <p className="text-slate-400 text-sm mt-2">{plan.description}</p>
                </div>

                <div className="mb-4">
                  <div className="flex items-center gap-2 justify-center mb-2">
                    <Zap className="w-4 h-4 text-yellow-400" />
                    <span className="text-white font-semibold">{plan.credits} minutes</span>
                  </div>
                </div>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  className="w-full py-2 rounded-lg font-semibold bg-gradient-to-r from-yellow-600 to-orange-600 text-white hover:from-yellow-700 hover:to-orange-700 flex items-center justify-center gap-2 transition-all"
                >
                  Buy Now
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Free Trial Info */}
        <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-2">Free Trial</h3>
          <p className="text-slate-300 text-sm">
            New users start with <span className="font-semibold text-blue-400">10 free credits</span> (10 minutes) 
            to try out our platform. No credit card required!
          </p>
        </div>
      </div>

      {/* Payment Modal */}
      {paymentModal && (
        <PaymentModal
          isOpen={paymentModal.isOpen}
          onClose={() => setPaymentModal(null)}
          planId={paymentModal.planId}
          planName={paymentModal.planName}
          amount={paymentModal.amount}
          credits={paymentModal.credits}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}

