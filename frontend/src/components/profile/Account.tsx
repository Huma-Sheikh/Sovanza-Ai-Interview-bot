import { useState, useRef } from 'react';
import { User, Upload } from 'lucide-react';

export function Account() {
  const [generativePictures, setGenerativePictures] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Account</h2>
        <p className="text-gray-600">Input your preference and delete your account.</p>
      </div>

      {/* Change Avatar */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">Change Avatar</label>
        <div className="flex items-center gap-4 mb-2">
          <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
            <User className="w-10 h-10 text-gray-400" />
          </div>
          <button className="px-4 py-2 border border-[#87CEEB] text-[#304E77] rounded-lg hover:bg-[#B8D4E8]/20 transition-colors">
            Change avatar
          </button>
        </div>
        <p className="text-sm text-gray-600">JPG, PNG, or GIF. Max 2 MB. Files over 150KB will be compressed.</p>
      </div>

      {/* Generative Profile Pictures */}
      <div className="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">Generative profile pictures</h3>
          <p className="text-sm text-gray-600">Let the platform generate a professional photo from your AI interview. Your image will be created once your profile joins our talent pool.</p>
        </div>
        <button
          onClick={() => setGenerativePictures(!generativePictures)}
          className={`relative w-14 h-8 rounded-full transition-colors ${
            generativePictures ? 'bg-[#304E77]' : 'bg-gray-300'
          }`}
        >
          <div
            className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
              generativePictures ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Payout Preferences */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-1">Payout preferences</h3>
        <p className="text-sm text-gray-600 mb-4">Choose how you want to receive your payouts: standard or instant.</p>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="font-semibold text-yellow-900 mb-1">Payment method setup required</p>
          <p className="text-sm text-yellow-800">Complete your payment method setup during job acceptance to enable payouts.</p>
        </div>
      </div>

      {/* Change Email */}
      <div className="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">Change email</h3>
          <p className="text-sm text-gray-600">Transfer all your data and account-related communications to a new email address.</p>
        </div>
        <button className="px-4 py-2 border border-[#87CEEB] text-[#304E77] rounded-lg hover:bg-[#B8D4E8]/20 transition-colors whitespace-nowrap">
          Change email
        </button>
      </div>

      {/* Delete Account */}
      <div className="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">Delete account</h3>
          <p className="text-sm text-gray-600">Permanently delete the account and all data from the platform.</p>
        </div>
        <button className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors whitespace-nowrap">
          Delete account
        </button>
      </div>
    </div>
  );
}

