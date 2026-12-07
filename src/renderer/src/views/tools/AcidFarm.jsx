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

// --- ACID FARM CONSTANTS (per minute) ---
const ACID_RATES = {
  wattage: {
    pump: 10,
    purifier: 10,
    barrel: 10
  },
  dirtyPumpOut: 4.8,        // 24 / 5 mins
  pollutedPumpOut: 0.8,     // 4 / 5 mins
  purifierDirtyIn: 8,
  purifierWaterOut: 4,
  purifierPollutedIn: 8,
  purifierImpureOut: 4,
  barrelWaterIn: 2,
  barrelImpureIn: 2,
  barrelAcidOut: 0.2        // 1 / 5 mins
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

// Computes exact output and power for a given machine layout (assuming balanced shared flow)
const evaluateAcidLayout = (pP, pD, uI, uW, b) => {
  const actualAcidPerMin = Math.min(
    (pP * ACID_RATES.pollutedPumpOut) / 20,
    (pD * ACID_RATES.dirtyPumpOut) / 20,
    (uI * ACID_RATES.purifierImpureOut) / 10,
    (uW * ACID_RATES.purifierWaterOut) / 10,
    b * ACID_RATES.barrelAcidOut
  );

  const totalPumps = pP + pD;
  const totalPurifiers = uI + uW;
  const totalMachines = totalPumps + totalPurifiers + b;
  const totalWatts =
    totalPumps * ACID_RATES.wattage.pump +
    totalPurifiers * ACID_RATES.wattage.purifier +
    b * ACID_RATES.wattage.barrel;

  return {
    pollutedPumps: pP,
    dirtyPumps: pD,
    impurePurifiers: uI,
    waterPurifiers: uW,
    barrels: b,
    totalPumps,
    totalPurifiers,
    totalMachines,
    totalWatts,
    actualAcidPerMin
  };
};

// Finds the highest-yield, lowest-wattage machine split that fits inside a watt budget
const optimizeAcidByPower = (availableWatts) => {
  const clampedWatts = Math.min(MAX_POWER_WATTS, Math.max(0, availableWatts));
  const maxMachines = Math.floor(clampedWatts / 10);

  let best = evaluateAcidLayout(0, 0, 0, 0, 0);

  for (let pP = 1; pP <= maxMachines; pP++) {
    const targetRate = pP * 0.04; // 1 polluted pump = 0.04 Acid/min
    const pD = safeCeil(targetRate / 0.24);
    const uI = safeCeil(targetRate / 0.4);
    const uW = safeCeil(targetRate / 0.4);
    const b = safeCeil(targetRate / 0.2);

    const total = pP + pD + uI + uW + b;
    if (total <= maxMachines) {
      best = evaluateAcidLayout(pP, pD, uI, uW, b);
    }
  }

  return best;
};

// Finds the minimum machine split to meet or exceed a target Acid/day
const optimizeAcidByDaily = (targetAcidPerDay) => {
  const reqAcidPerMin = Math.max(0, targetAcidPerDay) / 1440;
  if (reqAcidPerMin <= 0) {
    return evaluateAcidLayout(0, 0, 0, 0, 0);
  }

  const pP = safeCeil(reqAcidPerMin / 0.04);
  const pD = safeCeil(reqAcidPerMin / 0.24);
  const uI = safeCeil(reqAcidPerMin / 0.4);
  const uW = safeCeil(reqAcidPerMin / 0.4);
  const b = safeCeil(reqAcidPerMin / 0.2);

  return evaluateAcidLayout(pP, pD, uI, uW, b);
};

export default function FarmCalculator({ onBack }) {
  const [calcMode, setCalcMode] = useState('target'); // 'target' | 'custom'

  const maxPlan = optimizeAcidByPower(MAX_POWER_WATTS);

  // --- TARGET PLANNER STATE ---
  const [targetType, setTargetType] = useState('power'); // 'power' | 'daily'
  const [targetValue, setTargetValue] = useState('160');

  // --- CUSTOM SETUP ANALYZER STATE ---
  const [customCounts, setCustomCounts] = useState({
    pollutedPumps: '10',
    dirtyPumps: '2',
    impurePurifiers: '1',
    waterPurifiers: '1',
    barrels: '2'
  });

  // ==========================================
  // 1. TARGET PLANNER CALCULATION
  // ==========================================
  const parsedTarget = Math.max(0, parseFloat(targetValue) || 0);

  const plan =
    targetType === 'power'
      ? optimizeAcidByPower(parsedTarget)
      : optimizeAcidByDaily(parsedTarget);

  const exceedsPowerCap = plan.totalWatts > MAX_POWER_WATTS;
  const spareWatts =
    targetType === 'power'
      ? Math.max(0, Math.min(MAX_POWER_WATTS, parsedTarget) - plan.totalWatts)
      : 0;

  const activePollutedWaterPerMin = plan.actualAcidPerMin * 20;
  const activeDirtyWaterPerMin = plan.actualAcidPerMin * 20;
  const activeImpureAcidPerMin = plan.actualAcidPerMin * 10;
  const activePurifiedWaterPerMin = plan.actualAcidPerMin * 10;

  const handleTargetInput = (val) => {
    if (val === '') {
      setTargetValue('');
      return;
    }
    if (targetType === 'power') {
      const num = parseFloat(val);
      if (!isNaN(num) && num > MAX_POWER_WATTS) {
        setTargetValue(String(MAX_POWER_WATTS));
        return;
      }
    }
    setTargetValue(val);
  };

  const applyPowerPreset = (watts) => {
    setTargetType('power');
    setTargetValue(String(watts));
  };

  // ==========================================
  // 2. CUSTOM SETUP ANALYZER CALCULATION
  // ==========================================
  const cPollutedPumps = Math.max(0, parseInt(customCounts.pollutedPumps, 10) || 0);
  const cDirtyPumps = Math.max(0, parseInt(customCounts.dirtyPumps, 10) || 0);
  const cImpurePurifiers = Math.max(0, parseInt(customCounts.impurePurifiers, 10) || 0);
  const cWaterPurifiers = Math.max(0, parseInt(customCounts.waterPurifiers, 10) || 0);
  const cBarrels = Math.max(0, parseInt(customCounts.barrels, 10) || 0);

  const stageCaps = [
    {
      key: 'pollutedPumps',
      label: 'Polluted Water Pumps',
      capAcidPerMin: (cPollutedPumps * ACID_RATES.pollutedPumpOut) / 20,
      count: cPollutedPumps
    },
    {
      key: 'impurePurifiers',
      label: 'Impure Acid Purifiers',
      capAcidPerMin: (cImpurePurifiers * ACID_RATES.purifierImpureOut) / 10,
      count: cImpurePurifiers
    },
    {
      key: 'dirtyPumps',
      label: 'Dirty Water Pumps',
      capAcidPerMin: (cDirtyPumps * ACID_RATES.dirtyPumpOut) / 20,
      count: cDirtyPumps
    },
    {
      key: 'waterPurifiers',
      label: 'Purified Water Purifiers',
      capAcidPerMin: (cWaterPurifiers * ACID_RATES.purifierWaterOut) / 10,
      count: cWaterPurifiers
    },
    {
      key: 'barrels',
      label: 'Brewing Barrels',
      capAcidPerMin: cBarrels * ACID_RATES.barrelAcidOut,
      count: cBarrels
    }
  ];

  const actualAcidPerMin = Math.min(...stageCaps.map((s) => s.capAcidPerMin));
  const customTotalMachines =
    cPollutedPumps + cDirtyPumps + cImpurePurifiers + cWaterPurifiers + cBarrels;
  const customTotalWatts =
    (cPollutedPumps + cDirtyPumps) * ACID_RATES.wattage.pump +
    (cImpurePurifiers + cWaterPurifiers) * ACID_RATES.wattage.purifier +
    cBarrels * ACID_RATES.wattage.barrel;

  const updateCustomCount = (field, val) => {
    setCustomCounts((prev) => ({ ...prev, [field]: val }));
  };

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

      {/* MODE SWITCHER */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '24px'
        }}
      >
        <div
          style={{
            display: 'flex',
            flex: 1,
            gap: '6px',
            backgroundColor: cardBg,
            padding: '5px',
            borderRadius: '10px',
            border: `1px solid ${borderColor}`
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

        {onBack && (
          <button
            onClick={onBack}
            style={{
              backgroundColor: cardBg,
              color: '#aaa',
              border: `1px solid ${borderColor}`,
              padding: '12px 16px',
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

      {/* ========================================== */}
      {/* MODE 1: TARGET PLANNER                     */}
      {/* ========================================== */}
      {calcMode === 'target' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Input & Presets Card */}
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

              {/* 3 PRESET SETUPS */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { label: '160W Setup', watts: 160 },
                  { label: '250W Setup', watts: 250 },
                  { label: '310W Setup', watts: 310 }
                ].map((preset) => {
                  const isActive =
                    targetType === 'power' && Math.round(parsedTarget) === preset.watts;
                  return (
                    <button
                      key={preset.watts}
                      onClick={() => applyPowerPreset(preset.watts)}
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
                    { id: 'daily', label: 'Acid / Day' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setTargetType(opt.id);
                        if (opt.id === 'power') {
                          setTargetValue(
                            String(Math.min(MAX_POWER_WATTS, plan.totalWatts || 160))
                          );
                        } else {
                          setTargetValue(
                            String(Math.round(plan.actualAcidPerMin * 1440) || 576)
                          );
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
                    : 'Target Acid / 24h'}
                </label>
                <ThemedNumberInput
                  value={targetValue}
                  onChange={handleTargetInput}
                  min={0}
                  max={targetType === 'power' ? MAX_POWER_WATTS : undefined}
                  step={targetType === 'power' ? 10 : 50}
                />
              </div>
            </div>

            {targetType === 'power' && parsedTarget > 0 && parsedTarget < 50 && (
              <div style={{ marginTop: '12px', fontSize: '12px', color: softYellow }}>
                Minimum 50W (5 facilities) is required to run a complete Acid Farm chain.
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
                  <strong>{MAX_POWER_WATTS}W</strong> cap (max {fmt(maxPlan.actualAcidPerMin * 1440, 0)} Acid/day at {maxPlan.totalWatts}W).
                </span>
                <button
                  onClick={() => applyPowerPreset(maxPlan.totalWatts)}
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

          {/* Summary Bar */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px'
            }}
          >
            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softBlue}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Optimized Acid / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(plan.actualAcidPerMin * 60)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(plan.actualAcidPerMin * 5, 2)} every 5 mins
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Optimized Acid / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(plan.actualAcidPerMin * 1440, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(plan.actualAcidPerMin, 2)} / min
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

          {/* Required Facilities Breakdown */}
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
              {/* Stage 1: Pumps */}
              <div style={statCardStyle}>
                <div
                  style={{
                    fontSize: '12px',
                    color: softBlue,
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Stage 1 · Water Pumps ({plan.totalPumps * 10}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Polluted Water Pumps</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {plan.pollutedPumps}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888' }}>
                  Produces {fmt(plan.pollutedPumps * ACID_RATES.pollutedPumpOut, 2)}/min · Uses{' '}
                  {fmt(activePollutedWaterPerMin, 2)}/min
                </div>

                <div style={{ height: '1px', backgroundColor: borderColor, margin: '8px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Dirty Water Pumps</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {plan.dirtyPumps}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888' }}>
                  Produces {fmt(plan.dirtyPumps * ACID_RATES.dirtyPumpOut, 2)}/min · Uses{' '}
                  {fmt(activeDirtyWaterPerMin, 2)}/min
                </div>
              </div>

              {/* Stage 2: Osmosis Purifiers */}
              <div style={statCardStyle}>
                <div
                  style={{
                    fontSize: '12px',
                    color: softBlue,
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Stage 2 · Osmosis Purifiers ({plan.totalPurifiers * 10}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>For Impure Acid</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {plan.impurePurifiers}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888' }}>
                  Outputs {fmt(activeImpureAcidPerMin, 2)}/min
                </div>

                <div style={{ height: '1px', backgroundColor: borderColor, margin: '8px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>For Purified Water</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {plan.waterPurifiers}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888' }}>
                  Outputs {fmt(activePurifiedWaterPerMin, 2)}/min
                </div>
              </div>

              {/* Stage 3: Brewing Barrels */}
              <div style={statCardStyle}>
                <div
                  style={{
                    fontSize: '12px',
                    color: softBlue,
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Stage 3 · Brewing Barrels ({plan.barrels * 10}W)
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '14px' }}>Brewing Barrels</span>
                  <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                    {plan.barrels}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  Consumes {fmt(activeImpureAcidPerMin, 2)} Impure Acid/min +{' '}
                  {fmt(activePurifiedWaterPerMin, 2)} Purified Water/min.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODE 2: CUSTOM SETUP ANALYZER              */}
      {/* ========================================== */}
      {calcMode === 'custom' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Machine Input Grid */}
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
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '16px'
              }}
            >
              {[
                { key: 'pollutedPumps', label: 'Polluted Pumps', sub: '0.8/min each' },
                { key: 'dirtyPumps', label: 'Dirty Water Pumps', sub: '4.8/min each' },
                { key: 'impurePurifiers', label: 'Impure Acid Purifiers', sub: '4/min each' },
                { key: 'waterPurifiers', label: 'Purified Water Purifiers', sub: '4/min each' },
                { key: 'barrels', label: 'Brewing Barrels', sub: '0.2 Acid/min each' }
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
                    onChange={(val) => updateCustomCount(item.key, val)}
                    min={0}
                    step={1}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Real Output & Power Summary */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px'
            }}
          >
            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softBlue}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Actual Acid / Hr
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(actualAcidPerMin * 60)}
              </span>
              <span style={{ fontSize: '12px', color: softBlue }}>
                {fmt(actualAcidPerMin * 5, 2)} every 5 mins
              </span>
            </div>

            <div style={{ ...statCardStyle, borderLeft: `4px solid ${softGreen}` }}>
              <span style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>
                Actual Acid / 24h
              </span>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>
                {fmt(actualAcidPerMin * 1440, 0)}
              </span>
              <span style={{ fontSize: '12px', color: softGreen }}>
                {fmt(actualAcidPerMin, 2)} / min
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

          {/* Stage Utilization Bars */}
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
                  stage.capAcidPerMin > 0
                    ? Math.min(100, (actualAcidPerMin / stage.capAcidPerMin) * 100)
                    : 0;

                const barColor =
                  stage.capAcidPerMin === 0
                    ? softRed
                    : utilization >= 99.9
                    ? softGreen
                    : softBlue;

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
                          ({stage.count}x · {stage.count * 10}W)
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