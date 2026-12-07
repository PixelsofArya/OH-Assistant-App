import { useState, useEffect, useRef } from 'react';

// 1. IMPORT ALL AUDIO FILES DIRECTLY (Using one set of dots '../' for the hooks folder)
import tuturuFile from '../assets/sounds/tuturu.mp3';
import sound1File from '../assets/sounds/sound_1.mp3';
import sound2File from '../assets/sounds/sound_2.mp3';
import sound3File from '../assets/sounds/sound_3.mp3';
import sound4File from '../assets/sounds/sound_4.mp3';
import sound5File from '../assets/sounds/sound_5.mp3';
import sound6File from '../assets/sounds/sound_6.mp3';

// 2. CREATE THE SOUND MAP
const SOUND_MAP = {
  'tuturu': tuturuFile,
  'sound_1': sound1File,
  'sound_2': sound2File,
  'sound_3': sound3File,
  'sound_4': sound4File,
  'sound_5': sound5File,
  'sound_6': sound6File
};

// --- IN-GAME CLOCK SETTINGS ---
const SEC_PER_IN_GAME_MIN = 2.5;
const ANCHOR_TIME = new Date('2026-07-31T14:30:03+05:30').getTime();
const IN_GAME_HOUR_OFFSET = 0;

export default function useGameTimers() {
  const [inGameTime, setInGameTime] = useState('Loading...');
  const [timeToLootReset, setTimeToLootReset] = useState(0);
  // const [timeToVisWheel, setTimeToVisWheel] = useState(0); // Disabled: Visional Wheel is now always active
  const [timeToEchoWar, setTimeToEchoWar] = useState(0);

  const [nextLootTimeStr, setNextLootTimeStr] = useState('--:--');
  // const [isVisionalActive, setIsVisionalActive] = useState(false); // Disabled: Visional Wheel is now always active
  const isVisionalActive = true;
  const [isEchoWarActive, setIsEchoWarActive] = useState(false);

  // --- SETTINGS STATES ---
  const [notifyLoot, setNotifyLoot] = useState(() => {
    const saved = localStorage.getItem('oh-notify-loot');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [notifyVis, setNotifyVis] = useState(() => {
    const saved = localStorage.getItem('oh-notify-vis');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [notifyEchoWar, setNotifyEchoWar] = useState(() => {
    const saved = localStorage.getItem('oh-notify-echo-war');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // --- CALIBRATION OFFSET STATE ---
  const [offsetMs, setOffsetMs] = useState(() => {
    const saved = localStorage.getItem('oh-time-offset');
    return saved !== null ? parseInt(saved, 10) : 0;
  });

  const hasNotifiedLoot = useRef(false);
  // const hasNotifiedVis = useRef(false); // Disabled: Visional Wheel is now always active
  const hasNotifiedEchoWar = useRef(false);

  // --- AUTO-SAVERS ---
  useEffect(() => {
    localStorage.setItem('oh-notify-loot', JSON.stringify(notifyLoot));
    localStorage.setItem('oh-notify-vis', JSON.stringify(notifyVis));
    localStorage.setItem('oh-notify-echo-war', JSON.stringify(notifyEchoWar));
  }, [notifyLoot, notifyVis, notifyEchoWar]);

  useEffect(() => {
    localStorage.setItem('oh-time-offset', offsetMs.toString());
  }, [offsetMs]);

  useEffect(() => {
    const updateClock = () => {
      const now = Date.now();

      // ==========================================
      // 1. IN-GAME TIME ROOT
      // ==========================================
      const virtualGameNow = now + offsetMs;
      const elapsedSecondsForGameTime = (virtualGameNow - ANCHOR_TIME) / 1000;

      const totalInGameMinutes = Math.floor(elapsedSecondsForGameTime / SEC_PER_IN_GAME_MIN);

      let rawHours = Math.floor(totalInGameMinutes / 60) + IN_GAME_HOUR_OFFSET;
      let inGameHours = ((rawHours % 24) + 24) % 24;
      let inGameMins = totalInGameMinutes % 60;

      const ampm = inGameHours >= 12 ? 'PM' : 'AM';
      let displayHours = inGameHours % 12;
      displayHours = displayHours ? displayHours : 12;

      const formattedMins = inGameMins < 10 ? '0' + inGameMins : inGameMins;
      const formattedHours = displayHours < 10 ? '0' + displayHours : displayHours;

      setInGameTime(`${formattedHours}:${formattedMins} ${ampm}`);

      // ==========================================
      // 2. LOOT RESET
      // ==========================================
      const elapsedRealSeconds = Math.floor(now / 1000);
      const secondsIn4Hours = 4 * 60 * 60;

      const currentLootCountdown = secondsIn4Hours - (elapsedRealSeconds % secondsIn4Hours);
      setTimeToLootReset(currentLootCountdown);

      const nextLootDate = new Date(now + (currentLootCountdown * 1000));
      setNextLootTimeStr(nextLootDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

      // ==========================================
      // SHARED IN-GAME DAY PROGRESS (Required by Echo War & Visional Wheel)
      // ==========================================
      const secondsInGameDay = 3600;
      let dayProgress = Math.floor(elapsedSecondsForGameTime) % secondsInGameDay;
      if (dayProgress < 0) dayProgress += secondsInGameDay;

      // ==========================================
      // 3. VISIONAL WHEEL (DISABLED - ALWAYS ACTIVE)
      // ==========================================
      /*
      const visOpenStart = 900;  // 06:00 AM
      const visOpenEnd = 2700;   // 06:00 PM

      let currentVisCountdown = 0;

      if (dayProgress >= visOpenStart && dayProgress < visOpenEnd) {
        setIsVisionalActive(true);
        currentVisCountdown = visOpenEnd - dayProgress;
      } else {
        setIsVisionalActive(false);
        if (dayProgress < visOpenStart) {
          currentVisCountdown = visOpenStart - dayProgress;
        } else {
          currentVisCountdown = (secondsInGameDay - dayProgress) + visOpenStart;
        }
      }
      setTimeToVisWheel(currentVisCountdown);
      */

      // ==========================================
      // 4. ECHO WAR (12:00 PM - 6:00 PM)
      // ==========================================
      const echoWarStart = 1800; // 12:00 PM
      const echoWarEnd = 3600;   // 12:00 AM

      let currentEchoWarCountdown = 0;

      if (dayProgress >= echoWarStart && dayProgress < echoWarEnd) {
        setIsEchoWarActive(true);
        currentEchoWarCountdown = echoWarEnd - dayProgress;
      } else {
        setIsEchoWarActive(false);
        if (dayProgress < echoWarStart) {
          currentEchoWarCountdown = echoWarStart - dayProgress;
        } else {
          currentEchoWarCountdown = (secondsInGameDay - dayProgress) + echoWarStart;
        }
      }
      setTimeToEchoWar(currentEchoWarCountdown);

      // ==========================================
      // --- AUDIO HELPER FUNCTION ---
      // ==========================================
      const playAlarmSound = () => {
        const enableAudio = localStorage.getItem('armory_global_enable_audio') !== 'false';
        if (!enableAudio) return; // Obey Master Switch

        try {
          const savedVol = localStorage.getItem('armory_alarm_volume');
          const volume = savedVol !== null ? parseFloat(savedVol) : 0.8;

          const savedSoundId = localStorage.getItem('armory_alarm_sound') || 'tuturu';
          const audioPath = SOUND_MAP[savedSoundId] || SOUND_MAP['tuturu'];

          const audio = new Audio(audioPath);
          audio.volume = volume;
          audio.play();
        } catch (err) {
          console.error("Audio playback failed:", err);
        }
      };

      // ==========================================
      // --- NOTIFICATION TRIGGERS ---
      // ==========================================
      const enableToasts = localStorage.getItem('armory_global_enable_toasts') !== 'false';

      // LOOT RESET
      if (notifyLoot) {
        if (currentLootCountdown <= 60 && currentLootCountdown >= 58) {
          if (!hasNotifiedLoot.current) {
            playAlarmSound();
            if (enableToasts && window.api && window.api.sendNotification) {
              window.api.sendNotification('Loot Resets', 'in 1 minute!');
            }
            hasNotifiedLoot.current = true;
          }
        } else if (currentLootCountdown > 60) {
          hasNotifiedLoot.current = false;
        }
      }

      // VISIONAL WHEEL (DISABLED - ALWAYS ACTIVE)
      /*
      if (notifyVis) {
        if (inGameHours === 5 && inGameMins === 50) {
          if (!hasNotifiedVis.current) {
            playAlarmSound();
            if (enableToasts && window.api && window.api.sendNotification) {
              window.api.sendNotification('Visional Wheel', 'is starting soon!');
            }
            hasNotifiedVis.current = true;
          }
        } else {
          hasNotifiedVis.current = false;
        }
      }
      */

      // ECHO WAR
      if (notifyEchoWar) {
        if (inGameHours === 11 && inGameMins === 50) {
          if (!hasNotifiedEchoWar.current) {
            playAlarmSound();
            if (enableToasts && window.api && window.api.sendNotification) {
              window.api.sendNotification('Echo War', 'is starting soon!');
            }
            hasNotifiedEchoWar.current = true;
          }
        } else {
          hasNotifiedEchoWar.current = false;
        }
      }
    };

    updateClock();
    const intervalId = setInterval(updateClock, 1000);
    return () => clearInterval(intervalId);
  }, [notifyLoot, notifyEchoWar, offsetMs]); // Removed notifyVis while disabled

  const formatSeconds = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h > 0 ? h + 'h ' : ''}${m}m ${s}s`;
  };

  const nudgeGameTime = (inGameMinutes) => {
    setOffsetMs((prev) => prev + (inGameMinutes * 2500));
  };

  return {
    inGameTime,
    lootCountdown: formatSeconds(timeToLootReset),
    // visionalCountdown: formatSeconds(timeToVisWheel), // Disabled: Visional Wheel is now always active
    visionalCountdown: 'Always Active',
    isVisionalActive,
    echoWarCountdown: formatSeconds(timeToEchoWar),
    isEchoWarActive,
    nextLootTime: nextLootTimeStr,
    notifyLoot,
    setNotifyLoot,
    notifyVis,
    setNotifyVis,
    notifyEchoWar,
    setNotifyEchoWar,
    nudgeGameTime
  };
}