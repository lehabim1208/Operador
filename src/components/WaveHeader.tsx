/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ArrowLeft, Landmark } from "lucide-react";

interface WaveHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton: boolean;
  onBack: () => void;
  stepNumber?: number;
  totalSteps?: number;
}

export default function WaveHeader({
  title,
  subtitle,
  showBackButton,
  onBack,
  stepNumber,
  totalSteps,
}: WaveHeaderProps) {
  return (
    <div className="relative w-full overflow-hidden select-none" id="wave-header-container">
      {/* Wave Background using SVG for perfect curves and gradient */}
      <div className="absolute inset-0 bg-gradient-to-tr from-brand-purple via-brand-blue to-brand-cyan h-48" />
      
      {/* SVG Wave Bottom */}
      <svg
        className="absolute bottom-0 w-full h-12 text-white fill-current"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        id="wave-svg"
      >
        <path d="M0,32L120,42.7C240,53,480,75,720,74.7C960,75,1200,53,1320,42.7L1440,32L1440,120L1320,120C1200,120,960,120,720,120C480,120,240,120,120,120L0,120Z"></path>
      </svg>

      {/* Header Content */}
      <div className="relative z-10 px-6 pt-5 pb-10 text-white">
        {/* Top bar with back button & progress */}
        <div className="flex items-center justify-between h-8 mb-4">
          {showBackButton ? (
            <button
              onClick={onBack}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 transition-colors focus:outline-none"
              id="back-button"
              aria-label="Volver"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
          ) : (
            <div className="w-8" />
          )}

          {/* Logo / Branding */}
          <div className="flex items-center gap-1.5" id="brand-logo">
            <div className="p-1.5 rounded-lg bg-white/15 backdrop-blur-sm">
              <Landmark className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold tracking-wider text-sm">SMARTGO</span>
          </div>

          {/* Step indicator */}
          {stepNumber !== undefined && totalSteps !== undefined && stepNumber > 0 ? (
            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm">
              {stepNumber}/{totalSteps}
            </span>
          ) : (
            <div className="w-8" />
          )}
        </div>

        {/* Dynamic Titles */}
        <div className="mt-2 text-center animate-fade-in" id="header-text">
          <h1 className="font-display text-xl font-bold tracking-tight text-white mb-1 drop-shadow-sm">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-white/80 font-sans tracking-wide">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
