import React, { useState, useEffect } from "react";
import {
  Mail,
  Phone,
  Lock,
  Building,
  Users,
  Eye,
  EyeOff,
  Briefcase,
  ArrowRight,
  Globe,
  Shield,
  Sparkles,
  User,
  CheckCircle,
} from "lucide-react";
import Swal from "sweetalert2";

import { fetchRoles } from "../../utils/api.js";
import { useRouter } from "next/router";

const RegisterPage = () => {
  const router = useRouter();
  const [roles, setRoles] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });
  const [isMessageVisible, setIsMessageVisible] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    phone_number: "",
    password: "",
    confirm_password: "",
    role: "1",
    name: "",
    website: "",
    linkedin: "",
  });

  // function for fetching drop downdown data
  const fetchData = async () => {
    const roleData = await fetchRoles();
    setRoles(roleData);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // ✅ Validation function
  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    // Email validation
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    // Phone validation
    if (!formData.phone_number.trim()) {
      errors.phone_number = "Phone number is required";
    }

    // Password validation
    if (!formData.password.trim()) {
      errors.password = "Password is required";
    } else if (!passwordRegex.test(formData.password)) {
      errors.password =
        "Password must be at least 8 characters with uppercase, lowercase, and numbers.";
    }

    // Confirm password validation
    if (!formData.confirm_password.trim()) {
      errors.confirm_password = "Please confirm your password";
    } else if (formData.password !== formData.confirm_password) {
      errors.confirm_password = "Passwords do not match";
    }

    // Name validation based on role
    const selectedRole = roles.find((r) => r.id.toString() === formData.role);
    if (selectedRole) {
      if (!formData.name.trim()) {
        errors.name = `${selectedRole.name} name is required`;
      }
    }

    // Show first error in SweetAlert
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: firstError,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setIsMessageVisible(true);
    setTimeout(() => {
      setIsMessageVisible(false);
    }, 4000);
  };

  // function for registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("formData:", formData);

    if (!validateForm()) return;

    setIsLoading(true);

    const selectedRole = roles.find((r) => r.id.toString() === formData.role);

    const payload = {
      email: formData.email,
      phone_number: formData.phone_number,
      password: formData.password,
      confirm_password: formData.confirm_password,
      role: formData.role,
      website: formData.website,
      linkedin: formData.linkedin,
      userName: formData.name,
    };

    // Role-specific name fields
    if (selectedRole?.id === 1) payload.company_name = formData.name;
    else if (selectedRole?.id === 2) payload.agency_name = formData.name;
    else if (selectedRole?.id === 3) payload.admin_name = formData.name;

    console.log("Submitting payload:", payload);

    try {
      const response = await fetch("http://localhost:8000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setIsLoading(false);
        console.log("errorData:", data);

        Swal.fire({
          icon: "error",
          position: "top-end",
          toast: true,
          title: data.detail || `Server error (${response.status})`,
          showConfirmButton: false,
          timer: 3000,
        });
        return;
      }

      console.log("Registration response:", data);

      if (data.status === 200 && data.access_token) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("role_id", data.user.role_id);
        setIsLoading(false);

        // ✅ Success popup with countdown and auto redirect
        let countdown = 5; // seconds
        let timerInterval;

        Swal.fire({
          icon: "success",
          title: `Welcome, ${data.user.user_name}!`,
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
              if (content)
                content.querySelector("strong").textContent = countdown;
            }, 1000);
          },
          willClose: () => {
            clearInterval(timerInterval);
          },
        }).then(() => {
          router.push("/dashboard/");
        });
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Registration error:", error);
      setIsLoading(false);
      Swal.fire({
        icon: "error",
        position: "top-end",
        toast: true,
        title: "Something went wrong. Please try again later.",
        showConfirmButton: false,
        timer: 3000,
      });
    }
  };

  const handleSocialLogin = (provider) => {
    showMessage(
      `Social login with ${provider} is not yet implemented.`,
      "info"
    );
  };

  const selectedRole = roles.find((r) => r.id.toString() === formData.role);
  const roleNameLabel = selectedRole ? `${selectedRole.name} Name` : "Name";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 sm:p-8">
      {/* Main Container Card: Elevated and Rounded */}
      <div className="relative bg-white/90 backdrop-blur-sm shadow-3xl-lg rounded-[2rem] w-full max-w-6xl border border-gray-200/50 flex flex-col lg:flex-row overflow-hidden">
        {/* 1. Left Side: Premium Branding & Value Props (35% Width) */}
        <div className="w-full lg:w-[35%] flex flex-col items-center justify-center p-8 sm:p-10 lg:p-14 text-center bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white shadow-2xl relative overflow-hidden">
          {/* Abstract Background Decoration for Depth */}
          <div className="absolute inset-0 opacity-15">
            <div className="absolute -top-10 -left-10 w-48 h-48 bg-white/10 rounded-full transform scale-150 blur-3xl animate-pulse-slow"></div>
            <div
              className="absolute bottom-10 -right-10 w-48 h-48 bg-white/10 rounded-full transform scale-150 blur-3xl animate-pulse-slow"
              style={{ animationDelay: "1s" }}
            ></div>
          </div>

          <div className="relative z-10 w-full max-w-sm">
            {/* Logo Icon */}
            <div className="flex items-center justify-center mb-10 w-24 h-24 mx-auto bg-white/20 rounded-3xl shadow-xl backdrop-blur-md border border-white/30 transform transition-transform duration-500 hover:scale-105">
              <Shield className="w-12 h-12 text-white" strokeWidth={1.5} />
              <Sparkles className="w-5 h-5 text-yellow-300 absolute top-2 right-2" />
            </div>

            {/* Title */}
            <h1 className="text-5xl font-extrabold leading-tight mb-4 tracking-tight">
              Join{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-200 to-cyan-300">
                NoMinnows
              </span>
            </h1>
            <p className="text-purple-100 text-xl mb-12 font-light leading-relaxed">
              The premium{" "}
              <span className="font-semibold text-white">B2B platform</span>{" "}
              connecting vetted agencies with serious companies.
            </p>

            {/* Value Props */}
            <div className="space-y-6 text-left">
              <div className="flex items-start p-3 rounded-xl hover:bg-white/10 transition-colors duration-200">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full flex items-center justify-center mr-4 shadow-xl shadow-emerald-400/50">
                  <span className="text-white font-extrabold text-sm">$5K</span>
                </div>
                <div>
                  <span className="text-white font-bold text-lg">
                    Minimum Project Value
                  </span>
                  <p className="text-purple-200 text-sm mt-1">
                    We only host serious, high-value projects.
                  </p>
                </div>
              </div>

              <div className="flex items-start p-3 rounded-xl hover:bg-white/10 transition-colors duration-200">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-pink-400 to-orange-400 rounded-full flex items-center justify-center mr-4 shadow-xl shadow-pink-400/50">
                  <span className="text-white font-extrabold text-sm">AI</span>
                </div>
                <div>
                  <span className="text-white font-bold text-lg">
                    Smart Matching
                  </span>
                  <p className="text-purple-200 text-sm mt-1">
                    AI-powered connections for the perfect fit.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Right Side: Registration Form (65% Width) */}
        <div className="w-full lg:w-[65%] p-6 sm:p-10 md:p-14">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-2">
              Create Your Account
            </h2>
            <p className="text-gray-500 text-lg">
              Join the premium B2B marketplace for software development.
            </p>
          </div>

          {/* Role Selection */}
          <div className="mb-8">
            <label className="block text-base font-bold text-gray-700 mb-4">
              Select Your Role <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, role: role.id.toString() })
                  }
                  className={`relative group flex flex-col items-center justify-center p-5 rounded-xl border-2 transition-all duration-300 shadow-lg ${
                    formData.role === role.id.toString()
                      ? "bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white border-transparent shadow-teal-400/50 transform scale-[1.02]"
                      : "bg-white text-gray-700 border-gray-300 hover:border-teal-500 hover:shadow-md hover:bg-teal-50"
                  }`}
                >
                  <div
                    className={`mb-3 flex items-center justify-center w-10 h-10 rounded-full transition-colors duration-300 ${
                      formData.role === role.id.toString()
                        ? "bg-white/30 text-white"
                        : "bg-indigo-100 text-indigo-600 group-hover:bg-white group-hover:text-teal-700"
                    }`}
                  >
                    <Users size={20} />
                  </div>
                  <span className="text-sm font-bold">{role.name}</span>
                  {formData.role === role.id.toString() && (
                    <span className="absolute -top-2 -right-2 bg-white text-green-500 rounded-full p-1 shadow-xl border border-gray-200">
                      <CheckCircle size={18} />
                    </span>
                  )}
                </button>
              ))}
            </div>
            {formErrors.role && (
              <p className="mt-3 text-sm text-red-500 font-medium">
                ⚠️ {formErrors.role}
              </p>
            )}
          </div>

          {/* Registration Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Field */}
            <div className="group">
              <label
                htmlFor="name"
                className="block text-sm font-bold text-gray-700 mb-2"
              >
                {roleNameLabel} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors duration-200 group-focus-within:text-teal-600" />
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder={`Enter ${roleNameLabel.toLowerCase()}`}
                  className={`w-full pl-12 pr-4 py-3 border-2 ${
                    formErrors.name
                      ? "border-red-500"
                      : "border-gray-200 focus:border-purple-600"
                  } rounded-xl transition-all duration-300 text-gray-800 bg-gray-100 focus:bg-white shadow-inner focus:shadow-md`}
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>
              {formErrors.name && (
                <p className="mt-2 text-sm text-red-500 font-medium">
                  ⚠️ {formErrors.name}
                </p>
              )}
            </div>

            {/* Website & LinkedIn (Conditional) */}
            {(selectedRole?.id === 1 || selectedRole?.id === 2) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="group">
                  <label
                    htmlFor="website"
                    className="block text-sm font-bold text-gray-700 mb-2"
                  >
                    Website
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors duration-200 group-focus-within:text-teal-600" />
                    <input
                      id="website"
                      type="url"
                      name="website"
                      placeholder="https://yourcompany.com"
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-600 transition-all duration-300 text-gray-800 bg-gray-100 focus:bg-white shadow-inner focus:shadow-md"
                      value={formData.website}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="group">
                  <label
                    htmlFor="linkedin"
                    className="block text-sm font-bold text-gray-700 mb-2"
                  >
                    LinkedIn
                  </label>
                  <div className="relative">
                    <svg
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors duration-200 group-focus-within:text-teal-600"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                    <input
                      id="linkedin"
                      type="url"
                      name="linkedin"
                      placeholder="https://linkedin.com/company/yourprofile"
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-600 transition-all duration-300 text-gray-800 bg-gray-100 focus:bg-white shadow-inner focus:shadow-md"
                      value={formData.linkedin}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Email & Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="group">
                <label
                  htmlFor="email"
                  className="block text-sm font-bold text-gray-700 mb-2"
                >
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors duration-200 group-focus-within:text-teal-600" />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter your professional email"
                    className={`w-full pl-12 pr-4 py-3 border-2 ${
                      formErrors.email
                        ? "border-red-500"
                        : "border-gray-200 focus:border-purple-600"
                    } rounded-xl transition-all duration-300 text-gray-800 bg-gray-100 focus:bg-white shadow-inner focus:shadow-md`}
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                {formErrors.email && (
                  <p className="mt-2 text-sm text-red-500 font-medium">
                    ⚠️ {formErrors.email}
                  </p>
                )}
              </div>

              <div className="group">
                <label
                  htmlFor="phone_number"
                  className="block text-sm font-bold text-gray-700 mb-2"
                >
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors duration-200 group-focus-within:text-teal-600" />
                  <input
                    id="phone_number"
                    type="tel"
                    name="phone_number"
                    placeholder="Enter your phone number"
                    className={`w-full pl-12 pr-4 py-3 border-2 ${
                      formErrors.phone_number
                        ? "border-red-500"
                        : "border-gray-200 focus:border-purple-600"
                    } rounded-xl transition-all duration-300 text-gray-800 bg-gray-100 focus:bg-white shadow-inner focus:shadow-md`}
                    value={formData.phone_number}
                    onChange={handleChange}
                  />
                </div>
                {formErrors.phone_number && (
                  <p className="mt-2 text-sm text-red-500 font-medium">
                    ⚠️ {formErrors.phone_number}
                  </p>
                )}
              </div>
            </div>

            {/* Password Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="group">
                <label
                  htmlFor="password"
                  className="block text-sm font-bold text-gray-700 mb-2"
                >
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors duration-200 group-focus-within:text-teal-600" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a strong password"
                    className={`w-full pl-12 pr-12 py-3 border-2 ${
                      formErrors.password
                        ? "border-red-500"
                        : "border-gray-200 focus:border-purple-600"
                    } rounded-xl transition-all duration-300 text-gray-800 bg-gray-100 focus:bg-white shadow-inner focus:shadow-md`}
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-400 hover:text-red-600 transition-colors duration-300 p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="mt-2 text-sm text-red-500 font-medium">
                    ⚠️ {formErrors.password}
                  </p>
                )}
              </div>

              <div className="group">
                <label
                  htmlFor="confirm_password"
                  className="block text-sm font-bold text-gray-700 mb-2"
                >
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors duration-200 group-focus-within:text-teal-600" />
                  <input
                    id="confirm_password"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirm_password"
                    placeholder="Re-enter your password"
                    className={`w-full pl-12 pr-12 py-3 border-2 ${
                      formErrors.confirm_password
                        ? "border-red-500"
                        : "border-gray-200 focus:border-purple-600"
                    } rounded-xl transition-all duration-300 text-gray-800 bg-gray-100 focus:bg-white shadow-inner focus:shadow-md`}
                    value={formData.confirm_password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-400 hover:text-red-600 transition-colors duration-300 p-1"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {formErrors.confirm_password && (
                  <p className="mt-2 text-sm text-red-500 font-medium">
                    ⚠️ {formErrors.confirm_password}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white font-extrabold py-4 rounded-xl hover:from-purple-700 hover:to-indigo-800 transition-all duration-300 shadow-xl shadow-purple-300/50 hover:shadow-2xl hover:shadow-purple-400/60 transform hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-purple-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center mt-8"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                  <span className="text-lg">Creating Account...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <span className="text-lg">Create Account</span>
                  <ArrowRight className="ml-2 w-5 h-5" />
                </div>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500 font-semibold">
                Or continue with
              </span>
            </div>
          </div>

          {/* Social Login Buttons */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <button
              type="button"
              onClick={() => handleSocialLogin("Google")}
              className="flex items-center justify-center p-4 border-2 border-gray-200 rounded-xl hover:border-red-400 hover:bg-red-50/50 transition-all duration-300 shadow-md"
            >
              {/* Google SVG */}
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin("LinkedIn")}
              className="flex items-center justify-center p-4 border-2 border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-300 shadow-md"
            >
              {/* LinkedIn SVG */}
              <svg
                className="w-6 h-6 text-blue-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin("Microsoft")}
              className="flex items-center justify-center p-4 border-2 border-gray-200 rounded-xl hover:border-gray-400 hover:bg-gray-50/50 transition-all duration-300 shadow-md"
            >
              {/* Microsoft SVG */}
              <svg className="w-6 h-6" viewBox="0 0 23 23" fill="none">
                <path d="M11.5 11.5H0V0H11.5V11.5Z" fill="#F1511B" />
                <path d="M23 11.5H11.5V0H23V11.5Z" fill="#80CC28" />
                <path d="M11.5 23H0V11.5H11.5V23Z" fill="#00ADEF" />
                <path d="M23 23H11.5V11.5H23V23Z" fill="#FBBC09" />
              </svg>
            </button>
          </div>

          {/* Login Link */}
          <div className="text-center mt-10 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <p className="text-gray-600 font-medium">
              Already have an account?{" "}
              <a
                href="/auth/login"
                onClick={(e) => {
                  e.preventDefault();
                  console.log("Navigate to login page");
                }}
                className="font-extrabold text-teal-600 hover:text-teal-700 transition-all duration-300 hover:underline"
              >
                Sign in here
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
