"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  CreditCard,
  Calendar,
  DollarSign,
  Hash,
  FileText,
  Briefcase,
  HardHat,
  Building,
  Loader2,
} from "lucide-react";

import {
  fetchCompanyPaymentDetails,
  fetchAgencyPaymentDetails,
  formatDate,
} from "@/utils/api";

const PaymentSuccessLayout = () => {
  const router = useRouter();
  const { id } = router.query;

  const [roleId, setRoleId] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Set roleId from localStorage
  useEffect(() => {
    const storedRoleId = localStorage.getItem("role_id");
    const parsedRoleId = storedRoleId ? parseInt(storedRoleId, 10) : null;

    if (parsedRoleId) {
      setRoleId(parsedRoleId);
    } else {
      setMessage({
        type: "error",
        text: "Role ID not found. Please log in again.",
      });
      router.push("/auth/login");
    }
  }, []);

  // Load payment details
  const loadPaymentDetails = async () => {
    if (!id || !token || !roleId) return;

    try {
      setLoading(true);
      let paymentDetails = {};

      if (roleId === 1) {
        paymentDetails = await fetchCompanyPaymentDetails(token, id);
      } else if (roleId === 2) {
        paymentDetails = await fetchAgencyPaymentDetails(token, id);
      }

      setPayment(paymentDetails?.data || null);
    } catch (err) {
      console.error("Error fetching payment details:", err);
    } finally {
      setLoading(false);
    }
  };

  // Call loadPaymentDetails when roleId, token, and id are ready
  useEffect(() => {
    if (roleId && token && id) {
      loadPaymentDetails();
    }
  }, [roleId, token, id]);

  const renderRow = (label, value, color = "text-blue-700") => (
    <tr className="border-t">
      <td className="py-2 px-4 font-semibold text-gray-600 w-1/3">{label}</td>
      <td className={`py-2 px-4 break-words ${color}`}>{value || "—"}</td>
    </tr>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-start py-10 px-4">
      <h1 className="text-4xl font-bold text-green-600 mb-2">
        Payment success!!
      </h1>
      {roleId === 1 && payment?.agency_name && (
        <div className="flex items-start gap-3 bg-green-50 border border-green-300 rounded-lg p-5 shadow-md mb-8 animate-fade-in">
          <div className="text-green-600">
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <div>
            <p className="text-green-900 text-lg font-semibold mb-1">
              Payment Approved Successfully!
            </p>
            <p className="text-green-800">
              Paid to&nbsp;
              <span className="text-blue-700 font-bold italic underline">
                "{payment?.agency_name}"
              </span>
            </p>
          </div>
        </div>
      )}

      {roleId === 2 && payment?.company_name && (
        <div className="flex items-start gap-3 bg-green-50 border border-green-300 rounded-lg p-5 shadow-md mb-8 animate-fade-in">
          <div className="text-green-600">
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <div>
            <p className="text-green-900 text-lg font-semibold mb-1">
              Payment Approved Successfully!
            </p>
            <p className="text-green-800">
              Approved by Company :: &nbsp;
              <span className="text-red-700 font-bold italic underline">
                "{payment.company_name}"
              </span>
            </p>
          </div>
        </div>
      )}

      {payment ? (
        <div className="w-full max-w-5xl space-y-10">
          {/* Payment Details */}
          <div className="border rounded-lg overflow-hidden shadow-sm">
            <h2 className="bg-blue-600 text-white px-4 py-2 font-semibold text-lg">
              Payment Details
            </h2>
            <table className="w-full table-auto text-sm">
              <tbody>
                {renderRow("Transaction ID", payment.payment_id)}
                {renderRow("Payment Status", payment.status?.toUpperCase())}
                {renderRow("Payment Amount", `₹${payment.amount}`)}
                {renderRow("Payment Method", payment.payment_gateway)}
                {renderRow("Session ID", payment.session_id)}
                {renderRow("Payment Intent", payment.stripe_payment_intent_id)}
              </tbody>
            </table>
          </div>

          {/* Milestone Details */}
          <div className="border rounded-lg overflow-hidden shadow-sm">
            <h2 className="bg-blue-600 text-white px-4 py-2 font-semibold text-lg">
              Milestone Details
            </h2>
            <table className="w-full table-auto text-sm">
              <tbody>
                {renderRow("Milestone Name", payment.milestone_name)}
                {renderRow("Milestone Amount", `₹${payment.milestone_amount}`)}
                {renderRow(
                  "Milestone Status",
                  payment.milestone_status?.toUpperCase()
                )}
                {renderRow("Due Date", formatDate(payment.milestone_due_date))}
                {renderRow(
                  "Created At",
                  formatDate(payment.milestone_created_at)
                )}
                {renderRow("Description", payment.milestone_description)}
              </tbody>
            </table>
          </div>

          {/* Project & Proposal Details */}
          <div className="border rounded-lg overflow-hidden shadow-sm">
            <h2 className="bg-blue-600 text-white px-4 py-2 font-semibold text-lg">
              Project & Proposal Info
            </h2>
            <table className="w-full table-auto text-sm">
              <tbody>{renderRow("Project Name", payment.project_name)}</tbody>
            </table>
          </div>

          {/* Raw JSON Response (Optional) */}
          <div className="border rounded-lg overflow-hidden shadow-sm">
            <h2 className="bg-blue-600 text-white px-4 py-2 font-semibold text-lg">
              Raw Payment JSON
            </h2>
            <pre className="bg-gray-100 text-gray-800 text-xs p-4 overflow-x-auto">
              {JSON.stringify(payment, null, 2)}
            </pre>
          </div>
        </div>
      ) : (
        <div className="text-gray-500 mt-10 flex items-center space-x-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading payment details...</span>
        </div>
      )}
    </div>
  );
};

export default PaymentSuccessLayout;
