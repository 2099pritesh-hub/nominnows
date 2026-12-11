"use client";

import React, { useState, useEffect, use } from "react";


import { fetchAdminStatsCardsDetails } from "@/utils/api";

import { StatCard, ActionButton } from "./DashboardWidgets";
import {
  Users,
  Briefcase,
  DollarSign,
  BarChart2,
  CheckCircle,
  MessageSquare,
  Ban,
  Clock,
  ListTodo,
  ShieldCheck,
  Folder,
  FolderKanban,
  FileText,
  Coins,
  Building2,
  Handshake
} from "lucide-react";

const DashboardAdmin = ({  formatCurrency }) => {

  const [stats, setStats] = useState(null)

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const loadData = async () => {
    try {
      const statsData = await fetchAdminStatsCardsDetails(token);
      console.log("statsData =>", statsData);
      setStats(statsData)
    } catch (e) {
      console.error("Error while fetching data:", e);
    }
  };


  useEffect(() => {
    loadData()
  }, [])
  return (
    <>
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
    <StatCard 
      title="Total Users" 
      value={stats?.total_user} 
      Icon={Users} 
      color="text-indigo-600" 
    />

    <StatCard 
      title="Active Projects" 
      value={stats?.active_project} 
      Icon={FolderKanban} 
      color="text-blue-600" 
    />

    <StatCard 
      title="Hired Projects" 
      value={stats?.hired_project} 
      Icon={FolderKanban} 
      color="text-yellow-600" 
    />

    <StatCard 
      title="Proposals Submitted" 
      value={stats?.proposal_count} 
      Icon={FileText} 
      color="text-cyan-600" 
    />

    <StatCard 
      title="Proposals ShortListed" 
      value={stats?.hired_proposal} 
      Icon={FileText} 
      color="text-green-600" 
    />

    <StatCard 
      title="Delivered Projects" 
      value={stats?.delivered_project} 
      Icon={CheckCircle} 
      color="text-emerald-600" 
    />

    <StatCard 
      title="Total Revenue" 
      value={formatCurrency(stats?.total_revenue)} 
      Icon={Coins} 
      color="text-purple-600" 
    />

    <StatCard 
      title="Active Companies" 
      value={stats?.active_companies} 
      Icon={Building2} 
      color="text-orange-600" 
    />

    <StatCard 
      title="Active Agencies" 
      value={stats?.active_agencies} 
      Icon={Handshake} 
      color="text-teal-600" 
    />
    </section>

    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 px-6 mb-6">
      <div className="bg-white p-6 rounded-xl shadow-md lg:col-span-2">
        <h3 className="text-xl font-semibold mb-4 text-gray-700">Admin Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ActionButton label="Review Applications" icon={CheckCircle} href="/admin/applications" />
          <ActionButton label="Manage Users" icon={Users} href="/admin/users" />
          <ActionButton label="View All Projects" icon={ListTodo} href="/projects" />
          <ActionButton label="Resolve Disputes" icon={MessageSquare} href="/admin/disputes" />
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-semibold mb-4 text-gray-700">System Alerts</h3>
        <div className="space-y-3">
          <div className="flex items-start space-x-2 text-sm p-3 bg-yellow-50 rounded-lg">
            <Clock className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-gray-700">3 pending agency applications</p>
              <p className="text-gray-600 text-xs text-gray-700">Requires your review to approve new agencies.</p>
            </div>
          </div>
          <div className="flex items-start space-x-2 text-sm p-3 bg-red-50 rounded-lg">
            <Ban className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-gray-700">2 reported projects</p>
              <p className="text-gray-600 text-xs text-gray-700">Immediate investigation needed for compliance.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="px-6 pb-6">
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-700">Recent System Activity</h3>
        <div className="space-y-4">
          <div className="flex items-start space-x-2 text-sm">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-gray-700"><span className="font-medium text-gray-700">Approved agency application</span> for "Tech Solutions Inc."</p>
              <p className="text-gray-500 text-xs text-gray-700">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-start space-x-2 text-sm">
            <ShieldCheck className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-gray-700"><span className="font-medium text-gray-700">Completed security audit</span> for payment system.</p>
              <p className="text-gray-500 text-xs text-gray-700">1 day ago</p>
            </div>
          </div>
          <div className="flex items-start space-x-2 text-sm">
            <Users className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-gray-700"><span className="font-medium text-gray-700">15 new user registrations</span> in the last 24 hours.</p>
              <p className="text-gray-500 text-xs text-gray-700">2 days ago</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>
  )
}

export default DashboardAdmin;
