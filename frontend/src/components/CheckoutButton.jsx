"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import Swal from "sweetalert2";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const CheckoutButton = ({ milestone, proposal, onClose }) => {
  useEffect(() => {
    const initiateCheckout = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(`${API_BASE_URL}/api/payments/create-checkout-session`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            milestone_id: milestone.id,
            proposal_id: proposal.id,
            amount: parseFloat(milestone.amount),
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.detail || "Failed to create checkout session");
        }

        const { checkout_url } = await res.json();

        // Redirect to Stripe Checkout
        window.location.href = checkout_url;
      } catch (err) {
        console.error("Checkout error:", err);
        Swal.fire({
          icon: "error",
          title: "Checkout Failed",
          text: err.message || "Unable to start checkout session",
        });
        onClose?.(); // Close fallback if needed
      }
    };

    initiateCheckout();
  }, [milestone, proposal, onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 text-center space-y-4 animate-fadeIn">
        <Loader2 className="w-6 h-6 mx-auto text-blue-600 animate-spin" />
        <h3 className="text-lg font-semibold text-gray-800">Redirecting to Stripe Checkout...</h3>
        <p className="text-sm text-gray-600">Please wait while we securely redirect you to complete the payment.</p>
      </div>
    </div>
  );
};

export default CheckoutButton;
