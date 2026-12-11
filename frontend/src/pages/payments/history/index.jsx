"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Header from "@/components/header/Header";
import Sidebar from "@/components/sidebar/Sidebar";
import {
  Loader2,
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  ChevronRight,
  FileText,
  CreditCard,
  Users,
  Flag,
  Layout
} from "lucide-react";

import Link from "next/link";

import { fetchCompanyPaymentHistory, formatDate, fetchAgencyPaymentHistory } from "@/utils/api";
import getStatusBadge from "@/components/badge/StatusBadge";

const PaymentHistory = () => {
  const [roleId, setRoleId] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();


  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Load role ID from localStorage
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


  // function for laod payment histry
  const loadPaymentHistory = async () => {
    setLoading(true);
    try {
      let paymentData = [];

      if (roleId === 1) {
        paymentData = await fetchCompanyPaymentHistory(token);
      } else if (roleId === 2) {
        paymentData = await fetchAgencyPaymentHistory(token);
      }

      console.log('paymentData ==<<<>>', paymentData)

      const companyPayments = paymentData?.payments || [];

      const transformed = companyPayments.map((p) => ({
        id: p.payment_id,
        date: p.payment_date,
        project_name: p.project_name,
        amount: p.paid_amount,
        milestone_name: p.milestone_name,
        milestone_status: p.milestone_status,
        currency: "INR",
        description: `${p.milestone_name} - ${p.project_name}`,
        status: p.payment_status === "complete" ? "completed" : p.payment_status,
        type: "milestone",
        milestone_party: roleId === 1 ? p.milestone_agency : p.milestone_company, 
      }));

      setPaymentHistory(transformed);
    } catch (e) {
      console.error("Failed to load payment history:", e);
    } finally {
      setLoading(false);
    }
  };

  // Fetch payment history when roleId and token are ready
  useEffect(() => {
    if (!roleId || !token) return;
    loadPaymentHistory();
  }, [roleId, token]); 



  const getTypeBadge = (type) => {
    let color = "bg-purple-100 text-purple-700";
    if (type === "subscription") color = "bg-blue-100 text-blue-700";
    if (type === "usage_fee") color = "bg-indigo-100 text-indigo-700";
    if (type === "service") color = "bg-cyan-100 text-cyan-700";
    if (type === "license") color = "bg-pink-100 text-pink-700";
    if (type === "milestone") color = "bg-fuchsia-100 text-fuchsia-700";

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${color}`}>
        {type.replace("_", " ")}
      </span>
    );
  };

  const totalPayments = paymentHistory.length;
  const completedPayments = paymentHistory.filter((p) => p.status === "completed");
  const totalPaidAmount = completedPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden">
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-gray-800 text-white shadow-lg"
      >
        ☰
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white transition-transform duration-200 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:static lg:flex lg:flex-shrink-0`}
      >
        <Sidebar />
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Payment History" />

        <main className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10">
          <div className="max-w-7xl mx-auto">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="w-10 h-10 text-slate-500 animate-spin" />
                <span className="ml-4 text-lg text-slate-600">
                  Loading payments...
                </span>
              </div>
            ) : (
              <>
                {/* Stat cards */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-10">
                  <StatCard
                    title="Total Payments"
                    value={totalPayments}
                    icon={<FileText className="text-white" />}
                  />
                  <StatCard
                    title="Completed Payments"
                    value={completedPayments.length}
                    icon={<CheckCircle className="text-white" />}
                  />
                  <StatCard
                    title="Total Paid Amount"
                    value={`$${totalPaidAmount.toFixed(2)}`}
                    icon={<CreditCard className="text-white" />}
                  />
                </div>

                {/* Payment Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paymentHistory.map((payment) => (
                    <div
                      key={payment.id}
                      className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                    >
                      <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex flex-col space-y-2">
                            <h3 className="text-xl font-bold text-gray-900 line-clamp-2">
                              {payment.description}
                            </h3>
                            <div className="flex items-center space-x-2">
                              {getStatusBadge(payment.status)}
                              {getTypeBadge(payment.type)}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 space-y-3 text-sm text-gray-600">
                          <div className="flex items-center text-nowrap">
                            <Layout className="mr-2 h-4 w-4 text-gray-400" />
                            <span className="font-semibold text-gray-700">
                              Project Name :
                            </span>
                            <span className="ml-1 text-base font-bold text-red-600">
                              {payment?.project_name}
                            </span>
                          </div>
                          <div className="flex items-center">
                            <DollarSign className="mr-2 h-4 w-4 text-gray-400" />
                            <span className="font-semibold text-gray-700">
                              {" "}
                              Payment Amount:
                            </span>
                            <span className="ml-1 text-base font-bold text-green-600">
                              ${payment.amount.toFixed(2)}
                            </span>
                          </div>

                          {roleId === 1 && (
                            <div className="flex items-center">
                              <Users className="mr-2 h-4 w-4 text-gray-400" />
                              <span className="font-semibold text-gray-700">
                                Payment to Agency:
                              </span>
                              <span className="ml-1 text-base font-bold text-blue-600">
                                {payment?.milestone_party}
                              </span>
                            </div>
                          )}

                          {roleId === 2 && (
                            <div className="flex items-center text-nowrap">
                              <Users className="mr-2 h-4 w-4 text-gray-400" />
                              <span className="font-semibold text-gray-700">
                                Payment By  Company:
                              </span>
                              <span className="ml-1 text-base font-bold text-blue-600">
                                {payment?.milestone_party}
                              </span>
                            </div>
                          )}

                          <div className="flex items-center">
                            <Flag className="mr-2 h-4 w-4 text-gray-400" />
                            <span className="font-semibold text-gray-700">
                              MilStone Name :
                            </span>
                            <span className="ml-1 text-base font-bold text-orange-600">
                              {payment?.milestone_name}
                            </span>
                          </div>

                          <div className="flex items-center">
                            <CheckCircle className="mr-2 h-4 w-4 text-gray-400" />
                            <span className="font-semibold text-gray-700">
                              MilStone Status :
                            </span>
                            <span className="ml-1 text-base font-bold text-yellow-600">
                              {payment?.milestone_status
                                ?.charAt(0)
                                .toUpperCase() +
                                payment?.milestone_status
                                  ?.slice(1)
                                  .toLowerCase()}
                            </span>
                          </div>

                          <div className="flex items-center">
                            <Calendar className="mr-2 h-4 w-4 text-gray-400" />
                            <span className="font-medium text-gray-500">
                              {formatDate(payment.date)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-gray-50 border-t border-gray-100 rounded-b-2xl">
                        <Link
                          href={`/payments/${payment.id}`}
                          className="w-full flex items-center justify-center text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          View transaction details
                          <ChevronRight className="ml-2 h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

// Reusable stat card component
const StatCard = ({ title, value, icon }) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center transition-transform duration-300 hover:scale-105">
    <div className="flex-shrink-0 bg-blue-600 rounded-full p-3 shadow-md">
      {icon}
    </div>
    <div className="ml-5 flex-1">
      <dt className="text-sm font-medium text-gray-500">{title}</dt>
      <dd className="mt-1 text-3xl font-extrabold text-gray-900">{value}</dd>
    </div>
  </div>
);

export default PaymentHistory;
