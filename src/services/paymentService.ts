/**
 * Payment Integration Service Layer (Razorpay + Offline Payment) for B Reality.
 *
 * SECURITY & PRODUCTION MIGRATION ARCHITECTURE:
 * - Never place Razorpay key_secret in frontend code or VITE_* variables.
 * - Production Online Payment Flow:
 *   1. Frontend calls POST /api/payments/razorpay/create-order (returns order_id & public key_id).
 *   2. Razorpay Checkout modal collects payment from the seller.
 *   3. Frontend sends { razorpay_order_id, razorpay_payment_id, razorpay_signature } to
 *      POST /api/payments/razorpay/verify where Express verifies HMAC-SHA256 using server process.env.RAZORPAY_KEY_SECRET.
 *   4. Only after backend signature verification does paymentStatus become "Paid".
 * - In this static frontend phase, demo payment mode is clearly labelled and never claims
 *   a live monetary transaction was processed.
 */

import { OfflinePaymentProof, RazorpayDemoRecord } from '../types';
import { PAID_PLAN_DURATION_DAYS, PAID_PLAN_PRICE_INR } from '../utils/propertyHelpers';

export const IS_DEMO_PAYMENT_MODE: boolean =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_PAYMENTS !== 'false';

export const PAID_LISTING_PLAN = {
  id: 'paid' as const,
  name: 'Premium Plan',
  priceInr: PAID_PLAN_PRICE_INR,
  durationDays: PAID_PLAN_DURATION_DAYS
};

export const OFFLINE_PAYMENT_INSTRUCTIONS = {
  accountName: 'B Reality Estates Pvt. Ltd.',
  bankName: 'State Bank of India (Demo Placeholder)',
  accountNumber: '0000 1234 5678 9012',
  ifscCode: 'SBIN0001234',
  upiId: 'breality.payments@upi',
  amountDisplay: `₹${PAID_PLAN_PRICE_INR}`
};

export interface DemoRazorpayResult {
  success: boolean;
  message: string;
  record?: RazorpayDemoRecord;
}

/**
 * Simulates the Razorpay checkout handshake in clearly labelled Demo Mode.
 * Swap this function body with fetch('/api/payments/razorpay/create-order') + Razorpay SDK + /verify in production.
 */
export async function completeDemoRazorpayCheckout(payload: {
  sellerEmail: string;
  propertyTitle: string;
}): Promise<DemoRazorpayResult> {
  if (!IS_DEMO_PAYMENT_MODE) {
    return {
      success: false,
      message:
        'Live Razorpay checkout requires backend order creation and signature verification endpoints to be configured.'
    };
  }

  // Short delay to mirror async order creation & verification handshake
  await new Promise((resolve) => window.setTimeout(resolve, 650));

  const suffix = Date.now().toString(36).toUpperCase();
  const record: RazorpayDemoRecord = {
    orderId: `order_demo_${suffix}`,
    demoPaymentId: `pay_demo_${suffix}`,
    isDemoMode: true,
    verifiedAt: new Date().toISOString()
  };

  return {
    success: true,
    message: `Demo Payment Mode completed for "${payload.propertyTitle || 'Property'}" (${payload.sellerEmail}). No real money was charged; live Razorpay keys & server signature verification are required in production.`,
    record
  };
}

/**
 * Validates offline payment proof inputs before saving as Pending Verification.
 */
export function validateOfflinePaymentProof(input: {
  transactionId: string;
  screenshotDataUrl: string;
  screenshotFileName: string;
}): { valid: boolean; error?: string; proof?: OfflinePaymentProof } {
  const txId = input.transactionId.trim();
  if (txId.length < 6) {
    return {
      valid: false,
      error: 'Please enter a valid Transaction ID / UTR Number (at least 6 characters).'
    };
  }
  if (!input.screenshotDataUrl) {
    return {
      valid: false,
      error: 'Please upload your payment receipt or transaction screenshot.'
    };
  }

  return {
    valid: true,
    proof: {
      transactionId: txId,
      screenshotDataUrl: input.screenshotDataUrl,
      screenshotFileName: input.screenshotFileName || 'payment-proof.jpg',
      submittedAt: new Date().toISOString()
    }
  };
}
