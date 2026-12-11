"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import {
  CheckCircle,
  ExternalLink,
  Crown,
  Zap,
  Star,
  Sparkles,
  Calendar,
  CreditCard,
  User,
  Mail,
} from "lucide-react";
import Swal from "sweetalert2";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const getStripeDashboardUrl = (paymentIntentId) => {
  if (!paymentIntentId) return null;

  const isTestMode = paymentIntentId.startsWith("pi_test_");
  const baseUrl = isTestMode
    ? "https://dashboard.stripe.com/test"
    : "https://dashboard.stripe.com";

  return `${baseUrl}/payments/${paymentIntentId}`;
};

const getPlanIcon = (planName) => {
  const icons = {
    Free: Star,
    Pro: Zap,
    "Professional Plan": Zap,
    Elite: Crown,
    "Elite Plan": Crown,
  };
  return icons[planName] || Star;
};

const getPlanGradient = (planName) => {
  const gradients = {
    Free: "from-gray-500 to-gray-700",
    Pro: "from-blue-500 to-purple-600",
    "Professional Plan": "from-blue-500 to-purple-600",
    Elite: "from-yellow-400 via-orange-500 to-red-500",
    "Elite Plan": "from-yellow-400 via-orange-500 to-red-500",
  };
  return gradients[planName] || "from-blue-500 to-purple-600";
};

const SubscriptionSuccessPage = () => {
  const router = useRouter();
  const { session_id } = router.query;

  const [paymentStatus, setPaymentStatus] = useState("loading");
  const [sessionDetails, setSessionDetails] = useState(null);
  const [error, setError] = useState(null);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchSessionDetails = async () => {
    setPaymentStatus("loading");

    if (!API_BASE_URL || !session_id) {
      setError("Missing API base URL or session ID.");
      setPaymentStatus("failed");
      Swal.fire({
        icon: "error",
        title: "Configuration Error",
        text: "Application is not properly configured. Please contact support.",
      });
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/subscriptions/stripe/session/${session_id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        }
      );

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(
          errData.detail ||
            "Failed to retrieve subscription session details."
        );
      }

      const data = await res.json();
      setSessionDetails(data);
      setPaymentStatus("success");

      if (data.subscription_data?.plan_name) {
        localStorage.setItem(
          "currentPlan",
          data.subscription_data.plan_name
        );
      }

      Swal.fire({
        toast: true,
        icon: "success",
        title: "Subscription Activated!",
        text: "Your subscription has been successfully activated.",
        position: "top-end",
        showConfirmButton: false,
        timer: 4000,
        timerProgressBar: true,
      });
    } catch (err) {
      console.error("❌ Error fetching Stripe subscription session:", err);
      setError(err.message);
      setPaymentStatus("failed");

      Swal.fire({
        icon: "error",
        title: "Subscription Verification Failed",
        text: `An error occurred while verifying your subscription: ${err.message}. Please try again or contact support.`,
        confirmButtonColor: "#EF4444",
      });
    }
  };

  useEffect(() => {
    if (router.isReady && session_id) {
      fetchSessionDetails();
    } else if (router.isReady && !session_id) {
      setPaymentStatus("failed");
      setError("No session ID found in the URL.");
      Swal.fire({
        icon: "warning",
        title: "Invalid Access",
        text: "It looks like you landed here without a valid subscription session ID.",
        confirmButtonColor: "#F59E0B",
      });
    }
  }, [session_id, router.isReady]);

  if (paymentStatus === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Verifying subscription...</p>
      </div>
    );
  }

  if (paymentStatus === "failed" || !sessionDetails) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600">
        <p>{error || "Something went wrong."}</p>
      </div>
    );
  }

  const subscriptionData = sessionDetails.subscription_data || {};
  const planName = subscriptionData.plan_name || "Unknown Plan";
  const PlanIcon = getPlanIcon(planName);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="bg-white p-8 md:p-12 lg:p-16 rounded-3xl shadow-2xl w-full max-w-4xl border border-gray-100">
        <div className="text-center py-8">
          {/* Icon Section */}
          <div className="relative mb-6">
            <CheckCircle className="w-24 h-24 mx-auto text-green-500 mb-4 animate-bounce" />
            <div className="absolute -top-2 -right-2">
              <div
                className={`p-3 rounded-xl bg-gradient-to-r ${getPlanGradient(
                  planName
                )} shadow-lg`}
              >
                <PlanIcon className="w-8 h-8 text-white" />
              </div>
            </div>
            <Sparkles className="w-8 h-8 absolute -top-4 -left-4 text-yellow-400 animate-pulse" />
          </div>

          <h2 className="mt-4 text-4xl font-extrabold text-gray-900 mb-2">
            Subscription Activated! 🎉
          </h2>
          <p className="mt-3 text-lg text-gray-700 mb-8">
            Welcome to your {planName} plan! All premium features are now active.
          </p>

          {/* Plan Card */}
          <div
            className={`mx-auto max-w-md mb-8 p-6 rounded-2xl bg-gradient-to-r ${getPlanGradient(
              planName
            )} text-white shadow-2xl`}
          >
            <div className="flex items-center justify-center mb-4">
              <PlanIcon className="w-12 h-12 mr-3" />
              <div>
                <h3 className="text-2xl font-bold">{planName}</h3>
                <p className="text-white/90">Now Active</p>
              </div>
            </div>
            <div className="text-3xl font-bold mb-2">
              ${sessionDetails.amount}
            </div>
            <p className="text-white/90 text-sm">Monthly billing cycle</p>
          </div>

          {/* Summary */}
          <div className="mt-8 p-6 bg-green-50 rounded-xl border border-green-200">
            <p className="font-bold text-green-800 text-xl mb-4 text-center flex items-center justify-center">
              <CheckCircle className="w-6 h-6 mr-2" />
              Subscription Summary
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-base">
              <SummaryRow
                icon={<CreditCard className="w-4 h-4 mr-2" />}
                label="Amount Paid:"
                value={`$${sessionDetails.amount}`}
              />
              <SummaryRow
                icon={<Star className="w-4 h-4 mr-2" />}
                label="Plan:"
                value={planName}
              />
              <SummaryRow
                label="Status:"
                value="ACTIVE"
                valueClass="text-green-600 font-bold flex items-center"
                icon={<CheckCircle className="w-4 h-4 mr-1" />}
              />
              <SummaryRow
                icon={<Calendar className="w-4 h-4 mr-2" />}
                label="Activated:"
                value={
                  subscriptionData.start_date
                    ? new Date(subscriptionData.start_date).toLocaleDateString(
                        "en-US",
                        { year: "numeric", month: "long", day: "numeric" }
                      )
                    : new Date().toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                }
              />
              {subscriptionData.next_billing_date && (
                <SummaryRow
                  icon={<Calendar className="w-4 h-4 mr-2" />}
                  label="Next Billing:"
                  value={new Date(
                    subscriptionData.next_billing_date
                  ).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                />
              )}
              {sessionDetails.customer_data?.email && (
                <SummaryRow
                  icon={<Mail className="w-4 h-4 mr-2" />}
                  label="Email:"
                  value={sessionDetails.customer_data.email}
                />
              )}
              {sessionDetails.customer_data?.name && (
                <SummaryRow
                  icon={<User className="w-4 h-4 mr-2" />}
                  label="Customer:"
                  value={sessionDetails.customer_data.name}
                />
              )}
              {sessionDetails.payment_intent_id && (
                <SummaryRow
                  label="Transaction ID:"
                  value={sessionDetails.payment_intent_id}
                  valueClass="font-mono text-sm break-all"
                  fullWidth
                />
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href={`/auth/profile/${sessionDetails.user_id}`}
            className={`inline-flex items-center justify-center px-8 py-3 bg-gradient-to-r ${getPlanGradient(
              planName
            )} text-white rounded-lg shadow-md hover:shadow-lg transform hover:scale-105 transition-all`}
          >
            <Sparkles className="w-5 h-5 mr-3" />
            Go To Profile
          </Link>
            <Link
              href="/subscription"
              className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-gray-700 rounded-lg shadow-sm hover:bg-gray-100 transition-all"
            >
              <Star className="w-5 h-5 mr-3" />
              Manage Subscription
            </Link>
            {sessionDetails.payment_intent_id && (
              <a
                href={getStripeDashboardUrl(sessionDetails.payment_intent_id)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-3 bg-purple-600 text-white rounded-lg shadow-md hover:bg-purple-700 hover:shadow-lg transition-all"
              >
                <ExternalLink className="w-5 h-5 mr-3" />
                View Receipt
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SummaryRow = ({ icon, label, value, valueClass = "", fullWidth }) => (
  <div
    className={`flex justify-between items-center p-3 bg-white rounded-lg shadow-sm ${
      fullWidth ? "md:col-span-2" : ""
    }`}
  >
    <span className="font-semibold text-gray-700 flex items-center">
      {icon}
      {label}
    </span>
    <span className={`text-gray-800 ${valueClass}`}>{value}</span>
  </div>
);

export default SubscriptionSuccessPage;
