import React, { useState } from 'react';

const softBlue = '#5dbcd2';
const softRed = '#e06c75';
const softGreen = '#98c379';
const softYellow = '#e5c07b';
const cardBg = '#111118';
const deepBg = '#0b0b10';
const borderColor = '#2a2a35';

// Change this single value whenever the in-game power cap increases
const MAX_POWER_WATTS = 312;

const containerStyle = {
  padding: '0px',
  maxWidth: '1000px',
  margin: '0 auto',
  color: '#e0e0e0',
  animation: 'fadeIn 0.3s ease'
};

// --- FUEL FARM CONSTANTS ---
const FUEL_RATES = {
  wattage: {
    pump: 10,
    refinery: 15
  },
  crudePumpOutMin: 0.2,      // 12 Crude Oil / hr
  crudePumpOutHr: 12,
  mixedRefCrudeInHr: 40,
  mixedRefOutHr: 20,         // 2 Crude Oil -> 1 Mixed Fuel
  premiumRefOutHr: 4         // 25 Mixed Fuel (50 Crude Oil) -> 1 Premium Fuel
};

const safeCeil = (num) => (num <= 0 ? 0 : Math.ceil(num - 1e-9));
const fmt = (num, decimals = 1) => Number(num.toFixed(decimals)).toLocaleString();

// Custom themed number input with native browser arrows removed
const ThemedNumberInput = ({ value, onChange, min = 0, max, step = 1 }) => {
  const [isFocused, setIsFocused] = useState(false);

  const numericVal = parseFloat(value) || 0;

  const handleStep = (delta) => {
    let next = numericVal + delta;
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    onChange(String(next));
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        backgroundColor: deepBg,
        border: `1px solid ${isFocused ? softBlue : borderColor}`,
        borderRadius: '8px',
        overflow: 'hidden',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        boxShadow: isFocused ? '0 0 0 2px rgba(93, 188, 210, 0.15)' : 'none'
      }}
    >
      <button
        type="button"
        className="stepper-btn"
        onClick={() => handleStep(-step)}
        disabled={min !== undefined && numericVal <= min}
        style={{ borderRight: `1px solid ${borderColor}` }}
      >
        −
      </button>

      <input
        type="number"
        className="no-spinners"
        min={min}
        max={max}
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{
          flex: 1,
          minWidth: 0,
          width: '100%',
          height: '44px',
          padding: '0 8px',
          border: 'none',
          backgroundColor: 'transparent',
          color: '#fff',
          fontSize: '15px',
          fontWeight: 'bold',
          textAlign: 'center',
          outline: 'none'
        }}
      />

      <button
        type="button"
        className="stepper-btn"
        onClick={() => handleStep(step)}
        disabled={max !== undefined && numericVal >= max}
        style={{ borderLeft: `1px solid ${borderColor}` }}
      >
        +
      </button>
    </div>
  );
};

// ==========================================
// 1. MIXED PORTABLE FUEL OPTIMIZERS
// ==========================================
const evaluateMixedLayout = (pumps, mixedRefs) => {
  const actualMixedPerHr = Math.min(
    pumps * (FUEL_RATES.crudePumpOutHr / 2), // 6 Mixed/hr per pump
    mixedRefs * FUEL_RATES.mixedRefOutHr     // 20 Mixed/hr per refinery
  );

  const totalMachines = pumps + mixedRefs;
  const totalWatts =
    pumps * FUEL_RATES.wattage.pump +
    mixedRefs * FUEL_RATES.wattage.refinery;

  return {
    pumps,
    mixedRefs,
    totalMachines,
    totalWatts,
    actualMixedPerHr
  };
};

const optimizeMixedByPower = (availableWatts) => {
  const clampedWatts = Math.min(MAX_POWER_WATTS, Math.max(0, availableWatts));
  const maxPumps = Math.floor(
    (clampedWatts - FUEL_RATES.wattage.refinery) / FUEL_RATES.wattage.pump
  );

  let best = evaluateMixedLayout(0, 0);

  for (let p = 1; p <= maxPumps; p++) {
    const pWatts = p * FUEL_RATES.wattage.pump;
    const neededRefs = safeCeil((p * FUEL_RATES.crudePumpOutHr) / FUEL_RATES.mixedRefCrudeInHr);
    const affordableRefs = Math.floor((clampedWatts - pWatts) / FUEL_RATES.wattage.refinery);
    const rM = Math.min(neededRefs, affordableRefs);

    if (rM >= 1) {
      const candidate = evaluateMixedLayout(p, rM);
      const isBetterYield = candidate.actualMixedPerHr > best.actualMixedPerHr + 1e-6;
      const isSameYieldLessPower =
        Math.abs(candidate.actualMixedPerHr - best.actualMixedPerHr) <= 1e-6 &&
        candidate.totalWatts < best.totalWatts;

      if (isBetterYield || isSameYieldLessPower) {
        best = candidate;
      }
    }
  }

  return best;
};

const optimizeMixedByDaily = (targetMixedPerDay) => {
  const reqMixedPerHr = Math.max(0, targetMixedPerDay) / 24;
  if (reqMixedPerHr <= 0) {
    return evaluateMixedLayout(0, 0);
  }

  const pumps = safeCeil(reqMixedPerHr / 6);
  const mixedRefs = safeCeil(reqMixedPerHr / FUEL_RATES.mixedRefOutHr);

  return evaluateMixedLayout(pumps, mixedRefs);
};

// ==========================================
// 2. FULL SETUP OPTIMIZERS (Crude -> Mixed -> Premium)
// ==========================================
const evaluateFullLayout = (pumps, mixedRefs, premiumRefs) => {
  // 1 Pump = 12 Crude/hr = 6 Mixed/hr = 0.24 Premium/hr
  // 1 Mixed Ref = 20 Mixed/hr = 0.8 Premium/hr
  // 1 Premium Ref = 4 Premium/hr
  const actualPremiumPerHr = Math.min(
    pumps * 0.24,
    mixedRefs * 0.8,
    premiumRefs * FUEL_RATES.premiumRefOutHr
  );

  const totalRefineries = mixedRefs + premiumRefs;
  const totalMachines = pumps + totalRefineries;
  const totalWatts =
    pumps * FUEL_RATES.wattage.pump +
    totalRefineries * FUEL_RATES.wattage.refinery;

  return {
    pumps,
    mixedRefs,
    premiumRefs,
    totalRefineries,
    totalMachines,
    totalWatts,
    actualPremiumPerHr
  };
};

const optimizeFullByPower = (availableWatts) => {
  const clampedWatts = Math.min(MAX_POWER_WATTS, Math.max(0, availableWatts));
  const minRefWatts = FUEL_RATES.wattage.refinery * 2;
  const maxPumps = Math.floor((clampedWatts - minRefWatts) / FUEL_RATES.wattage.pump);

  let best = evaluateFullLayout(0, 0, 0);

  for (let p = 1; p <= maxPumps; p++) {
    const remAfterP = clampedWatts - p * FUEL_RATES.wattage.pump;
    const maxNeededRM = safeCeil((p * 0.24) / 0.8);
    const maxAffordableRM = Math.floor(
      (remAfterP - FUEL_RATES.wattage.refinery) / FUEL_RATES.wattage.refinery
    );
    const limitRM = Math.min(maxNeededRM, maxAffordableRM);

    for (let rM = 1; rM <= limitRM; rM++) {
      const remAfterRM = remAfterP - rM * FUEL_RATES.wattage.refinery;
      const upstreamCap = Math.min(p * 0.24, rM * 0.8);
      const neededRP = safeCeil(upstreamCap / FUEL_RATES.premiumRefOutHr);
      const affordableRP = Math.floor(remAfterRM / FUEL_RATES.wattage.refinery);
      const rP = Math.min(neededRP, affordableRP);

      if (rP >= 1) {
        const candidate = evaluateFullLayout(p, rM, rP);
        const isBetterYield = candidate.actualPremiumPerHr > best.actualPremiumPerHr + 1e-6;
        const isSameYieldLessPower =
          Math.abs(candidate.actualPremiumPerHr - best.actualPremiumPerHr) <= 1e-6 &&
          candidate.totalWatts < best.totalWatts;

        if (isBetterYield || isSameYieldLessPower) {
          best = candidate;
        }
      }
    }
  }

  return best;
};

const optimizeFullByDaily = (targetPremiumPerDay) => {
  const reqPremiumPerHr = Math.max(0, targetPremiumPerDay) / 24;
  if (reqPremiumPerHr <= 0) {
    return evaluateFullLayout(0, 0, 0);
  }

  const pumps = safeCeil(reqPremiumPerHr / 0.24);
  const mixedRefs = safeCeil(reqPremiumPerHr / 0.8);
  const premiumRefs = safeCeil(reqPremiumPerHr / FUEL_RATES.premiumRefOutHr);

  return evaluateFullLayout(pumps, mixedRefs, premiumRefs);
};

export default function FuelFarmCalculator({ onBack }) {
  const [fuelTab, setFuelTab] = useState('mixed');    // 'mixed' | 'full'
  const [calcMode, setCalcMode] = useState('target'); // 'target' | 'custom'

  // Precomputed Min & Max Plans (auto-scale with MAX_POWER_WATTS)
  const mixedMinPlan = evaluateMixedLayout(1, 1);
  const mixedMaxPlan = optimizeMixedByPower(MAX_POWER_WATTS);

  const fullMinPlan = evaluateFullLayout(1, 1, 1);
  const fullMaxPlan = optimizeFullByPower(MAX_POWER_WATTS);

  // --- TAB 1: MIXED FUEL STATE ---
  const [mixedTargetType, setMixedTargetType] = useState('power'); // 'power' | 'daily'
  const [mixedTargetValue, setMixedTargetValue] = useState(String(mixedMaxPlan.totalWatts || 290));
  const [mixedCustomCounts, setMixedCustomCounts] = useState({
    pumps: String(mixedMaxPlan.pumps),
    mixedRefs: String(mixedMaxPlan.mixedRefs)
  });

  // --- TAB 2: FULL SETUP STATE ---
  const [fullTargetType, setFullTargetType] = useState('power'); // 'power' | 'daily'
  const [fullTargetValue, setFullTargetValue] = useState(String(fullMaxPlan.totalWatts || 310));
  const [fullCustomCounts, setFullCustomCounts] = useState({
    pumps: String(fullMaxPlan.pumps),
    mixedRefs: String(fullMaxPlan.mixedRefs),
    premiumRefs: String(fullMaxPlan.premiumRefs)
  });

  // --- SHARED POWER-CLAMPED INPUT HANDLER ---
  const handlePowerClampedInput = (val, type, setter) => {
    if (val === '') {
      setter('');
      return;
    }
    if (type === 'power') {
      const num = parseFloat(val);
      if (!isNaN(num) && num > MAX_POWER_WATTS) {
        setter(String(MAX_POWER_WATTS));
        return;
      }
    }
    setter(val);
  };

  // ==========================================
  // MIXED FUEL CALCULATIONS
  // ==========================================
  const parsedMixedTarget = Math.max(0, parseFloat(mixedTargetValue) || 0);
  const mixedPlan =
    mixedTargetType === 'power'
      ? optimizeMixedByPower(parsedMixedTarget)
      : optimizeMixedByDaily(parsedMixedTarget);

  const mixedExceedsCap = mixedPlan.totalWatts > MAX_POWER_WATTS;
  const mixedSpareWatts =
    mixedTargetType === 'power'
      ? Math.max(0, Math.min(MAX_POWER_WATTS, parsedMixedTarget) - mixedPlan.totalWatts)
      : 0;
  const mixedActiveCrudeHr = mixedPlan.actualMixedPerHr * 2;

  const cMixP = Math.max(0, parseInt(mixedCustomCounts.pumps, 10) || 0);
  const cMixR = Math.max(0, parseInt(mixedCustomCounts.mixedRefs, 10) || 0);

  const mixedStageCaps = [
    {
      key: 'pumps',
      label: 'Oil Pumps',
      cap: cMixP * 6,
      count: cMixP,
      watts: cMixP * FUEL_RATES.wattage.pump
    },
    {
      key: 'mixedRefs',
      label: 'Large Refineries (Mixed Fuel)',
      cap: cMixR * FUEL_RATES.mixedRefOutHr,
      count: cMixR,
      watts: cMixR * FUEL_RATES.wattage.refinery
    }
  ];

  const mixedCustomActualHr = Math.min(...mixedStageCaps.map((s) => s.cap));
  const mixedCustomMachines = cMixP + cMixR;
  const mixedCustomWatts =
    cMixP * FUEL_RATES.wattage.pump + cMixR * FUEL_RATES.wattage.refinery;

  // ==========================================
  // FULL SETUP CALCULATIONS
  // ==========================================
  const parsedFullTarget = Math.max(0, parseFloat(fullTargetValue) || 0);
  const fullPlan =
    fullTargetType === 'power'
      ? optimizeFullByPower(parsedFullTarget)
      : optimizeFullByDaily(parsedFullTarget);

  const fullExceedsCap = fullPlan.totalWatts > MAX_POWER_WATTS;
  const fullSpareWatts =
    fullTargetType === 'power'
      ? Math.max(0, Math.min(MAX_POWER_WATTS, parsedFullTarget) - fullPlan.totalWatts)
      : 0;
  const fullActiveMixedHr = fullPlan.actualPremiumPerHr * 25;
  const fullActiveCrudeHr = fullActiveMixedHr * 2;

  const cFullP = Math.max(0, parseInt(fullCustomCounts.pumps, 10) || 0);
  const cFullRM = Math.max(0, parseInt(fullCustomCounts.mixedRefs, 10) || 0);
  const cFullRP = Math.max(0, parseInt(fullCustomCounts.premiumRefs, 10) || 0);

  const fullStageCaps = [
    {
      key: 'pumps',
      label: 'Oil Pumps',
      cap: cFullP * 0.24,
      count: cFullP,
      watts: cFullP * FUEL_RATES.wattage.pump
    },
    {
      key: 'mixedRefs',
      label: 'Large Refineries (Mixed Fuel)',
      cap: cFullRM * 0.8,
      count: cFullRM,
      watts: cFullRM * FUEL_RATES.wattage.refinery
    },
    {
      key: 'premiumRefs',
      label: 'Large Refineries (Premium Fuel)',
      cap: cFullRP * FUEL_RATES.premiumRefOutHr,
      count: cFullRP,
      watts: cFullRP * FUEL_RATES.wattage.refinery
    }
  ];

  const fullCustomActualHr = Math.min(...fullStageCaps.map((s) => s.cap));
  const fullCustomMachines = cFullP + cFullRM + cFullRP;
  const fullCustomWatts =
    cFullP * FUEL_RATES.wattage.pump +
    (cFullRM + cFullRP) * FUEL_RATES.wattage.refinery;

  const statCardStyle = {
    backgroundColor: deepBg,
    border: `1px solid ${borderColor}`,
    borderRadius: '10px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  };

  return (
    <div style={containerStyle}>
      <style>
        {`
          .no-spinners::-webkit-outer-spin-button,
          .no-spinners::-webkit-inner-spin-button {
            -webkit-appearance: none;
            margin: 0;
          }
          .no-spinners {
            -moz-appearance: textfield;
          }
          .stepper-btn {
            width: 36px;
            height: 44px;
            background: transparent;
            border: none;
            color: #888;
            font-size: 18px;
            font-weight: bold;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.15s ease, color 0.15s ease;
            flex-shrink: 0;
            user-select: none;
          }
          .stepper-btn:hover:not(:disabled) {
            background-color: rgba(93, 188, 210, 0.12);
            color: ${softBlue};
          }
          .stepper-btn:active:not(:disabled) {
            background-color: rgba(93, 188, 210, 0.22);
          }
          .stepper-btn:disabled {
            opacity: 0.25;
            cursor: not-allowed;
          }
        `}
      </style>

      {/* FUEL TYPE TABS */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '12px'
        }}
      >
        <div style={{ display: 'flex', flex: 1, gap: '10px', flexWrap: 'wrap' }}>
          {[
            { id: 'mixed', label: '⛽ Mixed Fuel' },
            { id: 'full', label: '⚙️ Full Setup' }
          ].map((tab) => {
            const isActive = fuelTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFuelTab(tab.id)}
                style={{
                  flex: 1,
                  minWidth: '140px',
                  padding: '11px 16px',
                  borderRadius: '10px',
                  border: `1px solid ${isActive ? softBlue : borderColor}`,
                  backgroundColor: isActive ? 'rgba(93, 188, 210, 0.15)' : cardBg,
                  color: isActive ? softBlue : '#888',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {onBack && (
          <button
            onClick={onBack}
            style={{
              backgroundColor: cardBg,
              color: '#aaa',
              border: `1px solid ${borderColor}`,
              padding: '11px 16px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '13px',
              whiteSpace: 'nowrap'
            }}
          >
            ← Back to Tools
          </button>
        )}
      </div>

      {/* MODE SWITCHER */}
      <div
        style={{
          display: 'flex',
          gap: '6px',
          backgroundColor: cardBg,
          padding: '5px',
          borderRadius: '10px',
          border: `1px solid ${borderColor}`,
          marginBottom: '24px'
        }}
      >
        <button
          onClick={() => setCalcMode('target')}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: '7px',
            border: 'none',
            backgroundColor: calcMode === 'target' ? softBlue : 'transparent',
            color: calcMode === 'target' ? deepBg : '#aaa',
            fontWeight: 'bold',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          🎯 Target Planner
        </button>
        <button
          onClick={() => setCalcMode('custom')}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: '7px',
            border: 'none',
            backgroundColor: calcMode === 'custom' ? softBlue : 'transparent',
            color: calcMode === 'custom' ? deepBg : '#aaa',
            fontWeight: 'bold',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          🔧 Setup Analyzer
        </button>
      </div>

      {/* ================================================================== */}
      {/* TAB 1: MIXED PORTABLE FUEL · TARGET PLANNER                        */}
      {/* ================================================================== */}
      {fuelTab === 'mixed' && calcMode === 'target' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: '12px',
              padding: '24px',
              border: `1px solid ${borderColor}`
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '18px'
              }}
            >
              <h3 style={{ margin: 0, color: '#fff', fontSize: '17px' }}>Target Output</h3>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { label: `Min Setup (${mixedMinPlan.totalWatts}W)`, watts: mixedMinPlan.totalWatts },
                  { label: `Max Setup (${mixedMaxPlan.totalWatts}W)`, watts: mixedMaxPlan.totalWatts }
                ].map((preset) => {
                  const isActive =
                    mixedTargetType === 'power' && Math.round(parsedMixedTarget) === preset.watts;
                  return (
                    <button
                      key={preset.watts}
                      onClick={() => {
                        setMixedTargetType('power');
                        setMixedTargetValue(String(preset.watts));
                      }}
                      style={{
                        backgroundColor: isActive ? 'rgba(93, 188, 210, 0.18)' : deepBg,
                        color: softBlue,
                        border: `1px solid ${isActive ? softBlue : borderColor}`,
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      ⚡ {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: '1', minWidth: '220px' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '12px',
                    color: '#888',
                    textTransform: 'uppercase',
                    fontWeight: 'bold'
                  }}
                >
                  Optimize By
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { id: 'power', label: 'Available Power (W)' },
                    { id: 'daily', label: 'Mixed Fuel / Day' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setMixedTargetType(opt.id);
                        if (opt.id === 'power') {
                          setMixedTargetValue(
                            String(
                              Math.min(MAX_POWER_WATTS, mixedPlan.totalWatts || mixedMinPlan.totalWatts)
                            )
                          );
                        } else {
                          setMixedTargetValue(
                            String(Math.round(mixedPlan.actualMixedPerHr * 24) || 144)
                          );
                        }
                      }}
                      style={{
                        flex: 1,
                        height: '46px',
                        padding: '0 10px',
                        borderRadius: '8px',
                        border: `1px solid ${mixedTargetType === opt.id ? softBlue : borderColor}`,
                        backgroundColor:
                          mixedTargetType === opt.id ? 'rgba(93, 188, 210, 0.12)' : deepBg,
                        color: mixedTargetType === opt.id ? softBlue : '#aaa',
                        fontWeight: 'bold',
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ width: '210px' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '12px',
                    color: '#888',
                    textTransform: 'uppercase',
                    fontWeight: 'bold'
                  }}
                >
                  {mixedTargetType === 'power'
                    ? `Power Budget (Max ${MAX_POWER_WATTS}W)`
                    : 'Target Mixed Fuel / 24h'}
                </label>
                <ThemedNumberInput
                  value={mixedTargetValue}
                  onChange={(val) =>
                    handlePowerClampedInput(val, mixedTargetType, setMixedTargetValue)
                  }
                  min={0}
                  max={mixedTargetType === 'power' ? MAX_POWER_WATTS : undefined}
                  step={mixedTargetType === 'power' ? 5 : 50}
                />
              </div>
            </div>

            {mixedTargetType === 'power' &&
              parsedMixedTarget > 0 &&
              parsedMixedTarget < mixedMinPlan.totalWatts && (
                <div style={{ marginTop: '12px', fontSize: '12px', color: softYellow }}>
                  Minimum {mixedMinPlan.totalWatts}W (2 facilities) is required to run a complete Mixed Fuel chain.
                </div>
              )}

            {mixedExceedsCap && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(224, 108, 117, 0.1)',
                  border: `1px solid ${softRed}`,
                  color: softRed,
                  fontSize: '13px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}
              >
                <span>
                  This target needs <strong>{mixedPlan.totalWatts}W</strong>, which exceeds the{' '}
                  <strong>{MAX_POWER_WATTS}W</strong> cap (max {fmt(mixedMaxPlan.actualMixedPerHr * 24, 0)} Mixed Fuel/day at {mixedMaxPlan.totalWatts}W).
                </span>
                <button
                  onClick={() => {
                    setMixedTargetType('power');
                    setMixedTargetValue(String(mixedMaxPlan.totalWatts));
                  }}
                  style={{
                    backgroundColor: softRed,
                    color: '#fff',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  Use {mixedMaxPlan.totalWatts}W Max Setup
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px'
            }}
          >
            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softBlue}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Optimized Mixed / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(mixedPlan.actualMixedPerHr)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(mixedPlan.actualMixedPerHr / 60, 2)} / min
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Optimized Mixed / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(mixedPlan.actualMixedPerHr * 24, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(mixedActiveCrudeHr, 0)} Crude Oil/hr refined
              </span>
            </div>

            <div
              style={{
                ...statCardStyle,
                borderLeft: `4px solid ${mixedExceedsCap ? softRed : softYellow}`
              }}
            >
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Power Used
              </span>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: mixedExceedsCap ? softRed : '#fff'
                }}
              >
                {mixedPlan.totalWatts} W
                <span style={{ fontSize: '13px', color: '#777', fontWeight: 'normal' }}>
                  {' '}/ {MAX_POWER_WATTS}W
                </span>
              </span>
              <span style={{ fontSize: '12px', color: mixedExceedsCap ? softRed : softYellow }}>
                {mixedPlan.totalMachines} facilities
                {mixedTargetType === 'power' && mixedSpareWatts > 0
                  ? ` · ${fmt(mixedSpareWatts, 0)}W spare`
                  : ''}
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: '12px',
              padding: '24px',
              border: `1px solid ${borderColor}`
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: '18px', color: '#fff', fontSize: '17px' }}>
              Optimized Facilities & Flow
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '16px'
              }}
            >
              <div style={statCardStyle}>
                <div
                  style={{
                    fontSize: '12px',
                    color: softBlue,
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Stage 1 · Water Pumps ({mixedPlan.pumps * FUEL_RATES.wattage.pump}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Oil Pumps</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {mixedPlan.pumps}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Produces {fmt(mixedPlan.pumps * FUEL_RATES.crudePumpOutHr, 0)} Crude Oil/hr ({fmt(mixedPlan.pumps * FUEL_RATES.crudePumpOutMin, 2)}/min) · Uses {fmt(mixedActiveCrudeHr, 0)}/hr.
                </div>
              </div>

              <div style={statCardStyle}>
                <div
                  style={{
                    fontSize: '12px',
                    color: softBlue,
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Stage 2 · Large Refineries ({mixedPlan.mixedRefs * FUEL_RATES.wattage.refinery}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Large Refineries</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {mixedPlan.mixedRefs}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Consumes {fmt(mixedActiveCrudeHr, 0)} Crude Oil/hr · Produces {fmt(mixedPlan.actualMixedPerHr)} Mixed Fuel/hr.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 1: MIXED PORTABLE FUEL · SETUP ANALYZER                        */}
      {/* ================================================================== */}
      {fuelTab === 'mixed' && calcMode === 'custom' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: '12px',
              padding: '24px',
              border: `1px solid ${borderColor}`
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: '18px', color: '#fff', fontSize: '17px' }}>
              Enter Your Placed Facilities
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px'
              }}
            >
              {[
                { key: 'pumps', label: 'Oil Pumps', sub: '0.2 Crude/min (12/hr) · 10W' },
                { key: 'mixedRefs', label: 'Large Refineries (Mixed)', sub: '20 Mixed/hr · 15W' }
              ].map((item) => (
                <div key={item.key}>
                  <label
                    style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontSize: '12px',
                      color: '#ccc',
                      fontWeight: 'bold'
                    }}
                  >
                    {item.label}
                  </label>
                  <div style={{ fontSize: '11px', color: '#777', marginBottom: '8px' }}>
                    {item.sub}
                  </div>
                  <ThemedNumberInput
                    value={mixedCustomCounts[item.key]}
                    onChange={(val) =>
                      setMixedCustomCounts((prev) => ({ ...prev, [item.key]: val }))
                    }
                    min={0}
                    step={1}
                  />
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px'
            }}
          >
            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softBlue}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Actual Mixed / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(mixedCustomActualHr)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(mixedCustomActualHr / 60, 2)} / min
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Actual Mixed / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(mixedCustomActualHr * 24, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(mixedCustomActualHr * 2, 0)} Crude Oil/hr refined
              </span>
            </div>

            <div
              style={{
                ...statCardStyle,
                borderLeft: `4px solid ${mixedCustomWatts > MAX_POWER_WATTS ? softRed : softYellow}`
              }}
            >
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Total Power Draw
              </span>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: mixedCustomWatts > MAX_POWER_WATTS ? softRed : '#fff'
                }}
              >
                {mixedCustomWatts} W
                <span style={{ fontSize: '13px', color: '#777', fontWeight: 'normal' }}>
                  {' '}/ {MAX_POWER_WATTS}W
                </span>
              </span>
              <span
                style={{
                  fontSize: '12px',
                  color: mixedCustomWatts > MAX_POWER_WATTS ? softRed : softYellow
                }}
              >
                {mixedCustomMachines} facilities active
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: '12px',
              padding: '24px',
              border: `1px solid ${borderColor}`
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: '18px', color: '#fff', fontSize: '17px' }}>
              Pipeline Utilization
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {mixedStageCaps.map((stage) => {
                const utilization =
                  stage.cap > 0 ? Math.min(100, (mixedCustomActualHr / stage.cap) * 100) : 0;

                const barColor =
                  stage.cap === 0 ? softRed : utilization >= 99.9 ? softGreen : softBlue;

                return (
                  <div key={stage.key}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '13px',
                        marginBottom: '6px'
                      }}
                    >
                      <span style={{ color: '#fff', fontWeight: 'bold' }}>
                        {stage.label}{' '}
                        <span style={{ color: '#777', fontWeight: 'normal' }}>
                          ({stage.count}x · {stage.watts}W)
                        </span>
                      </span>
                      <span style={{ color: barColor, fontWeight: 'bold' }}>
                        {fmt(utilization, 0)}% load
                      </span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: '8px',
                        backgroundColor: deepBg,
                        borderRadius: '4px',
                        overflow: 'hidden',
                        border: `1px solid ${borderColor}`
                      }}
                    >
                      <div
                        style={{
                          width: `${utilization}%`,
                          height: '100%',
                          backgroundColor: barColor,
                          transition: 'width 0.25s ease'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: FULL SETUP (Crude -> Mixed -> Premium) · TARGET PLANNER     */}
      {/* ================================================================== */}
      {fuelTab === 'full' && calcMode === 'target' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: '12px',
              padding: '24px',
              border: `1px solid ${borderColor}`
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '18px'
              }}
            >
              <h3 style={{ margin: 0, color: '#fff', fontSize: '17px' }}>Target Output</h3>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { label: `Min Setup (${fullMinPlan.totalWatts}W)`, watts: fullMinPlan.totalWatts },
                  { label: `Max Setup (${fullMaxPlan.totalWatts}W)`, watts: fullMaxPlan.totalWatts }
                ].map((preset) => {
                  const isActive =
                    fullTargetType === 'power' && Math.round(parsedFullTarget) === preset.watts;
                  return (
                    <button
                      key={preset.watts}
                      onClick={() => {
                        setFullTargetType('power');
                        setFullTargetValue(String(preset.watts));
                      }}
                      style={{
                        backgroundColor: isActive ? 'rgba(93, 188, 210, 0.18)' : deepBg,
                        color: softBlue,
                        border: `1px solid ${isActive ? softBlue : borderColor}`,
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      ⚡ {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: '1', minWidth: '220px' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '12px',
                    color: '#888',
                    textTransform: 'uppercase',
                    fontWeight: 'bold'
                  }}
                >
                  Optimize By
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { id: 'power', label: 'Available Power (W)' },
                    { id: 'daily', label: 'Premium Fuel / Day' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setFullTargetType(opt.id);
                        if (opt.id === 'power') {
                          setFullTargetValue(
                            String(
                              Math.min(MAX_POWER_WATTS, fullPlan.totalWatts || fullMinPlan.totalWatts)
                            )
                          );
                        } else {
                          setFullTargetValue(
                            String(Math.round(fullPlan.actualPremiumPerHr * 24) || 6)
                          );
                        }
                      }}
                      style={{
                        flex: 1,
                        height: '46px',
                        padding: '0 10px',
                        borderRadius: '8px',
                        border: `1px solid ${fullTargetType === opt.id ? softBlue : borderColor}`,
                        backgroundColor:
                          fullTargetType === opt.id ? 'rgba(93, 188, 210, 0.12)' : deepBg,
                        color: fullTargetType === opt.id ? softBlue : '#aaa',
                        fontWeight: 'bold',
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ width: '210px' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '12px',
                    color: '#888',
                    textTransform: 'uppercase',
                    fontWeight: 'bold'
                  }}
                >
                  {fullTargetType === 'power'
                    ? `Power Budget (Max ${MAX_POWER_WATTS}W)`
                    : 'Target Premium / 24h'}
                </label>
                <ThemedNumberInput
                  value={fullTargetValue}
                  onChange={(val) =>
                    handlePowerClampedInput(val, fullTargetType, setFullTargetValue)
                  }
                  min={0}
                  max={fullTargetType === 'power' ? MAX_POWER_WATTS : undefined}
                  step={fullTargetType === 'power' ? 5 : 10}
                />
              </div>
            </div>

            {fullTargetType === 'power' &&
              parsedFullTarget > 0 &&
              parsedFullTarget < fullMinPlan.totalWatts && (
                <div style={{ marginTop: '12px', fontSize: '12px', color: softYellow }}>
                  Minimum {fullMinPlan.totalWatts}W (3 facilities) is required to run a complete Crude-to-Premium chain.
                </div>
              )}

            {fullExceedsCap && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(224, 108, 117, 0.1)',
                  border: `1px solid ${softRed}`,
                  color: softRed,
                  fontSize: '13px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}
              >
                <span>
                  This target needs <strong>{fullPlan.totalWatts}W</strong>, which exceeds the{' '}
                  <strong>{MAX_POWER_WATTS}W</strong> cap (max {fmt(fullMaxPlan.actualPremiumPerHr * 24, 0)} Premium Fuel/day at {fullMaxPlan.totalWatts}W).
                </span>
                <button
                  onClick={() => {
                    setFullTargetType('power');
                    setFullTargetValue(String(fullMaxPlan.totalWatts));
                  }}
                  style={{
                    backgroundColor: softRed,
                    color: '#fff',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  Use {fullMaxPlan.totalWatts}W Max Setup
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px'
            }}
          >
            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softBlue}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Optimized Premium / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(fullPlan.actualPremiumPerHr, 2)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(fullPlan.actualPremiumPerHr / 4, 2)} every 15 mins
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Optimized Premium / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(fullPlan.actualPremiumPerHr * 24, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(fullActiveMixedHr, 0)} Mixed Fuel/hr refined
              </span>
            </div>

            <div
              style={{
                ...statCardStyle,
                borderLeft: `4px solid ${fullExceedsCap ? softRed : softYellow}`
              }}
            >
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Power Used
              </span>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: fullExceedsCap ? softRed : '#fff'
                }}
              >
                {fullPlan.totalWatts} W
                <span style={{ fontSize: '13px', color: '#777', fontWeight: 'normal' }}>
                  {' '}/ {MAX_POWER_WATTS}W
                </span>
              </span>
              <span style={{ fontSize: '12px', color: fullExceedsCap ? softRed : softYellow }}>
                {fullPlan.totalMachines} facilities
                {fullTargetType === 'power' && fullSpareWatts > 0
                  ? ` · ${fmt(fullSpareWatts, 0)}W spare`
                  : ''}
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: '12px',
              padding: '24px',
              border: `1px solid ${borderColor}`
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: '18px', color: '#fff', fontSize: '17px' }}>
              Optimized Facilities & Flow
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '16px'
              }}
            >
              <div style={statCardStyle}>
                <div
                  style={{
                    fontSize: '12px',
                    color: softBlue,
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Stage 1 · Water Pumps ({fullPlan.pumps * FUEL_RATES.wattage.pump}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Oil Pumps</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {fullPlan.pumps}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Produces {fmt(fullPlan.pumps * FUEL_RATES.crudePumpOutHr, 0)} Crude Oil/hr ({fmt(fullPlan.pumps * FUEL_RATES.crudePumpOutMin, 2)}/min) · Uses {fmt(fullActiveCrudeHr, 0)}/hr.
                </div>
              </div>

              <div style={statCardStyle}>
                <div
                  style={{
                    fontSize: '12px',
                    color: softBlue,
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Stage 2 · Mixed Refineries ({fullPlan.mixedRefs * FUEL_RATES.wattage.refinery}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Large Refineries</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {fullPlan.mixedRefs}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Produces {fmt(fullActiveMixedHr, 0)} Mixed Fuel/hr (max {fmt(fullPlan.mixedRefs * FUEL_RATES.mixedRefOutHr, 0)}/hr) for Stage 3.
                </div>
              </div>

              <div style={statCardStyle}>
                <div
                  style={{
                    fontSize: '12px',
                    color: softBlue,
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Stage 3 · Premium Refineries ({fullPlan.premiumRefs * FUEL_RATES.wattage.refinery}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Large Refineries</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {fullPlan.premiumRefs}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Consumes {fmt(fullActiveMixedHr, 0)} Mixed Fuel/hr · Produces {fmt(fullPlan.actualPremiumPerHr, 2)} Premium Fuel/hr.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: FULL SETUP (Crude -> Mixed -> Premium) · SETUP ANALYZER     */}
      {/* ================================================================== */}
      {fuelTab === 'full' && calcMode === 'custom' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: '12px',
              padding: '24px',
              border: `1px solid ${borderColor}`
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: '18px', color: '#fff', fontSize: '17px' }}>
              Enter Your Placed Facilities
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '16px'
              }}
            >
              {[
                { key: 'pumps', label: 'Oil Pumps', sub: '0.2 Crude/min (12/hr) · 10W' },
                { key: 'mixedRefs', label: 'Large Refineries (Mixed)', sub: '20 Mixed/hr · 15W' },
                { key: 'premiumRefs', label: 'Large Refineries (Premium)', sub: '4 Premium/hr · 15W' }
              ].map((item) => (
                <div key={item.key}>
                  <label
                    style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontSize: '12px',
                      color: '#ccc',
                      fontWeight: 'bold'
                    }}
                  >
                    {item.label}
                  </label>
                  <div style={{ fontSize: '11px', color: '#777', marginBottom: '8px' }}>
                    {item.sub}
                  </div>
                  <ThemedNumberInput
                    value={fullCustomCounts[item.key]}
                    onChange={(val) =>
                      setFullCustomCounts((prev) => ({ ...prev, [item.key]: val }))
                    }
                    min={0}
                    step={1}
                  />
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px'
            }}
          >
            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softBlue}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Actual Premium / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(fullCustomActualHr, 2)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(fullCustomActualHr / 4, 2)} every 15 mins
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Actual Premium / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(fullCustomActualHr * 24, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(fullCustomActualHr * 25, 0)} Mixed Fuel/hr refined
              </span>
            </div>

            <div
              style={{
                ...statCardStyle,
                borderLeft: `4px solid ${fullCustomWatts > MAX_POWER_WATTS ? softRed : softYellow}`
              }}
            >
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Total Power Draw
              </span>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: fullCustomWatts > MAX_POWER_WATTS ? softRed : '#fff'
                }}
              >
                {fullCustomWatts} W
                <span style={{ fontSize: '13px', color: '#777', fontWeight: 'normal' }}>
                  {' '}/ {MAX_POWER_WATTS}W
                </span>
              </span>
              <span
                style={{
                  fontSize: '12px',
                  color: fullCustomWatts > MAX_POWER_WATTS ? softRed : softYellow
                }}
              >
                {fullCustomMachines} facilities active
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: '12px',
              padding: '24px',
              border: `1px solid ${borderColor}`
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: '18px', color: '#fff', fontSize: '17px' }}>
              Pipeline Utilization
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {fullStageCaps.map((stage) => {
                const utilization =
                  stage.cap > 0 ? Math.min(100, (fullCustomActualHr / stage.cap) * 100) : 0;

                const barColor =
                  stage.cap === 0 ? softRed : utilization >= 99.9 ? softGreen : softBlue;

                return (
                  <div key={stage.key}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '13px',
                        marginBottom: '6px'
                      }}
                    >
                      <span style={{ color: '#fff', fontWeight: 'bold' }}>
                        {stage.label}{' '}
                        <span style={{ color: '#777', fontWeight: 'normal' }}>
                          ({stage.count}x · {stage.watts}W)
                        </span>
                      </span>
                      <span style={{ color: barColor, fontWeight: 'bold' }}>
                        {fmt(utilization, 0)}% load
                      </span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: '8px',
                        backgroundColor: deepBg,
                        borderRadius: '4px',
                        overflow: 'hidden',
                        border: `1px solid ${borderColor}`
                      }}
                    >
                      <div
                        style={{
                          width: `${utilization}%`,
                          height: '100%',
                          backgroundColor: barColor,
                          transition: 'width 0.25s ease'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}