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

// --- BLACK TIDE FUEL CONSTANTS ---
const BT_RATES = {
  wattage: {
    pump: 10,
    barrel: 10,
    refinery: 15
  },
  pollutedPumpOutMin: 0.8,  // 4 / 5 mins (48 / hr)
  clotPumpOutMin: 0.2,      // 1 / 5 mins (12 / hr)
  clotPumpOutHr: 12,
  barrelPollutedInMin: 0.4, // 2 / 5 mins (24 / hr)
  barrelClotInMin: 0.2,     // 1 / 5 mins (12 / hr)
  barrelClotOutMin: 0.8,    // 4 / 5 mins (48 / hr)
  refineryClotInHr: 40,     // 10 / 15 mins
  refineryFuelOutHr: 4      // 1 / 15 mins (10 Black Clot -> 1 Fuel)
};

const DIRECT_FUEL_PER_PUMP_HR =
  (BT_RATES.clotPumpOutHr / BT_RATES.refineryClotInHr) * BT_RATES.refineryFuelOutHr; // 1.2 Fuel/hr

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
// 1. PUMP -> BARREL -> REFINERY OPTIMIZERS
// ==========================================
const evaluateBlackTideLayout = (pP, pC, b, r) => {
  const effectiveBarrels = Math.min(b, pP * 2, pC);
  const barrelClotPerHr = effectiveBarrels * (BT_RATES.barrelClotOutMin * 60); // 48/hr per barrel
  const actualFuelPerHr = Math.min(
    r * BT_RATES.refineryFuelOutHr,
    (barrelClotPerHr / BT_RATES.refineryClotInHr) * BT_RATES.refineryFuelOutHr
  );

  const totalPumps = pP + pC;
  const totalMachines = totalPumps + b + r;
  const totalWatts =
    totalPumps * BT_RATES.wattage.pump +
    b * BT_RATES.wattage.barrel +
    r * BT_RATES.wattage.refinery;

  return {
    pollutedPumps: pP,
    clotPumps: pC,
    barrels: b,
    refineries: r,
    totalPumps,
    totalMachines,
    totalWatts,
    actualFuelPerHr
  };
};

const optimizeBlackTideByPower = (availableWatts) => {
  const clampedWatts = Math.min(MAX_POWER_WATTS, Math.max(0, availableWatts));
  const maxBarrels = Math.floor(clampedWatts / 25);

  let best = evaluateBlackTideLayout(0, 0, 0, 0);

  for (let b = 1; b <= maxBarrels; b++) {
    const pP = safeCeil(b / 2);
    const pC = b;
    const baseWatts = (pP + pC + b) * BT_RATES.wattage.pump;
    if (baseWatts >= clampedWatts) continue;

    const maxNeededRefineries = safeCeil((b * 48) / BT_RATES.refineryClotInHr);
    const maxAffordableRefineries = Math.floor(
      (clampedWatts - baseWatts) / BT_RATES.wattage.refinery
    );
    const r = Math.min(maxNeededRefineries, maxAffordableRefineries);

    if (r >= 1) {
      const candidate = evaluateBlackTideLayout(pP, pC, b, r);
      const isBetterYield = candidate.actualFuelPerHr > best.actualFuelPerHr + 1e-6;
      const isSameYieldLessPower =
        Math.abs(candidate.actualFuelPerHr - best.actualFuelPerHr) <= 1e-6 &&
        candidate.totalWatts < best.totalWatts;

      if (isBetterYield || isSameYieldLessPower) {
        best = candidate;
      }
    }
  }

  return best;
};

const optimizeBlackTideByDaily = (targetFuelPerDay) => {
  const reqFuelPerHr = Math.max(0, targetFuelPerDay) / 24;
  if (reqFuelPerHr <= 0) {
    return evaluateBlackTideLayout(0, 0, 0, 0);
  }

  const exactEffectiveBarrels = reqFuelPerHr / 4.8;
  const b = safeCeil(exactEffectiveBarrels);
  const pC = safeCeil(exactEffectiveBarrels);
  const pP = safeCeil(exactEffectiveBarrels / 2);
  const r = safeCeil(reqFuelPerHr / BT_RATES.refineryFuelOutHr);

  return evaluateBlackTideLayout(pP, pC, b, r);
};

// ==========================================
// 2. PUMP -> REFINERY (DIRECT) OPTIMIZERS
// ==========================================
const evaluateDirectLayout = (clotPumps, refineries) => {
  const actualFuelPerHr = Math.min(
    clotPumps * DIRECT_FUEL_PER_PUMP_HR,
    refineries * BT_RATES.refineryFuelOutHr
  );

  const totalMachines = clotPumps + refineries;
  const totalWatts =
    clotPumps * BT_RATES.wattage.pump +
    refineries * BT_RATES.wattage.refinery;

  return {
    clotPumps,
    refineries,
    totalMachines,
    totalWatts,
    actualFuelPerHr
  };
};

const optimizeDirectByPower = (availableWatts) => {
  const clampedWatts = Math.min(MAX_POWER_WATTS, Math.max(0, availableWatts));
  const maxPumps = Math.floor(
    (clampedWatts - BT_RATES.wattage.refinery) / BT_RATES.wattage.pump
  );

  let best = evaluateDirectLayout(0, 0);

  for (let p = 1; p <= maxPumps; p++) {
    const pWatts = p * BT_RATES.wattage.pump;
    const neededRefs = safeCeil((p * BT_RATES.clotPumpOutHr) / BT_RATES.refineryClotInHr);
    const affordableRefs = Math.floor((clampedWatts - pWatts) / BT_RATES.wattage.refinery);
    const r = Math.min(neededRefs, affordableRefs);

    if (r >= 1) {
      const candidate = evaluateDirectLayout(p, r);
      const isBetterYield = candidate.actualFuelPerHr > best.actualFuelPerHr + 1e-6;
      const isSameYieldLessPower =
        Math.abs(candidate.actualFuelPerHr - best.actualFuelPerHr) <= 1e-6 &&
        candidate.totalWatts < best.totalWatts;

      if (isBetterYield || isSameYieldLessPower) {
        best = candidate;
      }
    }
  }

  return best;
};

const optimizeDirectByDaily = (targetFuelPerDay) => {
  const reqFuelPerHr = Math.max(0, targetFuelPerDay) / 24;
  if (reqFuelPerHr <= 0) {
    return evaluateDirectLayout(0, 0);
  }

  const clotPumps = safeCeil(reqFuelPerHr / DIRECT_FUEL_PER_PUMP_HR);
  const refineries = safeCeil(reqFuelPerHr / BT_RATES.refineryFuelOutHr);

  return evaluateDirectLayout(clotPumps, refineries);
};

export default function BlackTideCalculator({ onBack }) {
  const [methodTab, setMethodTab] = useState('barrel'); // 'barrel' | 'direct'
  const [calcMode, setCalcMode] = useState('target');   // 'target' | 'custom'

  // Precomputed Min & Max Plans (auto-scale with MAX_POWER_WATTS)
  const minPlan = evaluateBlackTideLayout(1, 1, 1, 1); // 45W Min Setup
  const maxPlan = optimizeBlackTideByPower(MAX_POWER_WATTS);

  const directMinPlan = evaluateDirectLayout(1, 1);    // 25W Min Setup
  const directMaxPlan = optimizeDirectByPower(MAX_POWER_WATTS);

  // --- TAB 1: PUMP -> BARREL -> REFINERY STATE ---
  const [targetType, setTargetType] = useState('power'); // 'power' | 'daily'
  const [targetValue, setTargetValue] = useState(String(maxPlan.totalWatts || 300));
  const [customCounts, setCustomCounts] = useState({
    pollutedPumps: String(maxPlan.pollutedPumps),
    clotPumps: String(maxPlan.clotPumps),
    barrels: String(maxPlan.barrels),
    refineries: String(maxPlan.refineries)
  });

  // --- TAB 2: PUMP -> REFINERY (DIRECT) STATE ---
  const [directTargetType, setDirectTargetType] = useState('power'); // 'power' | 'daily'
  const [directTargetValue, setDirectTargetValue] = useState(
    String(directMaxPlan.totalWatts || 290)
  );
  const [directCustomCounts, setDirectCustomCounts] = useState({
    clotPumps: String(directMaxPlan.clotPumps),
    refineries: String(directMaxPlan.refineries)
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
  // TAB 1 CALCULATIONS (PUMP -> BARREL -> REFINERY)
  // ==========================================
  const parsedTarget = Math.max(0, parseFloat(targetValue) || 0);
  const plan =
    targetType === 'power'
      ? optimizeBlackTideByPower(parsedTarget)
      : optimizeBlackTideByDaily(parsedTarget);

  const exceedsPowerCap = plan.totalWatts > MAX_POWER_WATTS;
  const spareWatts =
    targetType === 'power'
      ? Math.max(0, Math.min(MAX_POWER_WATTS, parsedTarget) - plan.totalWatts)
      : 0;

  const activeClotHr = plan.actualFuelPerHr * 10;      // 40 Clot/hr = 4 Fuel/hr
  const activePollutedMin = plan.actualFuelPerHr / 12; // 4.8 Fuel/hr uses 0.4 Polluted/min
  const activeRawClotMin = plan.actualFuelPerHr / 24;  // 4.8 Fuel/hr uses 0.2 Raw Clot/min

  const cPP = Math.max(0, parseInt(customCounts.pollutedPumps, 10) || 0);
  const cPC = Math.max(0, parseInt(customCounts.clotPumps, 10) || 0);
  const cB = Math.max(0, parseInt(customCounts.barrels, 10) || 0);
  const cR = Math.max(0, parseInt(customCounts.refineries, 10) || 0);

  const stageCaps = [
    {
      key: 'pollutedPumps',
      label: 'Polluted Water Pumps',
      cap: cPP * 9.6,
      count: cPP,
      watts: cPP * BT_RATES.wattage.pump
    },
    {
      key: 'clotPumps',
      label: 'Black Clot Pumps',
      cap: cPC * 4.8,
      count: cPC,
      watts: cPC * BT_RATES.wattage.pump
    },
    {
      key: 'barrels',
      label: 'Brewing Barrels',
      cap: cB * 4.8,
      count: cB,
      watts: cB * BT_RATES.wattage.barrel
    },
    {
      key: 'refineries',
      label: 'Large Refineries',
      cap: cR * BT_RATES.refineryFuelOutHr,
      count: cR,
      watts: cR * BT_RATES.wattage.refinery
    }
  ];

  const customActualHr = Math.min(...stageCaps.map((s) => s.cap));
  const customTotalMachines = cPP + cPC + cB + cR;
  const customTotalWatts =
    (cPP + cPC) * BT_RATES.wattage.pump +
    cB * BT_RATES.wattage.barrel +
    cR * BT_RATES.wattage.refinery;

  // ==========================================
  // TAB 2 CALCULATIONS (PUMP -> REFINERY DIRECT)
  // ==========================================
  const parsedDirectTarget = Math.max(0, parseFloat(directTargetValue) || 0);
  const directPlan =
    directTargetType === 'power'
      ? optimizeDirectByPower(parsedDirectTarget)
      : optimizeDirectByDaily(parsedDirectTarget);

  const directExceedsCap = directPlan.totalWatts > MAX_POWER_WATTS;
  const directSpareWatts =
    directTargetType === 'power'
      ? Math.max(0, Math.min(MAX_POWER_WATTS, parsedDirectTarget) - directPlan.totalWatts)
      : 0;

  const directActiveClotHr = directPlan.actualFuelPerHr * 10; // 40 Clot/hr = 4 Fuel/hr

  const cDirP = Math.max(0, parseInt(directCustomCounts.clotPumps, 10) || 0);
  const cDirR = Math.max(0, parseInt(directCustomCounts.refineries, 10) || 0);

  const directStageCaps = [
    {
      key: 'clotPumps',
      label: 'Black Clot Pumps',
      cap: cDirP * DIRECT_FUEL_PER_PUMP_HR,
      count: cDirP,
      watts: cDirP * BT_RATES.wattage.pump
    },
    {
      key: 'refineries',
      label: 'Large Refineries',
      cap: cDirR * BT_RATES.refineryFuelOutHr,
      count: cDirR,
      watts: cDirR * BT_RATES.wattage.refinery
    }
  ];

  const directCustomActualHr = Math.min(...directStageCaps.map((s) => s.cap));
  const directCustomMachines = cDirP + cDirR;
  const directCustomWatts =
    cDirP * BT_RATES.wattage.pump + cDirR * BT_RATES.wattage.refinery;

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

      {/* METHOD TABS */}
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
            { id: 'barrel', label: '🛢️ Pump → Barrel → Refinery' },
            { id: 'direct', label: '⚡ Pump → Refinery' }
          ].map((tab) => {
            const isActive = methodTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setMethodTab(tab.id)}
                style={{
                  flex: 1,
                  minWidth: '180px',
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
      {/* TAB 1: PUMP -> BARREL -> REFINERY · TARGET PLANNER                 */}
      {/* ================================================================== */}
      {methodTab === 'barrel' && calcMode === 'target' && (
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
                  { label: `Min Setup (${minPlan.totalWatts}W)`, watts: minPlan.totalWatts },
                  { label: `Max Setup (${maxPlan.totalWatts}W)`, watts: maxPlan.totalWatts }
                ].map((preset) => {
                  const isActive =
                    targetType === 'power' && Math.round(parsedTarget) === preset.watts;
                  return (
                    <button
                      key={preset.watts}
                      onClick={() => {
                        setTargetType('power');
                        setTargetValue(String(preset.watts));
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
                    { id: 'daily', label: 'Fuel / Day' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setTargetType(opt.id);
                        if (opt.id === 'power') {
                          setTargetValue(
                            String(Math.min(MAX_POWER_WATTS, plan.totalWatts || minPlan.totalWatts))
                          );
                        } else {
                          setTargetValue(String(Math.round(plan.actualFuelPerHr * 24) || 96));
                        }
                      }}
                      style={{
                        flex: 1,
                        height: '46px',
                        padding: '0 10px',
                        borderRadius: '8px',
                        border: `1px solid ${targetType === opt.id ? softBlue : borderColor}`,
                        backgroundColor:
                          targetType === opt.id ? 'rgba(93, 188, 210, 0.12)' : deepBg,
                        color: targetType === opt.id ? softBlue : '#aaa',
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
                  {targetType === 'power'
                    ? `Power Budget (Max ${MAX_POWER_WATTS}W)`
                    : 'Target Fuel / 24h'}
                </label>
                <ThemedNumberInput
                  value={targetValue}
                  onChange={(val) => handlePowerClampedInput(val, targetType, setTargetValue)}
                  min={0}
                  max={targetType === 'power' ? MAX_POWER_WATTS : undefined}
                  step={targetType === 'power' ? 5 : 50}
                />
              </div>
            </div>

            {targetType === 'power' && parsedTarget > 0 && parsedTarget < minPlan.totalWatts && (
              <div style={{ marginTop: '12px', fontSize: '12px', color: softYellow }}>
                Minimum {minPlan.totalWatts}W (4 facilities) is required to run a complete Pump → Barrel → Refinery chain.
              </div>
            )}

            {exceedsPowerCap && (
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
                  This target needs <strong>{plan.totalWatts}W</strong>, which exceeds the{' '}
                  <strong>{MAX_POWER_WATTS}W</strong> cap (max {fmt(maxPlan.actualFuelPerHr * 24, 0)} Fuel/day at {maxPlan.totalWatts}W).
                </span>
                <button
                  onClick={() => {
                    setTargetType('power');
                    setTargetValue(String(maxPlan.totalWatts));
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
                  Use {maxPlan.totalWatts}W Max Setup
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
                Optimized Fuel / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(plan.actualFuelPerHr)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(plan.actualFuelPerHr / 4, 2)} every 15 mins
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Optimized Fuel / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(plan.actualFuelPerHr * 24, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(activeClotHr, 0)} Black Clot/hr refined
              </span>
            </div>

            <div
              style={{
                ...statCardStyle,
                borderLeft: `4px solid ${exceedsPowerCap ? softRed : softYellow}`
              }}
            >
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Power Used
              </span>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: exceedsPowerCap ? softRed : '#fff'
                }}
              >
                {plan.totalWatts} W
                <span style={{ fontSize: '13px', color: '#777', fontWeight: 'normal' }}>
                  {' '}/ {MAX_POWER_WATTS}W
                </span>
              </span>
              <span style={{ fontSize: '12px', color: exceedsPowerCap ? softRed : softYellow }}>
                {plan.totalMachines} facilities
                {targetType === 'power' && spareWatts > 0 ? ` · ${fmt(spareWatts, 0)}W spare` : ''}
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
                  Stage 1 · Water Pumps ({plan.totalPumps * BT_RATES.wattage.pump}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Polluted Water Pumps</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {plan.pollutedPumps}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888' }}>
                  Produces {fmt(plan.pollutedPumps * BT_RATES.pollutedPumpOutMin, 2)}/min · Uses{' '}
                  {fmt(activePollutedMin, 2)}/min
                </div>

                <div style={{ height: '1px', backgroundColor: borderColor, margin: '8px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Black Clot Pumps</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {plan.clotPumps}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888' }}>
                  Produces {fmt(plan.clotPumps * BT_RATES.clotPumpOutMin, 2)}/min · Uses{' '}
                  {fmt(activeRawClotMin, 2)}/min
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
                  Stage 2 · Brewing Barrels ({plan.barrels * BT_RATES.wattage.barrel}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Brewing Barrels</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {plan.barrels}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Produces {fmt(plan.barrels * 48, 0)} Black Clot/hr · Feeds {fmt(activeClotHr, 0)}/hr to refineries.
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
                  Stage 3 · Large Refineries ({plan.refineries * BT_RATES.wattage.refinery}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Large Refineries</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {plan.refineries}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Consumes {fmt(activeClotHr, 0)} Black Clot/hr · Produces {fmt(plan.actualFuelPerHr)} Fuel/hr.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 1: PUMP -> BARREL -> REFINERY · SETUP ANALYZER                 */}
      {/* ================================================================== */}
      {methodTab === 'barrel' && calcMode === 'custom' && (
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
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '16px'
              }}
            >
              {[
                { key: 'pollutedPumps', label: 'Polluted Water Pumps', sub: '0.8/min each · 10W' },
                { key: 'clotPumps', label: 'Black Clot Pumps', sub: '0.2/min each · 10W' },
                { key: 'barrels', label: 'Brewing Barrels', sub: '0.8 Clot/min each · 10W' },
                { key: 'refineries', label: 'Large Refineries', sub: '4 Fuel/hr each · 15W' }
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
                    value={customCounts[item.key]}
                    onChange={(val) =>
                      setCustomCounts((prev) => ({ ...prev, [item.key]: val }))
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
                Actual Fuel / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(customActualHr)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(customActualHr / 4, 2)} every 15 mins
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Actual Fuel / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(customActualHr * 24, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(customActualHr * 10, 0)} Black Clot/hr refined
              </span>
            </div>

            <div
              style={{
                ...statCardStyle,
                borderLeft: `4px solid ${customTotalWatts > MAX_POWER_WATTS ? softRed : softYellow}`
              }}
            >
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Total Power Draw
              </span>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: customTotalWatts > MAX_POWER_WATTS ? softRed : '#fff'
                }}
              >
                {customTotalWatts} W
                <span style={{ fontSize: '13px', color: '#777', fontWeight: 'normal' }}>
                  {' '}/ {MAX_POWER_WATTS}W
                </span>
              </span>
              <span
                style={{
                  fontSize: '12px',
                  color: customTotalWatts > MAX_POWER_WATTS ? softRed : softYellow
                }}
              >
                {customTotalMachines} facilities active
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
              {stageCaps.map((stage) => {
                const utilization =
                  stage.cap > 0 ? Math.min(100, (customActualHr / stage.cap) * 100) : 0;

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
      {/* TAB 2: PUMP -> REFINERY (DIRECT) · TARGET PLANNER                  */}
      {/* ================================================================== */}
      {methodTab === 'direct' && calcMode === 'target' && (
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
                  {
                    label: `Min Setup (${directMinPlan.totalWatts}W)`,
                    watts: directMinPlan.totalWatts
                  },
                  {
                    label: `Max Setup (${directMaxPlan.totalWatts}W)`,
                    watts: directMaxPlan.totalWatts
                  }
                ].map((preset) => {
                  const isActive =
                    directTargetType === 'power' &&
                    Math.round(parsedDirectTarget) === preset.watts;
                  return (
                    <button
                      key={preset.watts}
                      onClick={() => {
                        setDirectTargetType('power');
                        setDirectTargetValue(String(preset.watts));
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
                    { id: 'daily', label: 'Fuel / Day' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setDirectTargetType(opt.id);
                        if (opt.id === 'power') {
                          setDirectTargetValue(
                            String(
                              Math.min(
                                MAX_POWER_WATTS,
                                directPlan.totalWatts || directMinPlan.totalWatts
                              )
                            )
                          );
                        } else {
                          setDirectTargetValue(
                            String(Math.round(directPlan.actualFuelPerHr * 24) || 29)
                          );
                        }
                      }}
                      style={{
                        flex: 1,
                        height: '46px',
                        padding: '0 10px',
                        borderRadius: '8px',
                        border: `1px solid ${directTargetType === opt.id ? softBlue : borderColor}`,
                        backgroundColor:
                          directTargetType === opt.id ? 'rgba(93, 188, 210, 0.12)' : deepBg,
                        color: directTargetType === opt.id ? softBlue : '#aaa',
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
                  {directTargetType === 'power'
                    ? `Power Budget (Max ${MAX_POWER_WATTS}W)`
                    : 'Target Fuel / 24h'}
                </label>
                <ThemedNumberInput
                  value={directTargetValue}
                  onChange={(val) =>
                    handlePowerClampedInput(val, directTargetType, setDirectTargetValue)
                  }
                  min={0}
                  max={directTargetType === 'power' ? MAX_POWER_WATTS : undefined}
                  step={directTargetType === 'power' ? 5 : 25}
                />
              </div>
            </div>

            {directTargetType === 'power' &&
              parsedDirectTarget > 0 &&
              parsedDirectTarget < directMinPlan.totalWatts && (
                <div style={{ marginTop: '12px', fontSize: '12px', color: softYellow }}>
                  Minimum {directMinPlan.totalWatts}W (2 facilities) is required to run a direct Pump → Refinery chain.
                </div>
              )}

            {directExceedsCap && (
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
                  This target needs <strong>{directPlan.totalWatts}W</strong>, which exceeds the{' '}
                  <strong>{MAX_POWER_WATTS}W</strong> cap (max {fmt(directMaxPlan.actualFuelPerHr * 24, 0)} Fuel/day at {directMaxPlan.totalWatts}W).
                </span>
                <button
                  onClick={() => {
                    setDirectTargetType('power');
                    setDirectTargetValue(String(directMaxPlan.totalWatts));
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
                  Use {directMaxPlan.totalWatts}W Max Setup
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
                Optimized Fuel / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(directPlan.actualFuelPerHr)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(directPlan.actualFuelPerHr / 4, 2)} every 15 mins
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Optimized Fuel / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(directPlan.actualFuelPerHr * 24, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(directActiveClotHr, 0)} Black Clot/hr refined
              </span>
            </div>

            <div
              style={{
                ...statCardStyle,
                borderLeft: `4px solid ${directExceedsCap ? softRed : softYellow}`
              }}
            >
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Power Used
              </span>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: directExceedsCap ? softRed : '#fff'
                }}
              >
                {directPlan.totalWatts} W
                <span style={{ fontSize: '13px', color: '#777', fontWeight: 'normal' }}>
                  {' '}/ {MAX_POWER_WATTS}W
                </span>
              </span>
              <span style={{ fontSize: '12px', color: directExceedsCap ? softRed : softYellow }}>
                {directPlan.totalMachines} facilities
                {directTargetType === 'power' && directSpareWatts > 0
                  ? ` · ${fmt(directSpareWatts, 0)}W spare`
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
                  Stage 1 · Water Pumps ({directPlan.clotPumps * BT_RATES.wattage.pump}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Black Clot Pumps</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {directPlan.clotPumps}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Produces {fmt(directPlan.clotPumps * BT_RATES.clotPumpOutHr, 0)} Black Clot/hr (
                  {fmt(directPlan.clotPumps * BT_RATES.clotPumpOutMin, 2)}/min) · Uses{' '}
                  {fmt(directActiveClotHr, 0)}/hr.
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
                  Stage 2 · Large Refineries ({directPlan.refineries * BT_RATES.wattage.refinery}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Large Refineries</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {directPlan.refineries}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Consumes {fmt(directActiveClotHr, 0)} Black Clot/hr · Produces{' '}
                  {fmt(directPlan.actualFuelPerHr)} Fuel/hr.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: PUMP -> REFINERY (DIRECT) · SETUP ANALYZER                  */}
      {/* ================================================================== */}
      {methodTab === 'direct' && calcMode === 'custom' && (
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
                {
                  key: 'clotPumps',
                  label: 'Black Clot Pumps',
                  sub: '0.2/min (12 Clot/hr) · 10W'
                },
                {
                  key: 'refineries',
                  label: 'Large Refineries',
                  sub: '4 Fuel/hr (40 Clot/hr in) · 15W'
                }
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
                    value={directCustomCounts[item.key]}
                    onChange={(val) =>
                      setDirectCustomCounts((prev) => ({ ...prev, [item.key]: val }))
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
                Actual Fuel / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(directCustomActualHr)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(directCustomActualHr / 4, 2)} every 15 mins
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Actual Fuel / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(directCustomActualHr * 24, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(directCustomActualHr * 10, 0)} Black Clot/hr refined
              </span>
            </div>

            <div
              style={{
                ...statCardStyle,
                borderLeft: `4px solid ${directCustomWatts > MAX_POWER_WATTS ? softRed : softYellow}`
              }}
            >
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Total Power Draw
              </span>
              <span
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: directCustomWatts > MAX_POWER_WATTS ? softRed : '#fff'
                }}
              >
                {directCustomWatts} W
                <span style={{ fontSize: '13px', color: '#777', fontWeight: 'normal' }}>
                  {' '}/ {MAX_POWER_WATTS}W
                </span>
              </span>
              <span
                style={{
                  fontSize: '12px',
                  color: directCustomWatts > MAX_POWER_WATTS ? softRed : softYellow
                }}
              >
                {directCustomMachines} facilities active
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
              {directStageCaps.map((stage) => {
                const utilization =
                  stage.cap > 0 ? Math.min(100, (directCustomActualHr / stage.cap) * 100) : 0;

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