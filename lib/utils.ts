import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyFull(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function formatShortDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(new Date(date));
}

/**
 * Calculate estimated employer NI for a given annual gross salary.
 * Employer NI is 13.8% on earnings above the secondary threshold (£9,100/year).
 */
export function calculateEmployerNI(annualGross: number): number {
  const SECONDARY_THRESHOLD = 9100;
  const EMPLOYER_NI_RATE = 0.138;
  if (annualGross <= SECONDARY_THRESHOLD) return 0;
  return (annualGross - SECONDARY_THRESHOLD) * EMPLOYER_NI_RATE;
}

/**
 * Calculate total annual people cost: salary + employer NI.
 */
export function calculateTotalPeopleCost(annualGross: number): number {
  return annualGross + calculateEmployerNI(annualGross);
}

/**
 * Validate UK National Insurance number format.
 * Format: two letters, six digits, one letter (A-D).
 */
export function isValidNINumber(ni: string): boolean {
  const niRegex = /^[A-CEGHJ-PR-TW-Z]{1}[A-CEGHJ-NPR-TW-Z]{1}[0-9]{6}[A-D]{1}$/i;
  // Also exclude invalid prefixes: D, F, I, Q, U, V as first letter; D, F, I, O, Q, U, V as second
  return niRegex.test(ni.replace(/\s/g, ""));
}

/**
 * Determine salary sacrifice eligibility based on UK personal allowance threshold.
 */
export function isSalarySacrificeEligible(grossSalary: number): boolean {
  // Employee must earn above personal allowance to benefit from salary sacrifice
  return grossSalary > 12570;
}
