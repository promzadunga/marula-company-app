'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { FileText, User, Mail, Phone, Building2, MapPin, CheckCircle, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { siteConfig } from '@/lib/config';

interface QuoteRequestSectionProps {
  product: {
    id: string;
    name: string;
  };
}

interface QuoteSuccessData {
  quoteNumber: string;
  productName: string;
}

export function QuoteRequestSection({ product }: QuoteRequestSectionProps) {
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<QuoteSuccessData | null>(null);

  // Form fields
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [company, setCompany] = useState('');
  const [requirements, setRequirements] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [deliveryLocation, setDeliveryLocation] = useState('');

  const whatsappNumber = siteConfig.contact.whatsapp;

  const handleSubmitQuote = async () => {
    // Validate fields
    if (!session?.user) {
      if (!customerName.trim()) {
        toast.error('Please enter your name');
        return;
      }
      if (!customerEmail.trim()) {
        toast.error('Please enter your email');
        return;
      }
    }

    if (!customerPhone.trim()) {
      toast.error('Please enter your phone number');
      return;
    }
    if (!requirements.trim()) {
      toast.error('Please describe your requirements');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
          customerName: session?.user?.name || customerName,
          customerEmail: session?.user?.email || customerEmail,
          customerPhone,
          company: company || undefined,
          requirements,
          quantity: parseInt(quantity) || 1,
          deliveryLocation: deliveryLocation || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit quote request');
      }

      setSuccessData({
        quoteNumber: data.data.quoteNumber,
        productName: data.data.productName,
      });

      toast.success('Quote request submitted successfully!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to submit quote request';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getWhatsAppUrl = (quoteNumber: string) => {
    const message = encodeURIComponent(
      `Hi, I've submitted a quote request (${quoteNumber}) for ${product.name}. I'd like to discuss my requirements.`
    );
    return `https://wa.me/${whatsappNumber}?text=${message}`;
  };

  // Success state
  if (successData) {
    return (
      <div className="bg-white rounded-xl p-6 border border-green-200 space-y-5">
        <div className="text-center">
          <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
          <h3 className="text-xl font-semibold text-eng-navy mb-2">
            Quote Request Submitted!
          </h3>
          <p className="text-eng-steel">
            Our sales team will review your requirements and prepare a detailed quotation.
          </p>
        </div>

        <div className="bg-green-50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-eng-steel">Quote Reference</span>
            <span className="font-medium text-eng-navy">{successData.quoteNumber}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-eng-steel">Product</span>
            <span className="font-medium text-eng-navy">{successData.productName}</span>
          </div>
        </div>

        <a
          href={getWhatsAppUrl(successData.quoteNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 bg-green-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-600 transition"
        >
          <MessageCircle size={20} />
          Chat on WhatsApp
        </a>

        <p className="text-center text-sm text-eng-steel">
          A confirmation email has been sent to your email address.
        </p>
      </div>
    );
  }

  // Quote request form
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-5">
      <h3 className="font-semibold text-eng-navy flex items-center gap-2">
        <FileText size={20} className="text-eng-navy" />
        Request a Bespoke Quote
      </h3>

      <p className="text-sm text-eng-steel">
        This product is custom-built to your specifications. Fill in your requirements and our team will prepare a detailed quotation.
      </p>

      {/* Customer Fields */}
      {!session?.user ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-eng-navy mb-1">
              <User size={14} className="inline mr-1" />
              Full Name *
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg py-2.5 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-eng-navy"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-eng-navy mb-1">
              <Mail size={14} className="inline mr-1" />
              Email Address *
            </label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-lg py-2.5 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-eng-navy"
            />
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-eng-steel">Requesting as:</p>
          <p className="font-medium text-eng-navy">{session.user.name}</p>
          <p className="text-sm text-eng-steel">{session.user.email}</p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-eng-navy mb-1">
          <Phone size={14} className="inline mr-1" />
          Phone Number *
        </label>
        <input
          type="tel"
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          className="w-full border border-gray-200 rounded-lg py-2.5 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-eng-navy"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-eng-navy mb-1">
          <Building2 size={14} className="inline mr-1" />
          Company (Optional)
        </label>
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="w-full border border-gray-200 rounded-lg py-2.5 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-eng-navy"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-eng-navy mb-1">
          <FileText size={14} className="inline mr-1" />
          Requirements / Specifications *
        </label>
        <textarea
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          rows={4}
          className="w-full border border-gray-200 rounded-lg py-2.5 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-eng-navy"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-eng-navy mb-1">
            Quantity
          </label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full border border-gray-200 rounded-lg py-2.5 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-eng-navy"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-eng-navy mb-1">
            <MapPin size={14} className="inline mr-1" />
            Delivery Location
          </label>
          <input
            type="text"
            value={deliveryLocation}
            onChange={(e) => setDeliveryLocation(e.target.value)}
            className="w-full border border-gray-200 rounded-lg py-2.5 px-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-eng-navy"
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmitQuote}
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 bg-eng-navy text-white py-3 px-6 rounded-lg font-semibold hover:bg-eng-navy/90 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
      >
        <FileText size={20} />
        {isSubmitting ? 'Submitting...' : 'Submit Quote Request'}
      </button>

      <p className="text-center text-sm text-eng-steel">
        We&apos;ll review your requirements and send you a detailed quotation.
      </p>
    </div>
  );
}
