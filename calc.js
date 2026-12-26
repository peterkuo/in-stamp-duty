'use strict';

// Indian State Property Stamp Duty & Registration Fee Engine (FY2025–2026 baseline)
// Pure deterministic calculation module for browser & Node.js unit tests.

const STATES = Object.freeze(['MH', 'KA', 'DL', 'TN', 'UP', 'GJ']);
const BUYERS = Object.freeze(['female', 'joint', 'male']);
const MH_ZONES = Object.freeze(['mumbai', 'pune', 'other']);
const DL_ZONES = Object.freeze(['mcd', 'ndmc']);

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 1,
  stateCode: 'MH',
  mhZone: 'mumbai',
  dlZone: 'mcd',
  buyer: 'female',
  valueLakhs: 75
});

function clamp(n, min, max, fallback) {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}

function normalizeConfig(raw = {}) {
  const stateCode = STATES.includes(raw.stateCode) ? raw.stateCode : DEFAULT_CONFIG.stateCode;
  const mhZone = MH_ZONES.includes(raw.mhZone) ? raw.mhZone : DEFAULT_CONFIG.mhZone;
  const dlZone = DL_ZONES.includes(raw.dlZone) ? raw.dlZone : DEFAULT_CONFIG.dlZone;
  const buyer = BUYERS.includes(raw.buyer) ? raw.buyer : DEFAULT_CONFIG.buyer;
  const valueLakhs = Math.round(clamp(raw.valueLakhs, 1, 5000, DEFAULT_CONFIG.valueLakhs) * 10) / 10;
  return { schemaVersion: 1, stateCode, mhZone, dlZone, buyer, valueLakhs };
}

function computeSingle(cfg, buyerOverride) {
  const buyer = BUYERS.includes(buyerOverride) ? buyerOverride : cfg.buyer;
  const propertyValue = Math.round(cfg.valueLakhs * 100000);
  let baseStampRate = 0;
  let baseStampDuty = 0;
  let surchargeCess = 0;
  let stampDutyTotal = 0;
  let regFee = 0;
  let regRatePct = 0;
  const flags = {
    mhRegCapped: false,
    upCapExceeded: false,
    tnSmallCapApplied: false,
    gjFemaleWaived: false,
    kaNoRebate: false,
    delhiPastingFee: false
  };

  switch (cfg.stateCode) {
    case 'MH': {
      // Maharashtra: Mumbai (6% M / 5% F), Pune/Nagpur (7% M / 6% F), Rest of MH (5% M / 4% F)
      // 1% female rebate applies only to exclusive female or all-female joint ownership.
      const maleRate = cfg.mhZone === 'pune' ? 7 : cfg.mhZone === 'other' ? 5 : 6;
      baseStampRate = buyer === 'female' ? maleRate - 1 : maleRate;
      baseStampDuty = Math.round(propertyValue * (baseStampRate / 100));
      stampDutyTotal = baseStampDuty;
      if (propertyValue > 3000000) {
        regFee = 30000;
        regRatePct = (regFee / propertyValue) * 100;
        flags.mhRegCapped = true;
      } else {
        regRatePct = 1;
        regFee = Math.round(propertyValue * 0.01);
      }
      break;
    }

    case 'KA': {
      // Karnataka: <=20L -> 2%, >20L..45L -> 3%, >45L -> 5%
      // +10% cess + 2% urban/BBMP surcharge on stamp duty (+12% of base stamp duty)
      // Registration fee revised to flat 2% (Aug 2025); no gender-based rebate.
      baseStampRate = propertyValue <= 2000000 ? 2 : propertyValue <= 4500000 ? 3 : 5;
      baseStampDuty = Math.round(propertyValue * (baseStampRate / 100));
      surchargeCess = Math.round(baseStampDuty * 0.12);
      stampDutyTotal = baseStampDuty + surchargeCess;
      regRatePct = 2;
      regFee = Math.round(propertyValue * 0.02);
      flags.kaNoRebate = true;
      break;
    }

    case 'DL': {
      // Delhi: MCD (6% M / 4% F / 5% Joint), NDMC (5.5% M / 3.5% F / 4.5% Joint)
      // Registration: 1% + ₹100 pasting fee
      const maleRate = cfg.dlZone === 'ndmc' ? 5.5 : 6;
      baseStampRate = buyer === 'female' ? maleRate - 2 : buyer === 'joint' ? maleRate - 1 : maleRate;
      baseStampDuty = Math.round(propertyValue * (baseStampRate / 100));
      stampDutyTotal = baseStampDuty;
      regRatePct = 1;
      regFee = Math.round(propertyValue * 0.01) + 100;
      flags.delhiPastingFee = true;
      break;
    }

    case 'TN': {
      // Tamil Nadu: 7% stamp duty; 4% registration fee (3% if female sole & value <= ₹10 Lakh)
      baseStampRate = 7;
      baseStampDuty = Math.round(propertyValue * 0.07);
      stampDutyTotal = baseStampDuty;
      if (buyer === 'female' && propertyValue <= 1000000) {
        regRatePct = 3;
        flags.tnSmallCapApplied = true;
      } else {
        regRatePct = 4;
      }
      regFee = Math.round(propertyValue * (regRatePct / 100));
      break;
    }

    case 'UP': {
      // Uttar Pradesh: 7% M; 1% female rebate (6% F, 6.5% Joint) only up to ₹1 Crore (₹100 Lakhs)
      // Registration fee: 1% flat
      const withinCap = propertyValue <= 10000000;
      if (!withinCap && buyer !== 'male') flags.upCapExceeded = true;
      if (withinCap) {
        baseStampRate = buyer === 'female' ? 6 : buyer === 'joint' ? 6.5 : 7;
      } else {
        baseStampRate = 7;
      }
      baseStampDuty = Math.round(propertyValue * (baseStampRate / 100));
      stampDutyTotal = baseStampDuty;
      regRatePct = 1;
      regFee = Math.round(propertyValue * 0.01);
      break;
    }

    case 'GJ': {
      // Gujarat: 4.9% residential stamp duty (3.5% basic + 1.4% surcharge);
      // Registration fee: 1% for male/joint, 0% (waived) for sole/all-female buyers.
      baseStampRate = 4.9;
      baseStampDuty = Math.round(propertyValue * 0.049);
      stampDutyTotal = baseStampDuty;
      if (buyer === 'female') {
        regRatePct = 0;
        regFee = 0;
        flags.gjFemaleWaived = true;
      } else {
        regRatePct = 1;
        regFee = Math.round(propertyValue * 0.01);
      }
      break;
    }
  }

  const totalCharges = stampDutyTotal + regFee;
  const effectiveStampPct = propertyValue > 0 ? (stampDutyTotal / propertyValue) * 100 : 0;
  const effectiveTotalPct = propertyValue > 0 ? (totalCharges / propertyValue) * 100 : 0;

  return {
    buyer,
    propertyValue,
    baseStampRate,
    baseStampDuty,
    surchargeCess,
    stampDutyTotal,
    effectiveStampPct,
    regRatePct,
    regFee,
    totalCharges,
    effectiveTotalPct,
    flags
  };
}

function calculateStampDuty(raw = {}) {
  const config = normalizeConfig(raw);
  const male = computeSingle(config, 'male');
  const joint = computeSingle(config, 'joint');
  const female = computeSingle(config, 'female');
  const byBuyer = { male, joint, female };
  const active = byBuyer[config.buyer];
  const savingsVsMale = Math.max(0, male.totalCharges - active.totalCharges);
  const maxFemaleSavings = Math.max(0, male.totalCharges - female.totalCharges);

  return {
    config,
    active,
    male,
    joint,
    female,
    savingsVsMale,
    maxFemaleSavings
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    STATES,
    BUYERS,
    MH_ZONES,
    DL_ZONES,
    DEFAULT_CONFIG,
    normalizeConfig,
    calculateStampDuty
  };
}
