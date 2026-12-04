import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import nova1Audio from '../assets/audio/nova-1.mp3';
import nova2Audio from '../assets/audio/nova-2.mp3';
import nova3Audio from '../assets/audio/nova-3.mp3';

const BOT_MESSAGES = [
  {
    text: 'Halo! Aku Nova, asisten pintar KidNova. Aku siap bantu deteksi dini kondisi ginjal kamu!',
    audio: nova1Audio
  },
  {
    text: 'Cukup jawab 5 faktor keluhan ringan sekitar 2 menit — gratis dan tanpa perlu login!',
    audio: nova2Audio
  },
  {
    text: 'Yuk, mari cek bersama sekarang supaya kesehatan ginjal kamu selalu terjaga!',
    audio: nova3Audio
  }
];

function playCheerfulBotSound(audioCtxRef, mode = 'greet') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;
    const sequence =
      mode === 'greet'
        ? [
            { freq: 587.33, endFreq: 659.25, delay: 0.0, dur: 0.1, vol: 0.065 },
            { freq: 783.99, endFreq: 880.0, delay: 0.07, dur: 0.11, vol: 0.07 },
            { freq: 1046.5, endFreq: 1174.66, delay: 0.15, dur: 0.15, vol: 0.075 }
          ]
        : [
            { freq: 659.25, endFreq: 987.77, delay: 0.0, dur: 0.1, vol: 0.06 },
            { freq: 987.77, endFreq: 1174.66, delay: 0.08, dur: 0.13, vol: 0.065 }
          ];

    sequence.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, now + note.delay);
      osc.frequency.exponentialRampToValueAtTime(note.endFreq, now + note.delay + note.dur);

      gain.gain.setValueAtTime(0.0001, now + note.delay);
      gain.gain.exponentialRampToValueAtTime(note.vol, now + note.delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.dur + 0.02);
    });
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

export default function KidNovaBot() {
  const [msgIndex, setMsgIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [waveTick, setWaveTick] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isVoiceSpeaking, setIsVoiceSpeaking] = useState(false);
  const audioCtxRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const playTimerRef = useRef(null);

  const currentItem = BOT_MESSAGES[msgIndex];
  const currentMessage = currentItem.text;
  const isTyping = charCount < currentMessage.length;
  const isSpeaking = isTyping || isVoiceSpeaking;
  const visibleText = currentMessage.slice(0, charCount);

  const stopSpeech = useCallback(() => {
    if (playTimerRef.current) {
      clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current = null;
    }
    setIsVoiceSpeaking(false);
  }, []);

  const playVoiceClip = useCallback(
    (audioSrc, isFirstGreet = false) => {
      stopSpeech();
      playCheerfulBotSound(audioCtxRef, isFirstGreet ? 'greet' : 'next');

      const player = new Audio(audioSrc);
      player.volume = 1.0;
      audioPlayerRef.current = player;

      player.onplay = () => setIsVoiceSpeaking(true);
      player.onended = () => setIsVoiceSpeaking(false);
      player.onerror = () => setIsVoiceSpeaking(false);

      playTimerRef.current = setTimeout(() => {
        if (audioPlayerRef.current === player) {
          player.play().catch(() => {
            setIsVoiceSpeaking(false);
          });
        }
      }, 150);
    },
    [stopSpeech]
  );

  useEffect(() => {
    setCharCount(0);
    if (soundEnabled) {
      playVoiceClip(BOT_MESSAGES[msgIndex].audio, msgIndex === 0);
    }
  }, [msgIndex, soundEnabled, playVoiceClip]);

  useEffect(() => {
    if (charCount < currentMessage.length) {
      const timer = setTimeout(() => {
        setCharCount((prev) => prev + 1);
      }, 26);
      return () => clearTimeout(timer);
    }

    const pauseTimer = setTimeout(() => {
      if (!isVoiceSpeaking) {
        setMsgIndex((prev) => (prev + 1) % BOT_MESSAGES.length);
      }
    }, 3200);

    return () => clearTimeout(pauseTimer);
  }, [charCount, currentMessage, isVoiceSpeaking]);

  useEffect(() => {
    return () => {
      stopSpeech();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopSpeech]);

  const handleToggleSound = () => {
    if (soundEnabled) {
      setSoundEnabled(false);
      stopSpeech();
    } else {
      setSoundEnabled(true);
      setCharCount(0);
    }
  };

  const handleBotClick = () => {
    setWaveTick((prev) => prev + 1);
    if (!soundEnabled) {
      setSoundEnabled(true);
      setCharCount(0);
    } else {
      setMsgIndex((prev) => (prev + 1) % BOT_MESSAGES.length);
    }
  };

  return (
    <div className="hero-bot-stage">
      <div className="hero-bot-glow" aria-hidden="true" />

      {/* SPEECH BUBBLE */}
      <motion.div
        className="bot-speech-card"
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="bot-speech-head">
          <span className="bot-status-pill">
            <span className="bot-status-dot" aria-hidden="true" />
            <span>NovaBot · Asisten KidNova</span>
          </span>

          <div className="bot-head-controls">
            <motion.button
              type="button"
              className={`bot-sound-btn ${soundEnabled ? 'is-on' : ''}`}
              onClick={handleToggleSound}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Matikan suara NovaBot' : 'Aktifkan suara NovaBot'}
            >
              {soundEnabled ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                  <span>Suara Aktif</span>
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                  <span>Putar Suara</span>
                </>
              )}
            </motion.button>

            <div className="bot-msg-dots" role="tablist" aria-label="Pesan sambutan NovaBot">
              {BOT_MESSAGES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`bot-msg-dot ${idx === msgIndex ? 'active' : ''}`}
                  onClick={() => setMsgIndex(idx)}
                  aria-label={`Pesan ${idx + 1}`}
                  aria-selected={idx === msgIndex}
                />
              ))}
            </div>
          </div>
        </div>

        <p className="bot-speech-text" aria-live="polite">
          {visibleText}
          <span className={`bot-typing-cursor ${isTyping ? 'is-typing' : ''}`} aria-hidden="true">
            |
          </span>
        </p>

        <span className="bot-speech-tail" aria-hidden="true" />
      </motion.div>

      {/* FLOATING ROBOT MASCOT */}
      <motion.button
        type="button"
        className="bot-mascot-btn"
        onClick={handleBotClick}
        aria-label="NovaBot asisten deteksi dini ginjal KidNova, klik untuk berbicara atau mengganti sapaan"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
      >
        <motion.div
          key={waveTick}
          className="bot-float-wrap"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg
            viewBox="0 0 260 270"
            className="kidnova-bot-svg"
            role="img"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="botShellGrad" x1="20%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#e5ecff" />
                <stop offset="100%" stopColor="#c4d1f7" />
              </linearGradient>
              <linearGradient id="botBodyGrad" x1="20%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="50%" stopColor="#e2eaff" />
                <stop offset="100%" stopColor="#bac9f4" />
              </linearGradient>
              <linearGradient id="botArmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#eef2ff" />
                <stop offset="100%" stopColor="#b8c7f2" />
              </linearGradient>
              <linearGradient id="botAccentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3d2bf0" />
                <stop offset="100%" stopColor="#2000dd" />
              </linearGradient>
              <linearGradient id="botVisorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#081748" />
                <stop offset="100%" stopColor="#020b28" />
              </linearGradient>
              <filter id="botYellowGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* LEFT ARM (WAVING) */}
            <motion.g
              style={{ originX: '78px', originY: '154px' }}
              animate={{ rotate: [0, 18, -4, 15, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M78 148 C56 150, 38 176, 36 206 C35 220, 48 228, 59 221 C70 214, 75 186, 80 166 Z"
                fill="url(#botArmGrad)"
                stroke="rgba(32, 0, 221, 0.14)"
                strokeWidth="1.5"
              />
            </motion.g>

            {/* RIGHT ARM */}
            <motion.g
              style={{ originX: '182px', originY: '154px' }}
              animate={{ rotate: [0, -7, 4, -5, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M182 148 C204 150, 222 176, 224 206 C225 220, 212 228, 201 221 C190 214, 185 186, 180 166 Z"
                fill="url(#botArmGrad)"
                stroke="rgba(32, 0, 221, 0.14)"
                strokeWidth="1.5"
              />
            </motion.g>

            {/* TORSO */}
            <path
              d="M74 156 C74 140, 186 140, 186 156 C188 212, 162 246, 130 246 C98 246, 72 212, 74 156 Z"
              fill="url(#botBodyGrad)"
              stroke="rgba(32, 0, 221, 0.16)"
              strokeWidth="1.5"
            />
            <path
              d="M84 166 C88 156, 98 154, 100 162 C98 180, 92 192, 86 196 C81 190, 82 176, 84 166 Z"
              fill="#ffffff"
              opacity="0.72"
            />
            <path
              d="M78 196 L108 199 L111 206 L149 206 L152 199 L182 196"
              fill="none"
              stroke="rgba(2, 17, 62, 0.18)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="130" cy="176" r="10" fill="url(#botAccentGrad)" />
            <motion.circle
              cx="130"
              cy="176"
              r="4.5"
              fill="#ffea00"
              animate={{ scale: [1, 1.25, 1], opacity: [0.85, 1, 0.85] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* NECK */}
            <rect x="108" y="132" width="44" height="18" rx="9" fill="#9fb2e8" />

            {/* TOP CAP */}
            <rect x="104" y="20" width="52" height="16" rx="8" fill="url(#botAccentGrad)" />
            <rect x="116" y="24" width="28" height="4" rx="2" fill="#ffea00" opacity="0.9" />

            {/* EAR PODS */}
            <rect x="38" y="66" width="20" height="46" rx="10" fill="url(#botAccentGrad)" />
            <rect x="42" y="79" width="4" height="20" rx="2" fill="#ffea00" />
            <rect x="202" y="66" width="20" height="46" rx="10" fill="url(#botAccentGrad)" />
            <rect x="214" y="79" width="4" height="20" rx="2" fill="#ffea00" />

            {/* HEAD OUTER SHELL */}
            <rect
              x="50"
              y="32"
              width="160"
              height="108"
              rx="42"
              fill="url(#botShellGrad)"
              stroke="rgba(32, 0, 221, 0.16)"
              strokeWidth="1.5"
            />
            <path
              d="M72 44 C106 37, 154 37, 188 44"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.82"
            />

            {/* VISOR SCREEN */}
            <rect x="64" y="47" width="132" height="78" rx="28" fill="url(#botVisorGrad)" />
            <path
              d="M74 56 C96 51, 132 51, 154 55"
              fill="none"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* EYES (HAPPY CURVED + BLINK) */}
            <motion.g
              filter="url(#botYellowGlow)"
              style={{ originY: '80px' }}
              animate={{ scaleY: [1, 1, 1, 0.12, 1] }}
              transition={{ duration: 3.8, repeat: Infinity, times: [0, 0.86, 0.9, 0.94, 1] }}
            >
              <path d="M86 83 C86 72, 108 72, 108 83 C103 80, 91 80, 86 83 Z" fill="#ffea00" />
              <path d="M152 83 C152 72, 174 72, 174 83 C169 80, 157 80, 152 83 Z" fill="#ffea00" />
            </motion.g>

            {/* TALKING MOUTH */}
            <motion.g
              filter="url(#botYellowGlow)"
              style={{ originX: '130px', originY: '98px' }}
              animate={
                isSpeaking
                  ? { scaleY: [0.38, 1.08, 0.45, 1.15, 0.38], scaleX: [1, 0.94, 1.04, 0.96, 1] }
                  : { scaleY: 0.85, scaleX: 1 }
              }
              transition={
                isSpeaking
                  ? { duration: 0.44, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.25 }
              }
            >
              <path d="M120 96 L140 96 C140 107, 120 107, 120 96 Z" fill="#ffea00" />
            </motion.g>
          </svg>
        </motion.div>

        {/* FLOATING SHADOW */}
        <motion.div
          className="bot-ground-shadow"
          aria-hidden="true"
          animate={{ scale: [1, 0.82, 1], opacity: [0.35, 0.16, 0.35] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.button>
    </div>
  );
}
