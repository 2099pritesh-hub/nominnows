"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Loader2, CheckCircle, XCircle, ExternalLink } from "lucide-react";
import Swal from "sweetalert2";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const getStripeDashboardUrl = (paymentIntentId) => {
  if (!paymentIntentId) return null;

  const isTestMode = paymentIntentId.startsWith("pi_test_");
  const baseUrl = isTestMode
    ? "https://dashboard.stripe.com/test"
    : "https://dashboard.stripe.com";

  return `${baseUrl}/payments/${paymentIntentId}`;
};

const PaymentSuccessPage = () => {
  const router = useRouter();
  const { session_id } = router.query;

  const [paymentStatus, setPaymentStatus] = useState("loading");
  const [sessionDetails, setSessionDetails] = useState(null);
  const [error, setError] = useState(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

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
      const res = await fetch(`${API_BASE_URL}/api/payments/stripe/session/${session_id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Failed to retrieve session details.");
      }

      const data = await res.json();
      setSessionDetails(data);
      setPaymentStatus("success");

    

        // ✅ Success popup with countdown and auto redirect
            let countdown = 5; // seconds
            let timerInterval;
            
            Swal.fire({
              icon: "success",
              title: `Payment Successful!`,
              html: `Redirecting in <strong>${countdown}</strong> seconds`,
              toast: true,                  
              position: "top-end",          
              timer: countdown * 1000,
              timerProgressBar: true,
              showConfirmButton: false,
              willOpen: () => {
                const content = Swal.getHtmlContainer();
                timerInterval = setInterval(() => {
                  countdown -= 1;
                  if (content) content.querySelector("strong").textContent = countdown;
                }, 1000);
              },
              willClose: () => {
                clearInterval(timerInterval);
              },
            }).then(() => {
              router.push("/payments/history");
            });

    } catch (err) {
      console.error("❌ Error fetching Stripe session:", err);
      setError(err.message);
      setPaymentStatus("failed");

      Swal.fire({
        icon: "error",
        title: "Payment Verification Failed",
        text: `An error occurred while verifying your payment: ${err.message}. Please try again or contact support.`,
        confirmButtonColor: "#EF4444",
      });
    }
  };

  useEffect(() => {
    if (router.isReady && session_id) {
      fetchSessionDetails();
    } else if (router.isReady && !session_id) {
      setPaymentStatus("failed");
      setError("No session ID found in the URL. This page might have been accessed incorrectly.");
      Swal.fire({
        icon: "warning",
        title: "Invalid Access",
        text: "It looks like you landed here without a valid payment session ID.",
        confirmButtonColor: "#F59E0B",
      });
    }
  }, [session_id, router.isReady]);

  let content;

  if (paymentStatus === "loading") {
    content = (
      <div className="text-center py-8">
        <Loader2 className="w-16 h-16 mx-auto text-blue-500 animate-spin mb-4" />
        <h2 className="mt-4 text-3xl font-extrabold text-gray-800">
          Verifying Payment...
        </h2>
        <p className="mt-2 text-lg text-gray-600">
          Please wait while we securely confirm your transaction.
        </p>
      </div>
    );
  } else if (paymentStatus === "success" && sessionDetails) {
    const stripeDashboardUrl = getStripeDashboardUrl(sessionDetails.payment_intent_id);

    content = (
      <div className="text-center py-8">
        <CheckCircle className="w-20 h-20 mx-auto text-green-500 mb-4 animate-pulse-once" />
        <h2 className="mt-4 text-4xl font-extrabold text-gray-900">
          Payment Successful! 🎉
        </h2>
        <p className="mt-3 text-lg text-gray-700">
          Thank you for your payment. Your transaction has been successfully completed.
        </p>

        <div className="mt-8 p-6 bg-green-50 rounded-xl shadow-inner text-left border border-green-200">
          <p className="font-bold text-green-800 text-xl mb-3">Transaction Summary:</p>
          <ul className="text-base text-gray-800 space-y-2">
            <li className="flex justify-between items-center">
              <span className="font-semibold text-gray-700">Amount Paid:</span>
              <span className="font-bold text-green-700">
                {sessionDetails.amount} {sessionDetails.currency.toUpperCase()}
              </span>
            </li>
            {sessionDetails.milestone_data && (
              <>
                <li className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Milestone Name:</span>
                  <span className="text-gray-800">{sessionDetails.milestone_data.name}</span>
                </li>
                <li className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Milestone Status:</span>
                  <span className={`font-medium ${sessionDetails.milestone_data.milstone_status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                    {sessionDetails.milestone_data.milstone_status.toUpperCase()}
                  </span>
                </li>
                <li className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Payment Date:</span>
                  <span className="text-gray-800">
                    {new Date(sessionDetails.milestone_data.payment_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </li>
                <li className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Payment Status:</span>
                  <span className={`font-medium ${sessionDetails.milestone_data.payment_status === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                    {sessionDetails.milestone_data.payment_status.toUpperCase()}
                  </span>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-gray-700 rounded-lg shadow-sm hover:bg-gray-100 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 text-lg font-medium"
          >
            Go Back
          </button>
          {stripeDashboardUrl && (
            <a
              href={stripeDashboardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-8 py-3 bg-purple-600 text-white rounded-lg shadow-md hover:bg-purple-700 hover:shadow-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 text-lg font-medium"
            >
              <ExternalLink className="w-5 h-5 mr-3" />
              View on Stripe Dashboard
            </a>
          )}
        </div>
      </div>
    );
  } else {
    content = (
      <div className="text-center py-8">
        <XCircle className="w-20 h-20 mx-auto text-red-500 mb-4" />
        <h2 className="mt-4 text-4xl font-extrabold text-gray-900">
          Payment Verification Failed! 😔
        </h2>
        <p className="mt-3 text-lg text-gray-700">
          There was an issue processing or verifying your payment.
        </p>
        {error && (
          <p className="mt-5 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium">
            Error Details: {error}
          </p>
        )}
        <div className="mt-10">
          <button
            onClick={() => router.push("/")}
            className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 text-lg font-medium"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="bg-white p-8 md:p-12 lg:p-16 rounded-3xl shadow-2xl w-full max-w-3xl animate-fadeIn border border-gray-100">
        {content}
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
