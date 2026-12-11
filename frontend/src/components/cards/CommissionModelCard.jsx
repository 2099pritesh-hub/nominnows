"use client";

import {
  Shield,
  Handshake,

} from "lucide-react";


export const  getCommissionModelDisplay = (project) => {
    const isEscrow = project?.commission_model === "escrow";
    return {
      text: isEscrow ? "Platform Escrow" : "Direct Deal",
      subtext: isEscrow ? "15% commission" : "0% commission",
      icon: isEscrow ? Shield : Handshake,
      bgColor: isEscrow ? "bg-blue-50" : "bg-green-50",
      iconColor: isEscrow ? "text-blue-600" : "text-green-600",
      textColor: isEscrow ? "text-blue-900" : "text-green-900",
      borderColor: isEscrow ? "border-blue-200" : "border-green-200"
    };
  };