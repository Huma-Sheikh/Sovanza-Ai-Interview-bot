import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../lib/api';
import { Download, Receipt, Calendar, DollarSign, Loader, CreditCard } from 'lucide-react';
import { toast } from '../../utils/toast';
import { PaymentModal } from './PaymentModal';

interface Invoice {
  _id: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed';
  planId: string;
  planName: string;
  credits: number;
  createdAt: string;
  paidAt?: string;
  stripeInvoiceId?: string;
}

export function Invoices() {
  const { user, profile, updateProfile } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'paid' | 'pending' | 'failed'>('all');
  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean;
    invoiceId: string;
    invoiceNumber: string;
    planName: string;
    amount: number;
    credits: number;
  } | null>(null);

  useEffect(() => {
    if (user) {
      loadInvoices();
    }
  }, [user]);

  const loadInvoices = async () => {
    try {
      const data = await apiClient.getInvoices();
      setInvoices(data || []);
    } catch (error: any) {
      console.error('Error loading invoices:', error);
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoiceId: string) => {
    try {
      const pdf = await apiClient.downloadInvoice(invoiceId);
      // Create blob and download
      const blob = new Blob([pdf], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Invoice downloaded');
    } catch (error: any) {
      console.error('Error downloading invoice:', error);
      toast.error('Failed to download invoice');
    }
  };

  const handlePayInvoice = (invoice: Invoice) => {
    setPaymentModal({
      isOpen: true,
      invoiceId: invoice._id,
      invoiceNumber: invoice.invoiceNumber,
      planName: invoice.planName,
      amount: invoice.amount,
      credits: invoice.credits,
    });
  };

  const handlePaymentSuccess = async () => {
    // Reload invoices to get updated status
    await loadInvoices();
    // Refresh profile to get updated credits
    if (profile && updateProfile) {
      try {
        const updatedProfile = await apiClient.getProfile();
        await updateProfile({ credits: updatedProfile.credits });
      } catch (error) {
        console.error('Error refreshing profile:', error);
      }
    }
  };

  const filteredInvoices = invoices.filter((invoice) => {
    if (filter === 'all') return true;
    return invoice.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'failed':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Loader className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Invoices</h1>
          <p className="text-slate-400">View and manage your billing history</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {(['all', 'paid', 'pending', 'failed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Invoices List */}
        {filteredInvoices.length === 0 ? (
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-12 text-center border border-slate-700">
            <Receipt className="w-16 h-16 text-slate-500 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No invoices found</p>
            <p className="text-slate-500 text-sm mt-2">
              {filter === 'all' ? 'You haven\'t made any purchases yet' : `No ${filter} invoices`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInvoices.map((invoice) => (
              <div
                key={invoice._id}
                className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-blue-600/20 rounded-lg flex items-center justify-center">
                        <Receipt className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          Invoice #{invoice.invoiceNumber}
                        </h3>
                        <p className="text-slate-400 text-sm">{invoice.planName}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-slate-400 text-xs mb-1">Amount</p>
                        <p className="text-white font-semibold">
                          ${invoice.amount.toFixed(2)} {invoice.currency.toUpperCase()}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs mb-1">Credits</p>
                        <p className="text-white font-semibold">{invoice.credits.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs mb-1">Date</p>
                        <p className="text-white font-semibold text-sm">
                          {new Date(invoice.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs mb-1">Status</p>
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                            invoice.status
                          )}`}
                        >
                          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                        </span>
                      </div>
                    </div>

                    {invoice.paidAt && (
                      <div className="flex items-center gap-2 text-slate-400 text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>Paid on {new Date(invoice.paidAt).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {invoice.status === 'pending' && (
                      <button
                        onClick={() => handlePayInvoice(invoice)}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-colors"
                      >
                        <CreditCard className="w-4 h-4" />
                        Pay Now
                      </button>
                    )}
                    {invoice.status === 'paid' && (
                      <button
                        onClick={() => handleDownloadInvoice(invoice._id)}
                        className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                        title="Download Invoice"
                      >
                        <Download className="w-5 h-5 text-slate-300" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {paymentModal && (
        <PaymentModal
          isOpen={paymentModal.isOpen}
          onClose={() => setPaymentModal(null)}
          planName={paymentModal.planName}
          amount={paymentModal.amount}
          credits={paymentModal.credits}
          invoiceId={paymentModal.invoiceId}
          invoiceNumber={paymentModal.invoiceNumber}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}

