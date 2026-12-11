"use client";

import React from 'react';
import { Check, Shield, Zap, Award, Users, ArrowRight, Star } from 'lucide-react';

const App = () => {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 antialiased">
      {/* Header */}
      <header className="bg-white shadow-sm py-4 sticky top-0 z-50">
        <div className="container mx-auto px-4 flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              N
            </div>
            <span className="text-2xl font-bold text-gray-900">NoMinnows</span>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-8">
            <a href="#" className="text-gray-600 hover:text-teal-600 transition-colors duration-200 font-medium">
              Browse Projects
            </a>
            <a href="#" className="text-gray-600 hover:text-teal-600 transition-colors duration-200 font-medium">
              Find Agencies
            </a>
            <a href="#" className="text-gray-600 hover:text-teal-600 transition-colors duration-200 font-medium">
              Pricing
            </a>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center space-x-4">
            <a href="/auth/login" className="text-gray-600 hover:text-teal-600 transition-colors duration-200 font-medium px-4 py-2">
              Sign In
            </a>
            <a href="/auth/register" className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-2 rounded-lg transition-all duration-200">
              Get Started
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-teal-50 to-cyan-50 py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-teal-100 text-teal-800 px-4 py-2 rounded-full mb-8">
              <Star className="w-4 h-4" />
              <span className="text-sm font-semibold">Premium Marketplace for Elite Projects</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Connect with <span className="text-teal-600">Premium Agencies</span> & Projects
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-10 leading-relaxed">
              NoMinnows is the exclusive marketplace where vetted agencies meet high-value projects. Skip the mediocre—work with the best.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
              <a href="#" className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl">
                <span>Find Agencies</span>
                <ArrowRight className="w-5 h-5" />
              </a>
              <a href="#" className="bg-white hover:bg-gray-50 text-teal-600 font-semibold px-8 py-4 rounded-lg transition-all duration-200 border-2 border-teal-600">
                Post a Project
              </a>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 md:gap-12 text-center">
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5 text-teal-600" />
                <span className="text-gray-700 font-medium">500+ Vetted Agencies</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5 text-teal-600" />
                <span className="text-gray-700 font-medium">$2M+ Projects Completed</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5 text-teal-600" />
                <span className="text-gray-700 font-medium">98% Success Rate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose NoMinnows */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Choose NoMinnows?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We've reimagined the freelance marketplace to focus on quality, reliability, and results.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Feature 1 */}
            <div className="text-center p-8 rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Vetted Agencies Only</h3>
              <p className="text-gray-600">
                Every agency is thoroughly screened and verified for quality and reliability.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center p-8 rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">AI-Powered Matching</h3>
              <p className="text-gray-600">
                Our AI finds the perfect agency match for your specific project needs.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center p-8 rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Award className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Quality Guarantee</h3>
              <p className="text-gray-600">
                All projects come with our satisfaction guarantee and escrow protection.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="text-center p-8 rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Expert Support</h3>
              <p className="text-gray-600">
                Dedicated project managers ensure smooth communication and delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section  */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Simple, transparent, and effective
            </p>
          </div>

          {/* Three-Step Process Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-6xl mx-auto">
            
            {/* Step 1: Post Your Project */}
            <div className="text-center p-6 flex flex-col items-center">
              <div className="mx-auto mb-6 p-4 bg-teal-600 rounded-full w-fit  flex items-center justify-center text-4xl font-extrabold text-white bg-teal-600 shadow-xl">
                1
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Post Your Project</h3>
              <p className="text-lg text-gray-600 max-w-sm">
                Describe your project needs and requirements. Our **AI** helps you create the perfect brief.
              </p>
            </div>

            {/* Step 2: Get Matched */}
            <div className="text-center p-6 flex flex-col items-center">
              <div className="mx-auto mb-6 p-4 bg-teal-600 rounded-full w-fit  flex items-center justify-center text-4xl font-extrabold text-white bg-teal-600 shadow-xl">
                2
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Get Matched</h3>
              <p className="text-lg text-gray-600 max-w-sm">
                Receive proposals from **pre-vetted agencies** that are perfect for your project.
              </p>
            </div>

            {/* Step 3: Deliver & Pay */}
            <div className="text-center p-6 flex flex-col items-center">
              <div className="mx-auto mb-6 p-4 bg-teal-600 rounded-full w-fit  flex items-center justify-center text-4xl font-extrabold text-white bg-teal-600 shadow-xl">
                3
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Deliver & Pay</h3>
              <p className="text-lg text-gray-600 max-w-sm">
                Track progress with milestones and pay securely through our **escrow system**.
              </p>
            </div>
          </div>
        </div>
      </section>

     

      {/* Pricing Section */}
<section className="py-20 bg-white">
  <div className="container mx-auto px-4">
    <div className="text-center mb-16">
      <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
        Simple, Transparent Pricing
      </h2>
      <p className="text-xl text-gray-600">Choose the plan that fits your needs</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
      {/* Free Plan */}
      <div className="bg-white border-2 border-gray-200 rounded-2xl p-8 hover:shadow-xl transition-all duration-300">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Free</h3>
        <div className="mb-6">
          <span className="text-5xl font-bold text-gray-900">$0</span>
          <span className="text-gray-600">/month</span>
        </div>
        <p className="text-gray-600 mb-6">Perfect for trying out the platform</p>
        <ul className="space-y-4 mb-8">
          <li className="flex items-start space-x-3">
            {/* Using a simple SVG checkmark for better control */}
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">Browse projects</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">Submit up to 5 proposals/month</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">Basic profile</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">Community support</span>
          </li>
        </ul>
        <a
  href="#"
  className="block w-full text-center border-2 border-teal-500 text-teal-600 font-semibold py-3 rounded-lg 
             transition-all duration-300 ease-out 
             hover:bg-teal-500 hover:text-white hover:shadow-lg hover:shadow-teal-300/50 
             focus:ring-2 focus:ring-teal-400 focus:outline-none"
>
  Get Started
</a>
      </div>

      {/* Pro Plan - Highlighted */}
      <div className=" rounded-2xl p-8 text-gray-700 relative transform scale-105 shadow-2xl border-2 border-teal-700">
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-teal-400 text-teal-900 text-white px-4 py-1 rounded-full text-sm font-bold shadow-md">
          MOST POPULAR
        </div>
        <h3 className="text-2xl font-bold mb-2">Pro</h3>
        <div className="mb-6">
          <span className="text-5xl font-bold">$49</span>
          <span className="text-gray-700">/month</span>
        </div>
        <p className="text-gray-700 mb-6">Best for growing agencies</p>
        <ul className="space-y-4 mb-8">
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span>Unlimited proposals</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span>Priority support</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span>Advanced analytics</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span>AI proposal assistant</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span>Verified badge</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span>Portfolio showcase</span>
          </li>
        </ul>
        <a href="#" className="block w-full text-center bg-teal-500 text-white font-semibold py-3 rounded-lg transition-all duration-200">
          Get Started
        </a>
      </div>

      {/* Elite Plan */}
      <div className="bg-white border-2 border-gray-200 rounded-2xl p-8 hover:shadow-xl transition-all duration-300">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Elite</h3>
        <div className="mb-6">
          <span className="text-5xl font-bold text-gray-900">$199</span>
          <span className="text-gray-600">/month</span>
        </div>
        <p className="text-gray-600 mb-6">For established agencies</p>
        <ul className="space-y-4 mb-8">
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">Everything in Pro</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">Dedicated account manager</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">Custom AI tools</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">White-label proposals</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">Priority project access</span>
          </li>
          <li className="flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big h-4 w-4 text-teal-600 mr-3 flex-shrink-0" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>
            <span className="text-gray-700">Revenue sharing program</span>
          </li>
        </ul>
        <a
  href="#"
  className="block w-full text-center border-2 border-teal-500 text-teal-600 font-semibold py-3 rounded-lg 
             transition-all duration-300 ease-out 
             hover:bg-teal-500 hover:text-white hover:shadow-lg hover:shadow-teal-300/50 
             focus:ring-2 focus:ring-teal-400 focus:outline-none"
>
  Get Started
</a>
      </div>
    </div>
  </div>
</section>

 {/* Testimonials */}
 <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Trusted by Industry Leaders
            </h2>

            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            See what our clients and agencies have to say
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Testimonial 1 */}
            <div className="bg-white p-8 rounded-xl shadow-lg">
              <div className="flex space-x-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 italic">
                "NoMinnows helped us find the perfect development team. The quality of work exceeded our expectations and the project was delivered on time."
              </p>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-semibold">
                  SC
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Sarah Chen</p>
                  <p className="text-sm text-gray-600">TechStartup Inc</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white p-8 rounded-xl shadow-lg">
              <div className="flex space-x-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 italic">
                "The vetting process really shows. Every agency we worked with was professional, skilled, and delivered exceptional results."
              </p>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-semibold">
                  MJ
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Marcus Johnson</p>
                  <p className="text-sm text-gray-600">E-Commerce Plus</p>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-white p-8 rounded-xl shadow-lg">
              <div className="flex space-x-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 italic">
                "As an agency, NoMinnows has been a game-changer. The quality of clients and projects is unmatched compared to other platforms."
              </p>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-semibold">
                  DS
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Digital Solutions Agency</p>
                  <p className="text-sm text-gray-600">San Francisco, CA</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-teal-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Find Your Perfect Match?
          </h2>
          <p className="text-xl text-teal-100 mb-10 max-w-3xl mx-auto">
            Join thousands of successful projects on NoMinnows
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href="#" className="bg-white hover:bg-gray-100 text-teal-600 font-semibold px-8 py-4 rounded-lg transition-all duration-200 inline-flex items-center justify-center space-x-2">
              <span>Start Your Project</span>
            </a>
            <a href="#" className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 border-2 border-white">
              Join as Agency
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Brand */}
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                  N
                </div>
                <span className="text-xl font-bold text-white">NoMinnows</span>
              </div>
              <p className="text-gray-400 text-sm">
                The premium marketplace for elite projects and vetted agencies.
              </p>
            </div>

            {/* For Companies */}
            <div>
              <h3 className="text-white font-semibold mb-4">For Companies</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-teal-400 transition-colors">Post Project</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Find Agencies</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Pricing</a></li>
              </ul>
            </div>

            {/* For Agencies */}
            <div>
              <h3 className="text-white font-semibold mb-4">For Agencies</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-teal-400 transition-colors">Browse Projects</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Join Platform</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Subscription Plans</a></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-white font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-teal-400 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-teal-400 transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 NoMinnows. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;