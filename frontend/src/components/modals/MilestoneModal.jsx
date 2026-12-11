import { useEffect, useState } from "react";
import { Briefcase, Plus, X, Loader2 } from "lucide-react";
import Swal from "sweetalert2";

const MilestoneModal = ({ isOpen, onClose, proposalId }) => {
  const [form, setForm] = useState({
    name: "",
    description: "",
    amount: "",
    due_date: "",
    status: "pending",
  });

  const [loading, setLoading] = useState(false);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    if (!isOpen) {
      setForm({
        name: "",
        description: "",
        amount: "",
        due_date: "",
        status: "pending",
      });
    }
  }, [isOpen]);

  const handleInputChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Submit milestone API
  const handleSubmit = async () => {
    try {
      setLoading(true);

      const payload = {
        name: form.name.trim(),
        description: form.description?.trim() || "",
        amount: parseFloat(form.amount),
        due_date: form.due_date,
        status: form.status,
        proposal_id: proposalId,
      };

      const res = await fetch(`http://localhost:8000/api/proposals/${proposalId}/milestones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to create milestone");
      }

      Swal.fire({
        title: "Success!",
        text: "Milestone created successfully!",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });

      onClose();
      window.location.reload();
    } catch (err) {
      Swal.fire({
        title: "Error!",
        text: err.message || "Something went wrong",
        icon: "error",
        confirmButtonColor: "#ef4444",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-white shadow-2xl transform transition-all">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100">
              <Briefcase className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Create New Milestone
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Define project deliverables and payment terms
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={loading}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-8 py-6 space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Milestone Title *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="e.g., UI Design Phase Completion"
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 placeholder-gray-500 transition-colors focus:border-indigo-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              disabled={loading}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Describe deliverables for this milestone..."
              rows={4}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 placeholder-gray-500 transition-colors focus:border-indigo-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 resize-none"
              disabled={loading}
            />
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Amount (USD) *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  $
                </span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => handleInputChange("amount", e.target.value)}
                  placeholder="1500.00"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 pl-8 pr-4 py-3 text-gray-900 placeholder-gray-500 transition-colors focus:border-indigo-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Due Date *
              </label>
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => handleInputChange("due_date", e.target.value)}
                min={new Date().toISOString().slice(0, 10)}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 transition-colors focus:border-indigo-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                disabled={loading}
              />
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => handleInputChange("status", e.target.value)}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 transition-colors focus:border-indigo-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              disabled={loading}
            >
              <option value="pending">📝 Pending Review</option>
              <option value="approved">✅ Approved</option>
              <option value="changes">🔄 Changes Requested</option>
              <option value="rejected">❌ Rejected</option>
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-4 border-t border-gray-100 px-8 py-6">
          <button
            onClick={handleClose}
            disabled={loading}
            className="rounded-2xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Create Milestone
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MilestoneModal;
