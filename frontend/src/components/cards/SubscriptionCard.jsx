"use client";
import React, { useState } from "react";
import {
  CheckCircle2,
  Crown,
  Zap,
  Rocket,
  Sparkles,
} from "lucide-react";
import Swal from "sweetalert2";

const plans = {
  Free: {
    name: "Free",
    price: "$0",
    color: "gray",
    icon: CheckCircle2,
    gradient: "from-gray-500 to-gray-700",
    badge: null,
    features: [
      "5 proposals/month",
      "Basic visibility",
      "Community support",
      "Standard templates",
    ],
  },
  Pro: {
    name: "Pro",
    price: "$99",
    originalPrice: "$149",
    color: "blue",
    icon: Zap,
    gradient: "from-blue-500 to-purple-600",
    badge: "Most Popular",
    features: [
      "Unlimited proposals",
      "Visibility boost",
      "Priority support",
      "Advanced analytics",
      "Custom branding",
    ],
  },
  Elite: {
    name: "Elite",
    price: "$249",
    originalPrice: "$349",
    color: "yellow",
    icon: Crown,
    gradient: "from-yellow-400 via-orange-500 to-red-500",
    badge: "Best Value",
    features: [
      "Featured agency status",
      "Full analytics dashboard",
      "24/7 VIP support",
      "Unlimited everything",
      "White-label solution",
      "Dedicated account manager",
    ],
  },
};

function SubscriptionCard({ currentPlan = "Free" }) {
  const [selectedPlan, setSelectedPlan] = useState(currentPlan);
  const [processingPlan, setProcessingPlan] = useState(null);
  const [progress, setProgress] = useState(0);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const handleUpgrade = async (planName) => {
    if (planName === "Free") return; // No action for Free
    if (planName === selectedPlan) return;

    const priceMap = { Free: 0, Pro: 99, Elite: 249 };

    const confirm = await Swal.fire({
      title: `Upgrade to ${planName}?`,
      text: `You'll be redirected to Stripe to complete your payment of $${priceMap[planName]}.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, proceed",
      cancelButtonText: "Cancel",
      reverseButtons: true
    });

    if (!confirm.isConfirmed) return;

    try {
      setProcessingPlan(planName);
      setProgress(0);

      const res = await fetch("http://localhost:8000/api/subscriptions/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: planName,
          amount: priceMap[planName],
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to create checkout session");
      }

      const { checkout_url } = await res.json();

      await Swal.fire({
        title: "Redirecting...",
        text: "Taking you to secure payment page.",
        icon: "info",
        timer: 1500,
        showConfirmButton: false
      });

      window.location.href = checkout_url;

    } catch (err) {
      Swal.fire({
        title: "Upgrade Failed",
        text: err.message || "Something went wrong. Please try again.",
        icon: "error",
        confirmButtonText: "OK"
      });
    } finally {
      setProcessingPlan(null);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900 text-center">
        Your Subscription
      </h2>

      <div className="grid gap-6 md:grid-cols-3">
        {Object.keys(plans).map((planKey) => {
          const planData = plans[planKey];
          const isCurrent = planKey === selectedPlan;
          const isProcessing = processingPlan === planKey;
          const isFree = planKey === "Free";

          return (
            <div
              key={planKey}
              className={`relative rounded-2xl border-2 p-6 bg-white transition-all duration-300 ${
                isCurrent
                  ? "border-green-500 shadow-lg scale-105"
                  : "border-gray-200 hover:border-blue-300 hover:shadow-md"
              }`}
            >
              {isCurrent && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow">
                  Active Plan
                </div>
              )}

              {planData.badge && !isCurrent && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-400 to-red-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow">
                  <Sparkles className="w-3 h-3 inline mr-1" />
                  {planData.badge}
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-r ${planData.gradient}`}>
                  <planData.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">{planData.name}</h3>
              </div>

              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-3xl font-bold text-gray-900">{planData.price}</span>
                {planData.originalPrice && (
                  <span className="text-sm text-gray-500 line-through">{planData.originalPrice}</span>
                )}
                <span className="text-sm text-gray-600">/month</span>
              </div>

              <ul className="space-y-2 mb-6 text-gray-700">
                {planData.features.slice(0, 4).map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    {f}
                  </li>
                ))}
                {planData.features.length > 4 && (
                  <li className="text-xs text-gray-500 pl-6">
                    +{planData.features.length - 4} more features
                  </li>
                )}
              </ul>

              {isCurrent ? (
                <button
                  disabled
                  className="w-full py-3 px-6 rounded-xl font-semibold bg-green-500 text-white cursor-default"
                >
                  Current Plan
                </button>
              ) : (
                <button
                  onClick={() => handleUpgrade(planKey)}
                  disabled={isProcessing || isFree}
                  className={`w-full py-3 px-6 rounded-xl font-semibold transition-all ${
                    isProcessing || isFree
                      ? "bg-gray-300 cursor-not-allowed"
                      : `bg-gradient-to-r ${planData.gradient} text-white hover:shadow-lg hover:scale-105`
                  }`}
                >
                  {isProcessing ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <Rocket className="w-4 h-4" />
                      {isFree ? "Not Available" : `Upgrade to ${planData.name}`}
                    </div>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


export default SubscriptionCard;