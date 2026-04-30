import { StatusBar } from 'expo-status-bar';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from '@jamsch/expo-speech-recognition';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,

} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PAUSE_MS = 1300;
// const SUPPORTED_LANGS = ['en-US', 'bn-BD', 'ja-JP', 'es-ES', 'fr-FR', 'de-DE', 'hi-IN'];
const DEFAULT_RECOGNITION_LANG = 'bn-BD';
const FFT_SIZE = 256;
const SPECTRUM_BARS = 96;
const FLAT_BAR_LEVEL = 0.01;

function createFlatBars(level = FLAT_BAR_LEVEL) {
  return Array.from({ length: SPECTRUM_BARS }, () => level);
}

function buildBarsFromLevel(level, seed = 0) {
  const clamped = Math.max(0, Math.min(1, level));
  const center = (SPECTRUM_BARS - 1) / 2;
  return Array.from({ length: SPECTRUM_BARS }, (_, index) => {
    const distance = Math.abs(index - center) / center;
    const centerWeight = 1 - distance * 0.72;
    const wave = 0.42 + 0.58 * Math.sin(seed + index * 0.62);
    const jitter = 0.88 + ((index % 3) * 0.05);
    return Math.max(0.01, Math.min(1, clamped * centerWeight * wave * jitter));
  });
}

let createAudioPlayerFromExpoAudio = null;
try {
  // Lazy-require to prevent startup crash when ExpoAudio native module is unavailable.
  const expoAudioModule = require('expo-audio');
  createAudioPlayerFromExpoAudio = expoAudioModule?.createAudioPlayer || null; // This function is used to create an audio player that can play from ExpoAudio-recorded files and provide PCM samples for the spectrum visualization. If it's not available, we'll fall back to a simpler playback method without visualization.
} catch (_error) {
  createAudioPlayerFromExpoAudio = null;
}

const IS_EXPO_AUDIO_AVAILABLE = typeof createAudioPlayerFromExpoAudio === 'function'; // Flag to indicate whether the ExpoAudio module and its player creation function are available. This allows us to conditionally enable features that depend on ExpoAudio, such as the spectrum visualization during playback of recorded audio.

let useRawMicRecorderFromAudioStudio = null;
try {
  const audioStudioModule = require('@siteed/audio-studio');
  useRawMicRecorderFromAudioStudio = audioStudioModule?.useAudioRecorder || null;
} catch (_error) {
  useRawMicRecorderFromAudioStudio = null;
}

const IS_RAW_MIC_FFT_AVAILABLE = typeof useRawMicRecorderFromAudioStudio === 'function';

function useRawMicRecorderSafe(options) {
  if (IS_RAW_MIC_FFT_AVAILABLE) {
    return useRawMicRecorderFromAudioStudio(options);
  }

  return {
    startRecording: async () => {
      throw new Error('RAW_MIC_FFT_UNAVAILABLE');
    },
    stopRecording: async () => null,
    pauseRecording: async () => { },
    resumeRecording: async () => { },
    isRecording: false,
    isPaused: false,
    durationMs: 0,
    size: 0,
  };
}

const BANGLA_DICTIONARY = [
  { regex: /\b(please|plz)\b/gi, replacement: 'দয়া করে' },
  { regex: /\b(sorry)\b/gi, replacement: 'দুঃখিত' },
  { regex: /\b(thanks|thank you)\b/gi, replacement: 'ধন্যবাদ' },
  { regex: /\b(hello|hi)\b/gi, replacement: 'হ্যালো' },
  { regex: /\b(ok|okay)\b/gi, replacement: 'ঠিক আছে' },
  { regex: /\b(yes|yeah|yup)\b/gi, replacement: 'হ্যাঁ' },
  { regex: /\b(no|nope)\b/gi, replacement: 'না' },
  { regex: /1/g, replacement: '১' },
  { regex: /2/g, replacement: '২' },
  { regex: /3/g, replacement: '৩' },
  { regex: /4/g, replacement: '৪' },
  { regex: /5/g, replacement: '৫' },
  { regex: /6/g, replacement: '৬' },
  { regex: /7/g, replacement: '৭' },
  { regex: /8/g, replacement: '৮' },
  { regex: /9/g, replacement: '৯' },
  { regex: /0/g, replacement: '০' },
];

function normalizeBanglaText(text) {
  let normalized = text;
  if (!normalized) return '';
  BANGLA_DICTIONARY.forEach(rule => {
    normalized = normalized.replace(rule.regex, rule.replacement);
  });
  return normalized;
}

function detectReplyLanguage(text) {
  if (/[\u0980-\u09FF]/.test(text)) {
    return 'bn-BD';
  }
  return 'en-US';
}

function inferLanguageFromTranscript(text) {
  const t = String(text || '').trim();
  if (!t) {
    return null;
  }
  if (/[\u0980-\u09FF]/.test(t)) {
    return 'bn-BD';
  }
  return 'en-US';
}

function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.round(ms / 1000)); // Convert milliseconds to total seconds, ensuring it's not negative.
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`; // Format as M:SS, padding seconds with a leading zero if needed for single-digit seconds.
}

function formatTimestamp(ms) {
  try {
    return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    // Format the timestamp as a localized time string showing hours and minutes. The empty array for locales means it will use the device's default locale, which is appropriate for displaying times in a way that's familiar to the user. If the input is invalid or an error occurs, it will fall back to returning 'Unknown time'.
  } catch (_error) {
    return 'Unknown time';
  }
}

function normalizeLocaleTag(tag) { // Normalize locale tags to a consistent format (e.g., "en-US" or "bn-BD"). This helps ensure that language tags are in a predictable format for comparison and display, regardless of how they might be provided by different engines or platforms. It handles common variations like underscores vs. hyphens and ensures the correct casing.
  if (!tag || typeof tag !== 'string') {
    return null;
  }
  const parts = tag.replace('_', '-').split('-').filter(Boolean);
  if (!parts.length) {
    return null;
  }
  if (parts.length === 1) {
    return parts[0].toLowerCase();
  }
  return `${parts[0].toLowerCase()}-${parts[1].toUpperCase()}`;
}

function computeSpectrumBars(frames, sampleRate = 16000) {
  if (!Array.isArray(frames) || frames.length < FFT_SIZE) {
    return Array.from({ length: SPECTRUM_BARS }, () => 0.04);
  }

  const start = Math.max(0, frames.length - FFT_SIZE);
  const windowed = frames.slice(start, start + FFT_SIZE);

  const real = new Array(FFT_SIZE).fill(0);
  const imag = new Array(FFT_SIZE).fill(0);

  for (let n = 0; n < FFT_SIZE; n += 1) {
    const sample = windowed[n] || 0;
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * n) / (FFT_SIZE - 1)));
    real[n] = sample * hann;
  }

  for (let k = 0; k < FFT_SIZE / 2; k += 1) {
    let sumReal = 0;
    let sumImag = 0;
    for (let n = 0; n < FFT_SIZE; n += 1) {
      const angle = (-2 * Math.PI * k * n) / FFT_SIZE;
      sumReal += real[n] * Math.cos(angle);
      sumImag += real[n] * Math.sin(angle);
    }
    real[k] = sumReal;
    imag[k] = sumImag;
  }

  const magnitudes = [];
  for (let k = 0; k < FFT_SIZE / 2; k += 1) {
    magnitudes.push(Math.sqrt(real[k] * real[k] + imag[k] * imag[k]));
  }

  const nyquist = Math.max(1, sampleRate / 2);
  const minHz = 70;
  const maxHz = Math.min(4200, nyquist - 1);
  const minLog = Math.log10(minHz);
  const maxLog = Math.log10(Math.max(minHz + 1, maxHz));
  const bars = [];

  for (let i = 0; i < SPECTRUM_BARS; i += 1) {
    const t0 = i / SPECTRUM_BARS;
    const t1 = (i + 1) / SPECTRUM_BARS;
    const hzFrom = Math.pow(10, minLog + (maxLog - minLog) * t0);
    const hzTo = Math.pow(10, minLog + (maxLog - minLog) * t1);
    const from = Math.max(1, Math.floor((hzFrom / nyquist) * magnitudes.length));
    const to = Math.max(from + 1, Math.min(magnitudes.length, Math.ceil((hzTo / nyquist) * magnitudes.length)));

    let sum = 0;
    for (let j = from; j < to; j += 1) {
      sum += magnitudes[j] || 0;
    }
    const avg = to > from ? sum / (to - from) : 0;
    const db = 20 * Math.log10(avg + 1e-8);
    const normalized = Math.max(0, Math.min(1, (db + 72) / 44));

    const center = (SPECTRUM_BARS - 1) / 2;
    const distance = Math.abs(i - center) / center;
    const centerWeight = 1 - distance * 0.45;
    bars.push(Math.max(0.04, normalized * centerWeight));
  }

  return bars;
}

function smoothBars(previousBars, nextBars, rise = 0.56, fall = 0.2) {
  if (!Array.isArray(previousBars) || previousBars.length !== nextBars.length) {
    return nextBars;
  }

  return nextBars.map((value, index) => {
    const prev = previousBars[index] || 0.04;
    const alpha = value > prev ? rise : fall;
    return prev + (value - prev) * alpha;
  });
}

function parseLevelFromVolumeEvent(event) {
  const raw =
    typeof event?.value === 'number'
      ? event.value
      : typeof event?.volume === 'number'
        ? event.volume
        : typeof event?.rmsdB === 'number'
          ? (event.rmsdB + 2) / 12
          : null;

  if (raw === null) {
    return null;
  }

  return Math.max(0, Math.min(1, raw));
}

function normalizeStreamSamples(rawData) {
  if (!rawData) {
    return [];
  }

  if (rawData instanceof Float32Array) {
    return Array.from(rawData);
  }

  if (rawData instanceof Int16Array) {
    return Array.from(rawData, (value) => value / 32768);
  }

  if (Array.isArray(rawData)) {
    return rawData.map((value) => Number(value) || 0);
  }

  return [];
}

export default function App() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: 'Press and hold Record to speak in English. I will reply out loud in English.',
    },
  ]);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingReply, setIsSpeakingReply] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [detectedLanguage, setDetectedLanguage] = useState('en-US');
  const [detectionConfidence, setDetectionConfidence] = useState(null);
  const [detectionSource, setDetectionSource] = useState('fixed-english');
  const [recognitionLang, setRecognitionLang] = useState(DEFAULT_RECOGNITION_LANG);
  const [recordingSupported, setRecordingSupported] = useState(false);
  const [isRecordingMode, setIsRecordingMode] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [liveFrequency, setLiveFrequency] = useState(0);
  const [spectrumBars, setSpectrumBars] = useState(createFlatBars(0.04));
  const [isRawMicStreamActive, setIsRawMicStreamActive] = useState(false);
  const [draftMessage, setDraftMessage] = useState('');

  const {
    startRecording: startRawMicRecording,
    stopRecording: stopRawMicRecording,
  } = useRawMicRecorderSafe();

  const chatListRef = useRef(null);
  const messageIdRef = useRef(1);
  const audioPlayerRef = useRef(null);
  const sampleSubRef = useRef(null);
  const soundRef = useRef(null);
  const recordingStartedAtRef = useRef(null);

  const pauseTimerRef = useRef(null);
  const finalTextRef = useRef('');
  const liveTextRef = useRef('');
  const pendingSubmitTextRef = useRef('');
  const pendingSubmitRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const isListeningRef = useRef(false);
  const recognitionLangRef = useRef(DEFAULT_RECOGNITION_LANG);
  const isTtsMeterModeRef = useRef(false);
  const spectrumPhaseRef = useRef(0);
  const lastVolumeEventAtRef = useRef(0);
  const spectrumBarsRef = useRef(createFlatBars(0.04));
  const recordingEnvelopeRef = useRef([]);
  const playbackEnvelopeTimerRef = useRef(null);
  const rawMicStreamModeRef = useRef(null);
  const rawMicFrameBufferRef = useRef([]);
  const shouldSubmitRecordingOnEndRef = useRef(false);

  useEffect(() => {
    recognitionLangRef.current = recognitionLang;
  }, [recognitionLang]);

  const clearPauseTimer = useCallback(() => { // Clear any existing pause timer to prevent premature submission.
    if (pauseTimerRef.current) { // If there's an active pause timer, clear it to prevent unintended submission.
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  }, []);

  const setLiveText = useCallback((text) => { // Update the live transcript text and store it in a ref for access in callbacks without stale closures.
    liveTextRef.current = text;
    setLiveTranscript(text);
  }, []);

  const pushMessage = useCallback((role, text, extras = {}) => {
    setMessages((prev) => [
      ...prev,
      {
        id: String(messageIdRef.current++),
        role,
        text,
        ...extras,
      },
    ]);
  }, []);

  useEffect(() => {
    const supported = ExpoSpeechRecognitionModule.supportsRecording?.() === true;
    setRecordingSupported(supported);
  }, []);

  useEffect(() => {
    return () => {
      stopRawMicRecording().catch(() => { });
      if (playbackEnvelopeTimerRef.current) {
        clearInterval(playbackEnvelopeTimerRef.current);
        playbackEnvelopeTimerRef.current = null;
      }
      if (sampleSubRef.current) {
        sampleSubRef.current.remove?.();
        sampleSubRef.current = null;
      }
      if (audioPlayerRef.current) {
        audioPlayerRef.current.remove?.();
        audioPlayerRef.current = null;
      }
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => { });
        soundRef.current = null;
      }
    };
  }, [stopRawMicRecording]);

  const stopRawMicFftStream = useCallback(async () => {
    rawMicStreamModeRef.current = null;
    rawMicFrameBufferRef.current = [];
    setIsRawMicStreamActive(false);
    await stopRawMicRecording().catch(() => { });
  }, [stopRawMicRecording]);

  const startRawMicFftStream = useCallback(async (mode) => {
    if (!IS_RAW_MIC_FFT_AVAILABLE) {
      return;
    }

    if (rawMicStreamModeRef.current === mode && isRawMicStreamActive) {
      return;
    }

    await stopRawMicRecording().catch(() => { });
    rawMicStreamModeRef.current = mode;
    rawMicFrameBufferRef.current = [];

    try {
      await startRawMicRecording({
        sampleRate: 16000,
        channels: 1,
        encoding: 'pcm_32bit',
        interval: 70,
        streamFormat: 'float32',
        enableProcessing: false,
        audioFocusStrategy: 'none',
        output: {
          primary: { enabled: false },
          compressed: { enabled: false },
        },
        onAudioStream: async (event) => {
          if (rawMicStreamModeRef.current !== mode) {
            return;
          }

          const samples = normalizeStreamSamples(event?.data);
          if (!samples.length) {
            return;
          }

          const merged = [...rawMicFrameBufferRef.current, ...samples];
          rawMicFrameBufferRef.current = merged.slice(-Math.max(FFT_SIZE * 4, 1024));

          const bars = computeSpectrumBars(rawMicFrameBufferRef.current, 16000);
          const smoothed = smoothBars(spectrumBarsRef.current, bars, 0.62, 0.2);
          spectrumBarsRef.current = smoothed;
          setSpectrumBars(smoothed);

          let rms = 0;
          for (let i = 0; i < samples.length; i += 1) {
            const s = samples[i] || 0;
            rms += s * s;
          }
          const level = Math.min(1, Math.sqrt(rms / Math.max(1, samples.length)) * 2.8);
          setLiveFrequency(level);
          lastVolumeEventAtRef.current = Date.now();

          if (mode === 'recording') {
            recordingEnvelopeRef.current.push(level);
            if (recordingEnvelopeRef.current.length > 600) {
              recordingEnvelopeRef.current.shift();
            }
          }
        },
      });

      setIsRawMicStreamActive(true);
    } catch (_error) {
      rawMicStreamModeRef.current = null;
      setIsRawMicStreamActive(false);
    }
  }, [isRawMicStreamActive, startRawMicRecording, stopRawMicRecording]);

  useEffect(() => {
    if (!isListening && !isRecordingMode && !isPlayingAudio) {
      return;
    }

    const id = setInterval(() => {
      setLiveFrequency((prev) => Math.max(0, prev - 0.05));
      setSpectrumBars((prev) => {
        const decayed = prev.map((value) => Math.max(0.04, value * 0.9));
        spectrumBarsRef.current = decayed;
        return decayed;
      });
    }, 120);

    return () => clearInterval(id);
  }, [isListening, isRecordingMode, isPlayingAudio]);

  useEffect(() => {
    const hasVoiceActivity = isListening || isRecordingMode || isPlayingAudio || isSpeakingReply;
    if (hasVoiceActivity) {
      return;
    }

    const flat = createFlatBars();
    setLiveFrequency(0);
    spectrumBarsRef.current = flat;
    setSpectrumBars(flat);
  }, [isListening, isRecordingMode, isPlayingAudio, isSpeakingReply]);

  const startRecognition = useCallback(async ({ persistRecording = false, langOverride, allowWhileSpeaking = false, meterOnly = false, forceGoogleService = false } = {}) => {
    if (isListeningRef.current || (isSpeakingRef.current && !allowWhileSpeaking)) {
      return;
    }

    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) {
      if (persistRecording) {
        setIsRecordingMode(false);
      }
      setErrorText('Speech permissions not granted. Please enable microphone and speech recognition permissions.');
      return;
    }

    setErrorText('');

    const effectiveLang = typeof langOverride === 'string' ? langOverride : recognitionLangRef.current;
    const baseOptions = {
      interimResults: true,
      continuous: true,
      maxAlternatives: 1,
      // addsPunctuation: true,
      requiresOnDeviceRecognition: false,
    };

    if (effectiveLang) {
      baseOptions.lang = effectiveLang;
    }

    const androidOptions =
      Platform.OS === 'android'
        ? {
          androidIntentOptions: {
            EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: PAUSE_MS,
          },
          ...(forceGoogleService ? { androidRecognitionServicePackage: 'com.google.android.as' } : {}),
        }
        : {};

    const recordingOptions =
      persistRecording && recordingSupported
        ? {
          recordingOptions: {
            persist: true,
            outputSampleRate: 16000,
            outputEncoding: 'pcmFormatInt16',
          },
        }
        : {};

    isTtsMeterModeRef.current = meterOnly;

    if (!meterOnly) {
      startRawMicFftStream(persistRecording ? 'recording' : 'speech-input');
    }

    ExpoSpeechRecognitionModule.start({
      ...baseOptions,
      ...androidOptions,
      ...recordingOptions,
    });
  }, [recordingSupported, startRawMicFftStream]);

  const playRecordedAudio = useCallback(async (audioMessage) => {
    const uri = audioMessage?.audioUri;
    if (!uri) {
      return;
    }

    try {
      if (playbackEnvelopeTimerRef.current) {
        clearInterval(playbackEnvelopeTimerRef.current);
        playbackEnvelopeTimerRef.current = null;
      }

      if (sampleSubRef.current) {
        sampleSubRef.current.remove?.();
        sampleSubRef.current = null;
      }

      if (audioPlayerRef.current) {
        audioPlayerRef.current.remove?.();
        audioPlayerRef.current = null;
      }

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      if (!IS_EXPO_AUDIO_AVAILABLE) {
        const envelope = Array.isArray(audioMessage?.envelope) ? audioMessage.envelope : [];
        const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
        soundRef.current = sound;
        setIsPlayingAudio(true);

        if (envelope.length > 0) {
          let cursor = 0;
          playbackEnvelopeTimerRef.current = setInterval(() => {
            if (cursor >= envelope.length) {
              return;
            }
            const level = Math.max(0.04, Math.min(1, envelope[cursor]));
            cursor += 1;
            spectrumPhaseRef.current += 0.36;
            const rawBars = buildBarsFromLevel(level, spectrumPhaseRef.current + 2.1);
            const smoothed = smoothBars(spectrumBarsRef.current, rawBars, 0.6, 0.2);
            spectrumBarsRef.current = smoothed;
            setLiveFrequency(level);
            setSpectrumBars(smoothed);
          }, 85);
        }

        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.didJustFinish) {
            if (playbackEnvelopeTimerRef.current) {
              clearInterval(playbackEnvelopeTimerRef.current);
              playbackEnvelopeTimerRef.current = null;
            }
            sound.unloadAsync().catch(() => { });
            if (soundRef.current === sound) {
              soundRef.current = null;
            }
            setIsPlayingAudio(false);
          }
        });
        return;
      }

      const player = createAudioPlayerFromExpoAudio({ uri }, { updateInterval: 100 });
      audioPlayerRef.current = player;
      setIsPlayingAudio(true);

      if (player.isAudioSamplingSupported) {
        player.setAudioSamplingEnabled(true);
        sampleSubRef.current = player.addListener('audioSampleUpdate', (sample) => {
          const frames = sample?.channels?.[0]?.frames || [];
          const sourceSampleRate =
            sample?.sampleRate ||
            sample?.channels?.[0]?.sampleRate ||
            16000;
          const rawBars = computeSpectrumBars(frames, sourceSampleRate);
          const smoothed = smoothBars(spectrumBarsRef.current, rawBars);
          spectrumBarsRef.current = smoothed;
          setSpectrumBars(smoothed);
        });
      }

      player.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) {
          if (playbackEnvelopeTimerRef.current) {
            clearInterval(playbackEnvelopeTimerRef.current);
            playbackEnvelopeTimerRef.current = null;
          }
          if (sampleSubRef.current) {
            sampleSubRef.current.remove?.();
            sampleSubRef.current = null;
          }
          player.remove?.();
          if (audioPlayerRef.current === player) {
            audioPlayerRef.current = null;
          }
          setIsPlayingAudio(false);
        }
      });

      player.play();
    } catch (_error) {
      setErrorText('Could not play recorded voice message.');
      setIsPlayingAudio(false);
    }
  }, []);

  const speakReply = useCallback(
    async (replyText, language) => {
      await stopRawMicFftStream();
      isSpeakingRef.current = true;
      setIsSpeakingReply(true);
      lastVolumeEventAtRef.current = 0;

      if (Platform.OS === 'android' && !isListeningRef.current) {
        // Start a parallel meter stream so Google speech service can emit live volume updates during TTS.
        startRecognition({
          langOverride: language,
          allowWhileSpeaking: true,
          meterOnly: true,
          forceGoogleService: true,
        });
      }

      try {
        await Speech.stop();
      } catch (_error) {
        // No-op: there may be no active speech to stop.
      }

      Speech.speak(replyText, {
        language,
        rate: 0.95,
        pitch: 1,
        onDone: () => {
          if (isTtsMeterModeRef.current) {
            ExpoSpeechRecognitionModule.abort();
            isTtsMeterModeRef.current = false;
          }
          isSpeakingRef.current = false;
          setIsSpeakingReply(false);
        },
        onStopped: () => {
          if (isTtsMeterModeRef.current) {
            ExpoSpeechRecognitionModule.abort();
            isTtsMeterModeRef.current = false;
          }
          isSpeakingRef.current = false;
          setIsSpeakingReply(false);
        },
        onError: () => {
          if (isTtsMeterModeRef.current) {
            ExpoSpeechRecognitionModule.abort();
            isTtsMeterModeRef.current = false;
          }
          isSpeakingRef.current = false;
          setIsSpeakingReply(false);
          setErrorText('Could not play TTS audio on this device.');
        },
      });
    },
    [startRecognition, stopRawMicFftStream]
  );

  const handleSendMessage = useCallback(
    (text) => {
      const cleanText = text.trim();
      if (!cleanText) {
        return;
      }

      pushMessage('user', cleanText);
      pushMessage('bot', cleanText);

      const replyLang = detectReplyLanguage(cleanText);
      speakReply(cleanText, replyLang);
    },
    [pushMessage, speakReply]
  );

  const handleSendDraft = useCallback(() => {
    if (draftMessage.trim()) {
      handleSendMessage(draftMessage);
      setDraftMessage('');
    }
  }, [draftMessage, handleSendMessage]);

  const finalizeFromPause = useCallback(() => {
    clearPauseTimer();

    const candidate = finalTextRef.current.trim() || liveTextRef.current.trim();
    if (!candidate || pendingSubmitRef.current) {
      return;
    }

    pendingSubmitTextRef.current = candidate;
    pendingSubmitRef.current = true;
    finalTextRef.current = '';
    setLiveText('');

    ExpoSpeechRecognitionModule.stop();
  }, [clearPauseTimer, setLiveText]);

  const schedulePauseCommit = useCallback(
    (delay = PAUSE_MS) => {
      clearPauseTimer();
      pauseTimerRef.current = setTimeout(() => {
        finalizeFromPause();
      }, delay);
    },
    [clearPauseTimer, finalizeFromPause]
  );



  const startRecordMode = useCallback(async () => {
    if (!recordingSupported || isListeningRef.current || isSpeakingRef.current) {
      return;
    }

    pendingSubmitRef.current = false;
    pendingSubmitTextRef.current = '';
    finalTextRef.current = '';
    setLiveText('');
    clearPauseTimer();
    setErrorText('');
    setIsRecordingMode(true);
    setLiveFrequency(0.25);
    recordingEnvelopeRef.current = [];
    shouldSubmitRecordingOnEndRef.current = false;

    await startRecognition({ persistRecording: true });
  }, [clearPauseTimer, recordingSupported, setLiveText, startRecognition]);



  useSpeechRecognitionEvent('start', () => {
    isListeningRef.current = true;
    setIsListening(true);
    setErrorText('');
  });

  useSpeechRecognitionEvent('result', (event) => {
    if (isTtsMeterModeRef.current) {
      return;
    }

    const recognitionResults = Array.isArray(event.results) ? event.results : [];
    const latestResult = [...recognitionResults]
      .reverse()
      .find((result) => typeof result?.transcript === 'string' && result.transcript.trim().length > 0);
    const transcript = latestResult?.transcript?.trim?.() || '';
    const mergedEventTranscript = recognitionResults
      .map((result) => (typeof result?.transcript === 'string' ? result.transcript.trim() : ''))
      .filter(Boolean)
      .join(' ')
      .trim();
    const liveChunkRaw = mergedEventTranscript || transcript;
    const liveChunk = normalizeBanglaText(liveChunkRaw);
    const confidence =
      typeof latestResult?.confidence === 'number'
        ? latestResult.confidence
        : recognitionResults.find((result) => typeof result?.confidence === 'number')?.confidence;

    if (typeof confidence === 'number' && confidence >= 0 && Date.now() - lastVolumeEventAtRef.current > 240) {
      setLiveFrequency(confidence);
    }

    if (!liveChunk) {
      return;
    }

    const inferredLang = inferLanguageFromTranscript(liveChunk);
    if (inferredLang) {
      setDetectedLanguage(inferredLang);
      setRecognitionLang(inferredLang);
      setDetectionSource('auto-detect');
    }

    if (isRecordingMode) {
      if (event.isFinal) {
        finalTextRef.current = liveChunk;
        setLiveText(finalTextRef.current);
        return;
      }

      setLiveText(liveChunk);
      return;
    }

    if (event.isFinal) {
      finalTextRef.current = `${finalTextRef.current} ${liveChunk}`.trim();
      setLiveText(finalTextRef.current);
      schedulePauseCommit();
      return;
    }

    const merged = `${finalTextRef.current} ${liveChunk}`.trim();
    setLiveText(merged);
    schedulePauseCommit();
  });

  useSpeechRecognitionEvent('speechstart', () => {
    if (isRecordingMode || isTtsMeterModeRef.current) {
      return;
    }
    setLiveFrequency((prev) => Math.max(prev, 0.7));
    schedulePauseCommit(PAUSE_MS + 300);
  });

  useSpeechRecognitionEvent('speechend', () => {
    if (isRecordingMode || isTtsMeterModeRef.current) {
      return;
    }
    setLiveFrequency((prev) => Math.min(prev, 0.25));
    schedulePauseCommit(750);
  });

  useSpeechRecognitionEvent('audiostart', (event) => {
    recordingStartedAtRef.current = Date.now();
    if (event?.uri) {
      console.log('Recording started for file:', event.uri);
    }
  });

  useSpeechRecognitionEvent('volumechange', (event) => {
    if (isRawMicStreamActive && !isTtsMeterModeRef.current) {
      return;
    }

    const level = parseLevelFromVolumeEvent(event);
    if (level === null) {
      return;
    }

    if (isRecordingMode) {
      recordingEnvelopeRef.current.push(level);
      if (recordingEnvelopeRef.current.length > 600) {
        recordingEnvelopeRef.current.shift();
      }
    }

    if (!isTtsMeterModeRef.current && !isListeningRef.current && !isRecordingMode) {
      return;
    }

    lastVolumeEventAtRef.current = Date.now();
    spectrumPhaseRef.current += isTtsMeterModeRef.current ? 0.45 : 0.33;
    setLiveFrequency(level);
    const seedOffset = isTtsMeterModeRef.current ? 0.9 : 0;
    const rawBars = buildBarsFromLevel(level, spectrumPhaseRef.current + seedOffset);
    const smoothed = smoothBars(spectrumBarsRef.current, rawBars, 0.62, 0.22);
    spectrumBarsRef.current = smoothed;
    setSpectrumBars(smoothed);
  });

  useSpeechRecognitionEvent('audioend', (event) => {
    if (event?.uri) {
      const endedAt = Date.now();
      const startedAt = recordingStartedAtRef.current || endedAt;
      const durationMs = Math.max(0, endedAt - startedAt);
      console.log('Local file path:', event.uri);
      pushMessage('user', '', {
        audioUri: event.uri,
        recordedAt: endedAt,
        durationMs,
        envelope: [...recordingEnvelopeRef.current],
      });
    }
    recordingStartedAtRef.current = null;
    recordingEnvelopeRef.current = [];
    stopRawMicFftStream();
    setIsRecordingMode(false);
  });

  useSpeechRecognitionEvent('languagedetection', (event) => {
    console.log('Language detected:', event.detectedLanguage);
    console.log('Confidence:', event.confidence);
    console.log('Top locale alternatives:', event.topLocaleAlternatives);

    setDetectedLanguage(event.detectedLanguage || 'bn-BD');
    setDetectionConfidence(
      typeof event?.confidence === 'number' ? event.confidence : null
    );
    setDetectionSource('auto-detect');
    setRecognitionLang(event.detectedLanguage || 'bn-BD');
  });

  useSpeechRecognitionEvent('error', (event) => {
    if (isTtsMeterModeRef.current) {
      // Meter mode is best-effort; keep speaking and use fallback animation if Google volume events fail.
      setIsListening(false);
      isListeningRef.current = false;
      isTtsMeterModeRef.current = false;
      return;
    }

    isListeningRef.current = false;
    setIsListening(false);
    setIsRecordingMode(false);
    setLiveFrequency(0);
    shouldSubmitRecordingOnEndRef.current = false;
    clearPauseTimer();

    const message = `${event.error}: ${event.message || 'Speech recognition failed.'}`;
    setErrorText(message);

    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      stopRawMicFftStream();
      return;
    }
  });

  useSpeechRecognitionEvent('end', () => {
    if (isTtsMeterModeRef.current) {
      isListeningRef.current = false;
      setIsListening(false);
      isTtsMeterModeRef.current = false;
      return;
    }

    isListeningRef.current = false;
    setIsListening(false);
    setLiveFrequency(0);
    clearPauseTimer();

    if (isRecordingMode || shouldSubmitRecordingOnEndRef.current) {
      const text = finalTextRef.current.trim() || liveTextRef.current.trim();
      pendingSubmitRef.current = false;
      pendingSubmitTextRef.current = '';
      finalTextRef.current = '';
      shouldSubmitRecordingOnEndRef.current = false;
      stopRawMicFftStream();
      setIsRecordingMode(false);
      if (text) {
        setDraftMessage(text);
      }
      setLiveText('');
      return;
    }

    if (pendingSubmitRef.current) {
      const text = pendingSubmitTextRef.current;
      pendingSubmitRef.current = false;
      pendingSubmitTextRef.current = '';
      handleSendMessage(text);
      return;
    }
  });

  const listeningLabel = useMemo(() => {
    if (isRecordingMode) {
      return 'Recording...';
    }
    if (isSpeakingReply) {
      return 'Speaking Reply...';
    }
    if (isListening) {
      return 'Listening...';
    }
    return 'Idle';
  }, [isListening, isRecordingMode, isSpeakingReply]);

  const frequencyHz = useMemo(() => {
    if (liveFrequency <= 0.001) {
      return 0;
    }
    return Math.round(85 + liveFrequency * 170);
  }, [liveFrequency]);

  const hasVoiceActivity = isListening || isRecordingMode || isPlayingAudio || isSpeakingReply;

  useEffect(() => {
    if (!isSpeakingReply) {
      return;
    }

    const id = setInterval(() => {
      const staleForMs = Date.now() - lastVolumeEventAtRef.current;
      if (staleForMs < 320) {
        return;
      }
      spectrumPhaseRef.current += 0.4;
      const synthetic = 0.3 + Math.abs(Math.sin(spectrumPhaseRef.current)) * 0.45;
      setLiveFrequency(synthetic);
      const rawBars = buildBarsFromLevel(synthetic, spectrumPhaseRef.current);
      const smoothed = smoothBars(spectrumBarsRef.current, rawBars, 0.58, 0.2);
      spectrumBarsRef.current = smoothed;
      setSpectrumBars(smoothed);
    }, 110);

    return () => clearInterval(id);
  }, [isSpeakingReply]);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />

      <View style={styles.headerCard}>
        <Text style={styles.title}>Bangla Voice Chat</Text>
        <Text style={styles.subtitle}>
          Press and hold to record • STT to chat • Instant echo reply + loud TTS
        </Text>
        <Text style={styles.badge}>{listeningLabel}</Text>
        <Text style={styles.detectedLangText}>
          Detected language: {detectedLanguage}
          {detectionConfidence !== null
            ? ` (${Math.round(detectionConfidence * 100)}%)`
            : ''}
        </Text>
        <Text style={styles.detectedLangSubText}>
          Source: {detectionSource}
        </Text>
        <Text style={styles.detectedLangSubText}>
          Active recognition language: {recognitionLang || 'Auto'}
        </Text>
      </View>

      <FlatList
        ref={chatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.chatContent}
        renderItem={({ item }) => {
          const fromUser = item.role === 'user';
          const hasAudio = Boolean(item.audioUri);
          return (
            <View
              style={[
                styles.bubble,
                fromUser ? styles.userBubble : styles.botBubble,
              ]}
            >
              {hasAudio ? (
                <>
                  <Text style={fromUser ? styles.userText : styles.botText}>Recorded voice message</Text>
                  <Text style={fromUser ? styles.userMetaText : styles.botMetaText}>
                    {formatDuration(item.durationMs || 0)} • {formatTimestamp(item.recordedAt || Date.now())}
                  </Text>
                  <TouchableOpacity
                    style={styles.playButton}
                    onPress={() => playRecordedAudio(item)}
                  >
                    <Text style={styles.playButtonText}>Play</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <Text style={fromUser ? styles.userText : styles.botText}>{item.text}</Text>
              )}
            </View>
          );
        }}
        onContentSizeChange={() => chatListRef.current?.scrollToEnd?.({ animated: true })}
        onLayout={() => chatListRef.current?.scrollToEnd?.({ animated: false })}
      />

      <View style={styles.liveCard}>
        <Text style={styles.liveTitle}>Live transcript</Text>
        <Text style={styles.liveBody}>
          {liveTranscript || 'Press and hold Record to speak in Bangla...'}
        </Text>
      </View>

      <View style={styles.meterCard}>
        <Text style={styles.liveTitle}>Dynamic frequency</Text>
        <Text style={styles.liveBody}>{frequencyHz} Hz</Text>
        <View style={styles.meterTrack}>
          <View style={[styles.meterFill, { width: `${liveFrequency <= 0.001 ? 0 : Math.max(6, liveFrequency * 100)}%` }]} />
        </View>
        <View style={styles.spectrumRow}>
          <View style={styles.waveCenterLine} />
          {spectrumBars.map((amp, index) => (
            <View key={`bar-${index}`} style={styles.spectrumBarWrap}>
              {(() => {
                if (!hasVoiceActivity) {
                  return (
                    <View
                      style={[
                        styles.spectrumSpike,
                        {
                          height: 2,
                          opacity: 0.18,
                          width: 1,
                        },
                      ]}
                    />
                  );
                }

                const phaseTick = Math.floor(spectrumPhaseRef.current * 5);
                const sparseBoost = ((index + phaseTick) % 11 === 0) ? 1.45 : 0.68;
                const shaped = Math.pow(Math.max(0.01, amp), 1.55) * sparseBoost;
                const spikeHeight = Math.max(2, Math.round(shaped * 74));
                const spikeOpacity = 0.22 + Math.min(0.75, Math.pow(Math.max(0.01, amp), 0.7));
                return (
                  <View
                    style={[
                      styles.spectrumSpike,
                      {
                        height: spikeHeight,
                        opacity: spikeOpacity,
                        width: ((index + phaseTick) % 15 === 0) ? 1.25 : 1,
                      },
                    ]}
                  />
                );
              })()}
            </View>
          ))}
        </View>
      </View>

      {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

      {draftMessage ? (
        <View style={styles.draftContainer}>
          <TextInput
            style={styles.draftInput}
            placeholder="Edit your message..."
            placeholderTextColor="#94a3b8"
            value={draftMessage}
            onChangeText={setDraftMessage}
            multiline
            maxHeight={100}
          />
          <View style={styles.draftButtonRow}>
            <TouchableOpacity
              style={[styles.button, styles.sendButton]}
              onPress={handleSendDraft}
            >
              <Text style={styles.buttonText}>Send</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => setDraftMessage('')}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      <View style={styles.footerRow}>
        <TouchableOpacity
          style={[styles.button, styles.recordButton, (!recordingSupported || (isListening && !isRecordingMode) || isSpeakingReply) && styles.disabledButton]}
          onPressIn={startRecordMode}
          onPressOut={() => {
            if (isRecordingMode) {
              shouldSubmitRecordingOnEndRef.current = true;
              ExpoSpeechRecognitionModule.stop();
            }
          }}
          disabled={!recordingSupported || (isListening && !isRecordingMode) || isSpeakingReply}
        >
          <Text style={styles.buttonText}>Hold to Speak</Text>
        </TouchableOpacity>
      </View>

      {!recordingSupported ? (
        <Text style={styles.infoText}>Recording persistence is not supported on this device/runtime.</Text>
      ) : null}
      {!IS_EXPO_AUDIO_AVAILABLE ? (
        <Text style={styles.infoText}>ExpoAudio native module not available in this runtime. Audio playback works with fallback, but true FFT bars require a development build.</Text>
      ) : null}
      {!IS_RAW_MIC_FFT_AVAILABLE ? (
        <Text style={styles.infoText}>Raw live mic FFT module not available in this runtime. Build a development client after installing @siteed/audio-studio to enable true microphone FFT bars.</Text>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f4f6f8',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 12,
  },
  headerCard: {
    borderRadius: 16,
    backgroundColor: '#0f172a',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  title: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 4,
    color: '#cbd5e1',
    fontSize: 13,
  },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 10,
    borderRadius: 999,
    backgroundColor: '#1e293b',
    color: '#e2e8f0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    overflow: 'hidden',
    fontWeight: '700',
  },
  detectedLangText: {
    marginTop: 8,
    color: '#cbd5e1',
    fontSize: 12,
  },
  detectedLangSubText: {
    marginTop: 2,
    color: '#94a3b8',
    fontSize: 11,
  },
  chatContent: {
    paddingVertical: 4,
    gap: 8,
    paddingBottom: 8,
  },
  bubble: {
    maxWidth: '86%',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#0ea5e9',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#dbe2ea',
  },
  userText: {
    color: '#f8fafc',
    fontSize: 15,
    lineHeight: 20,
  },
  botText: {
    color: '#0f172a',
    fontSize: 15,
    lineHeight: 20,
  },
  userMetaText: {
    marginTop: 4,
    color: '#e0f2fe',
    fontSize: 12,
  },
  botMetaText: {
    marginTop: 4,
    color: '#64748b',
    fontSize: 12,
  },
  liveCard: {
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe2ea',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  meterCard: {
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe2ea',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  meterTrack: {
    marginTop: 8,
    width: '100%',
    height: 10,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#0ea5e9',
  },
  spectrumRow: {
    marginTop: 12,
    height: 86,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 0,
    borderRadius: 10,
    backgroundColor: '#000000',
    paddingHorizontal: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  waveCenterLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#f8fafc',
    opacity: 0.82,
  },
  spectrumBarWrap: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  spectrumSpike: {
    backgroundColor: '#f8fafc',
    borderRadius: 999,
  },
  liveTitle: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  liveBody: {
    color: '#0f172a',
    minHeight: 44,
    fontSize: 14,
    lineHeight: 20,
  },
  errorText: {
    marginTop: 8,
    color: '#b91c1c',
    fontSize: 13,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    marginBottom: 20,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },

  recordButton: {
    backgroundColor: '#0f172a',
  },
  sendButton: {
    backgroundColor: '#0ea5e9',
  },
  cancelButton: {
    backgroundColor: '#ef4444',
  },
  disabledButton: {
    opacity: 0.5,
  },
  draftContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f1f5f9',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  draftInput: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#0f172a',
    fontSize: 14,
    marginBottom: 10,
    minHeight: 40,
  },
  draftButtonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  playButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#0f172a',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  playButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
  },
  infoText: {
    marginTop: 8,
    marginBottom: 14,
    color: '#475569',
    fontSize: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 16,
  },
});
