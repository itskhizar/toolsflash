/**
 * Centralized feature flags for ToolsFlash.
 * Keep monetization, schema toggles, and safety caps in one place so changes
 * never require touching individual tool pages.
 */
export interface FeatureFlags {
  /** Future paid tier toggle (no billing or backend active today). */
  enablePremiumTier: boolean;
  /** Show link to /pricing/ placeholder route in secondary navigation. */
  enablePricingPage: boolean;
  /** Emit FAQPage JSON-LD where a real visible FAQ exists (easy single-switch removal). */
  enableFaqSchema: boolean;
  /** Emit HowTo JSON-LD matching visible numbered steps. */
  enableHowToSchema: boolean;
  /** Hard safety ceiling (MB) for browser ffmpeg.wasm video/audio processing. */
  videoHardLimitMb: number;
  /** Soft warning threshold (MB) for browser ffmpeg.wasm (mobile RAM guidance). */
  videoSoftWarningMb: number;
  /** Soft warning threshold (MB) for browser PDF/image processing. */
  fileSoftWarningMb: number;
}

export const FEATURES: FeatureFlags = {
  enablePremiumTier: false,
  enablePricingPage: true,
  enableFaqSchema: true,
  enableHowToSchema: true,
  videoHardLimitMb: 200,
  videoSoftWarningMb: 50,
  fileSoftWarningMb: 100,
};

export type ToolTier = 'free' | 'premium';
export type ToolStatus = 'live' | 'planned';
export type ToolSource = 'registry' | 'directus';
