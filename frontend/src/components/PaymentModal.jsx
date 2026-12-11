"use client";

import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import {
  X, DollarSign, CreditCard, Banknote,
  Loader2, Shield, Lock, ExternalLink
} from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from "@stripe/react-stripe-js";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const getStripeDashboardUrl = (paymentIntentId) => {
  const isTestMode = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.includes("pk_test_");
  const baseUrl = isTestMode ? "https://dashboard.stripe.com/test/" : "https://dashboard.stripe.com/";
  return `${baseUrl}payments/${paymentIntentId}`;
};

const debugLog = (msg, data = null) => {
  if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_DEBUG_MODE === "true") {
    console.log(`🔍 [PaymentModal] ${msg}`, data ?? '');
  }
};

const cardElementOptions = {
  style: {
    base: {
      fontSize: "16px",
      color: "#424770",
      "::placeholder": { color: "#aab7c4" },
      padding: "12px 14px",
      fontFamily: '"Segoe UI", Roboto, sans-serif',
    },
    invalid: { color: "#9e2146" },
    complete: { color: "#4ade80" },
  },
  hidePostalCode: false,
};

const PaymentForm = ({ milestone, proposal, onClose, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardError, setCardError] = useState(null);
  const [cardComplete, setCardComplete] = useState(false);

  const handleCardChange = (event) => {
    setCardError(event.error ? event.error.message : null);
    setCardComplete(event.complete);
    debugLog("Card element updated", event);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    if (!cardComplete) {
      setCardError("Please complete your card information");
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    setIsProcessing(true);
    setCardError(null);

    try {
      // 1. Create a Payment Intent on your backend
      const createRes = await fetch(`${API_BASE_URL}/api/payments/create-payment-intent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          milestone_id: milestone.id,
          amount: parseFloat(milestone.amount),
          payment_gateway: "stripe",
        }),
      });

      if (!createRes.ok) {
        const err = await createRes.json();
        throw new Error(err.detail || "Failed to create payment intent");
      }

      const { client_secret, payment_intent_id } = await createRes.json();
      debugLog("✅ Created payment intent", { client_secret, payment_intent_id });

      // 2. Confirm the payment with Stripe using the card details
      const { error, paymentIntent } = await stripe.confirmCardPayment(client_secret, {
        payment_method: {
          card: cardElement,
          billing_details: { name: "Customer" },
        },
      });

      if (error) {
        debugLog("❌ Payment failed", error);
        setCardError(error.message);
        Swal.fire({ icon: "error", title: "Payment Failed", text: error.message });
        return;
      }

      debugLog("✅ Payment confirmed by Stripe", paymentIntent);

      // 3. Confirm with your backend
      const confirmRes = await fetch(`${API_BASE_URL}/api/payments/confirm-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          payment_intent_id: paymentIntent.id,
          milestone_id: milestone.id,
        }),
      });

      if (!confirmRes.ok) {
        const err = await confirmRes.json();
        throw new Error(err.detail || "Failed to confirm with backend");
      }
      
      const dashboardUrl = getStripeDashboardUrl(paymentIntent.id);

      Swal.fire({
        icon: "success",
        title: "Payment Successful!",
        html: `
          <div class="text-center space-y-2">
            <p class="text-green-600 font-bold">Payment of $${milestone.amount?.toLocaleString()} for Milestone "${milestone.name}" was successful.</p>
            <p class="text-sm text-gray-500">You can view the details in your Stripe dashboard.</p>
            <a href="${dashboardUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1 mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition">
              View on Stripe Dashboard
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-external-link"><path d="M15 3h6v6"/><path d="M10 14L21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
            </a>
          </div>
        `,
        confirmButtonColor: "#10B981",
      });

      onSuccess?.(paymentIntent);
      onClose();
    } catch (err) {
      debugLog("❌ Unexpected error", err);
      Swal.fire({ icon: "error", title: "Payment Error", text: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700 flex items-center">
          <CreditCard className="w-4 h-4 mr-2" /> Card Information
        </label>
        <div className={`border rounded-lg p-4 bg-white transition-colors ${
          cardError ? "border-red-300 bg-red-50" :
          cardComplete ? "border-green-300 bg-green-50" :
          "border-gray-300 hover:border-gray-400"
        }`}>
          <CardElement options={cardElementOptions} onChange={handleCardChange} />
        </div>
        {cardError && <p className="text-sm text-red-600">⚠️ {cardError}</p>}
        {cardComplete && !cardError && <p className="text-sm text-green-600">✅ Card info complete</p>}
      </div>

      {process.env.NEXT_PUBLIC_DEBUG_MODE === "true" && (
        <div className="bg-yellow-50 p-3 text-yellow-800 border rounded-lg text-sm">
          🧪 Test Mode: Use <code>4242 4242 4242 4242</code>, any expiry & CVC.
        </div>
      )}

      <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
        <Shield className="w-4 h-4 text-green-600" />
        <Lock className="w-4 h-4 text-green-600" />
        <span>Payments secured & encrypted by Stripe</span>
      </div>

      <button
        type="submit"
        disabled={!stripe || isProcessing || !cardComplete}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg shadow hover:from-blue-700 hover:to-purple-700 disabled:opacity-50"
      >
        {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
        {isProcessing ? "Processing..." : `Pay $${milestone.amount?.toLocaleString()}`}
      </button>
    </form>
  );
};

const PaymentModal = ({ milestone, proposal, onClose, onSuccess }) => {
  const [selectedMethod, setSelectedMethod] = useState("stripe");

  useEffect(() => {
    debugLog("Modal Mounted", { milestone, proposal });
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center p-4 animate-fadeIn">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-slideUp">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 flex justify-between items-center text-white">
          <div>
            <h3 className="text-xl font-bold">Complete Payment</h3>
            {process.env.NEXT_PUBLIC_DEBUG_MODE === "true" && <p className="text-xs mt-1 opacity-80">🧪 Development Mode</p>}
          </div>
          <button onClick={onClose}><X className="w-6 h-6" /></button>
        </div>

        <div className="p-6">
          <div className="bg-blue-50 p-4 border border-blue-200 rounded-lg mb-6">
            <p><strong>Milestone:</strong> {milestone.name}</p>
            <p><strong>Agency:</strong> {proposal.agency_name}</p>
            <div className="flex items-center gap-2 mt-2">
              <DollarSign className="text-blue-600 w-5 h-5" />
              <span className="text-2xl font-bold">${milestone.amount?.toLocaleString()}</span>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <h4 className="text-lg font-semibold">Select Payment Method</h4>

            <button
              onClick={() => setSelectedMethod("stripe")}
              className={`flex items-center gap-4 p-4 rounded-lg w-full border-2 transition ${
                selectedMethod === "stripe"
                  ? "border-blue-500 bg-blue-50 shadow"
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <CreditCard className="w-6 h-6" />
              <div className="flex-1 text-left">
                <p className="font-semibold">Credit/Debit Card</p>
                <p className="text-sm text-gray-500">Pay securely with Stripe</p>
              </div>
              {selectedMethod === "stripe" && <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse" />}
            </button>

            <button disabled className="flex items-center gap-4 p-4 rounded-lg w-full border-2 border-gray-200 opacity-50 cursor-not-allowed">
              <Banknote className="w-6 h-6 text-gray-400" />
              <div>
                <p className="font-semibold text-gray-400">UPI / NetBanking</p>
                <p className="text-sm text-gray-400">Coming soon via Razorpay</p>
              </div>
            </button>
          </div>

          {selectedMethod === "stripe" && (
            <Elements stripe={stripePromise}>
              <PaymentForm
                milestone={milestone}
                proposal={proposal}
                onClose={onClose}
                onSuccess={onSuccess}
              />
            </Elements>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;