import React, { useState, useEffect, useRef } from 'react';
import { Message, ChatSession, SupportLang, detectSupportLang } from '../types/shopease';
import { UserSession } from './useAccountAndOrders';

interface UseVoiceSupportProps {
  activeView: 'shop' | 'chat' | 'voice-support' | 'grievance';
  currentUser: UserSession | null;
  supportSessions: ChatSession[];
  setSupportSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  activeSupportSessionId: string;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  inputValue: string;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  cleanCitation: (text: string) => string;
  setToastMessage: React.Dispatch<React.SetStateAction<string | null>>;
}

export function useVoiceSupport({
  activeView,
  currentUser,
  supportSessions,
  setSupportSessions,
  activeSupportSessionId,
  isLoading,
  setIsLoading,
  inputValue,
  setInputValue,
  inputRef,
  cleanCitation,
  setToastMessage,
}: UseVoiceSupportProps) {
  // Sarvam AI Multilingual Voice Support States
  const [supportGatePassed, setSupportGatePassed] = useState(false);
  const [supportOrderId, setSupportOrderId] = useState('');
  const [supportFirstMsg, setSupportFirstMsg] = useState('');
  const [supportLang, setSupportLang] = useState<SupportLang>('en-IN');
  const [supportGateError, setSupportGateError] = useState('');
  const [isSarvamRecording, setIsSarvamRecording] = useState(false);
  const [sarvamSpeakingId, setSarvamSpeakingId] = useState<string | null>(null);
  const [sarvamTtsLoading, setSarvamTtsLoading] = useState<string | null>(null);
  const [isSupportAutoSpeak, setIsSupportAutoSpeak] = useState(true);

  const sarvamMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const sarvamAudioChunksRef = useRef<Blob[]>([]);
  const sarvamCurrentAudioRef = useRef<HTMLAudioElement | null>(null);
  const sarvamSpeechRecRef = useRef<any>(null);
  const sarvamRecStartTimeRef = useRef<number>(0);

  // Hands-Free Phone Call VAD & Auto-Listen Refs
  const sarvamSilenceTimerRef = useRef<any>(null);
  const sarvamVadIntervalRef = useRef<any>(null);
  const sarvamAudioContextRef = useRef<AudioContext | null>(null);
  const sarvamStreamRef = useRef<MediaStream | null>(null);
  const sarvamSpeechDetectedRef = useRef<boolean>(false);
  const autoListenTimeoutRef = useRef<any>(null);

  // Gate voice typing refs
  const [isGateRecording, setIsGateRecording] = useState(false);
  const gateMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const gateAudioChunksRef = useRef<Blob[]>([]);
  const gateSpeechRecRef = useRef<any>(null);

  // Voice Call Interface states
  const [callDuration, setCallDuration] = useState(0);
  const [showCaptions, setShowCaptions] = useState(false);
  const [lastSpokenAnswer, setLastSpokenAnswer] = useState<{ text: string; id: string; lang: SupportLang } | null>(null);
  const callTimerRef = useRef<any>(null);

  // Sync refs to safely evaluate state inside async audio/recording callbacks
  const activeViewRef = useRef(activeView);
  const supportGatePassedRef = useRef(supportGatePassed);
  const sarvamSpeakingIdRef = useRef(sarvamSpeakingId);
  const isSarvamRecordingRef = useRef(isSarvamRecording);
  const isLoadingRef = useRef(isLoading);
  const supportLangRef = useRef(supportLang);
  const userMutedMicRef = useRef<boolean>(false);

  useEffect(() => { activeViewRef.current = activeView; }, [activeView]);
  useEffect(() => { supportGatePassedRef.current = supportGatePassed; }, [supportGatePassed]);
  useEffect(() => { sarvamSpeakingIdRef.current = sarvamSpeakingId; }, [sarvamSpeakingId]);
  useEffect(() => { isSarvamRecordingRef.current = isSarvamRecording; }, [isSarvamRecording]);
  useEffect(() => { isLoadingRef.current = isLoading; }, [isLoading]);
  useEffect(() => { supportLangRef.current = supportLang; }, [supportLang]);

  // Clean terminate function for Voice Support phone call (strictly shuts off mic hardware)
  const endVoiceCall = () => {
    userMutedMicRef.current = true;
    if (autoListenTimeoutRef.current) {
      clearTimeout(autoListenTimeoutRef.current);
      autoListenTimeoutRef.current = null;
    }
    if (sarvamSilenceTimerRef.current) {
      clearTimeout(sarvamSilenceTimerRef.current);
      sarvamSilenceTimerRef.current = null;
    }
    if (sarvamVadIntervalRef.current) {
      clearInterval(sarvamVadIntervalRef.current);
      sarvamVadIntervalRef.current = null;
    }
    if (sarvamAudioContextRef.current) {
      try { sarvamAudioContextRef.current.close(); } catch {}
      sarvamAudioContextRef.current = null;
    }
    if (sarvamStreamRef.current) {
      sarvamStreamRef.current.getTracks().forEach(t => {
        try { t.stop(); t.enabled = false; } catch {}
      });
      sarvamStreamRef.current = null;
    }
    if (sarvamSpeechRecRef.current) {
      try {
        sarvamSpeechRecRef.current.abort();
        sarvamSpeechRecRef.current.stop();
      } catch {}
      sarvamSpeechRecRef.current = null;
    }
    if (sarvamMediaRecorderRef.current) {
      try {
        if (sarvamMediaRecorderRef.current.state === 'recording') {
          sarvamMediaRecorderRef.current.stop();
        }
      } catch {}
      sarvamMediaRecorderRef.current = null;
    }
    if (sarvamCurrentAudioRef.current) {
      sarvamCurrentAudioRef.current.pause();
      sarvamCurrentAudioRef.current = null;
    }
    setSarvamSpeakingId(null);
    setIsSarvamRecording(false);
    setSupportGatePassed(false);
    setSupportOrderId('');
    setSupportGateError('');
  };

  // Voice Call Duration Timer and cleanup
  useEffect(() => {
    if (activeView === 'voice-support' && supportGatePassed) {
      callTimerRef.current = setInterval(() => {
        setCallDuration(s => s + 1);
      }, 1000);
    } else {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      setCallDuration(0);
      if (activeView !== 'voice-support' || !supportGatePassed) {
        if (autoListenTimeoutRef.current) clearTimeout(autoListenTimeoutRef.current);
        if (sarvamSilenceTimerRef.current) clearTimeout(sarvamSilenceTimerRef.current);
        if (sarvamVadIntervalRef.current) clearInterval(sarvamVadIntervalRef.current);
        if (sarvamAudioContextRef.current) {
          try { sarvamAudioContextRef.current.close(); } catch {}
          sarvamAudioContextRef.current = null;
        }
        if (sarvamStreamRef.current) {
          sarvamStreamRef.current.getTracks().forEach(t => t.stop());
          sarvamStreamRef.current = null;
        }
      }
    }
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      if (autoListenTimeoutRef.current) clearTimeout(autoListenTimeoutRef.current);
      if (sarvamSilenceTimerRef.current) clearTimeout(sarvamSilenceTimerRef.current);
      if (sarvamVadIntervalRef.current) clearInterval(sarvamVadIntervalRef.current);
      if (sarvamAudioContextRef.current) {
        try { sarvamAudioContextRef.current.close(); } catch {}
        sarvamAudioContextRef.current = null;
      }
      if (sarvamStreamRef.current) {
        sarvamStreamRef.current.getTracks().forEach(t => t.stop());
        sarvamStreamRef.current = null;
      }
    };
  }, [activeView, supportGatePassed]);

  // ── Sarvam AI TTS: plays a bot message aloud ──
  const speakWithSarvam = async (text: string, messageId: string, langCode?: string) => {
    if (sarvamSpeakingId === messageId) {
      sarvamCurrentAudioRef.current?.pause();
      sarvamCurrentAudioRef.current = null;
      setSarvamSpeakingId(null);
      return;
    }
    sarvamCurrentAudioRef.current?.pause();
    sarvamCurrentAudioRef.current = null;
    const lang = langCode || supportLang;
    const cleanText = text.replace(/\[\d+\]/g, '').replace(/[*_#`~]/g, '').replace(/https?:\/\/\S+/g, '').replace(/\n+/g, ' ').trim();
    if (!cleanText) return;
    setSarvamTtsLoading(messageId);
    try {
      const res = await fetch('/api/sarvam/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, language_code: lang, speaker: 'ishita' }),
      });
      const data = await res.json();
      if (!res.ok || !data.audio) throw new Error(data.error || 'TTS failed');
      const byteChars = atob(data.audio);
      const byteNums = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) byteNums[i] = byteChars.charCodeAt(i);
      const audioBlob = new Blob([new Uint8Array(byteNums)], { type: 'audio/wav' });
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      sarvamCurrentAudioRef.current = audio;
      setSarvamSpeakingId(messageId);
      setLastSpokenAnswer({ text: cleanText, id: messageId, lang: (lang as SupportLang) });
      audio.play();
      audio.onended = () => {
        setSarvamSpeakingId(null);
        sarvamCurrentAudioRef.current = null;
        URL.revokeObjectURL(audioUrl);
        if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current && !isLoadingRef.current) {
          if (autoListenTimeoutRef.current) clearTimeout(autoListenTimeoutRef.current);
          autoListenTimeoutRef.current = setTimeout(() => {
            if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current && !isSarvamRecordingRef.current && !sarvamSpeakingIdRef.current) {
              handleSarvamMic();
            }
          }, 450);
        }
      };
      audio.onerror = () => {
        setSarvamSpeakingId(null);
        sarvamCurrentAudioRef.current = null;
        if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current && !isLoadingRef.current) {
          if (autoListenTimeoutRef.current) clearTimeout(autoListenTimeoutRef.current);
          autoListenTimeoutRef.current = setTimeout(() => {
            if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current && !isSarvamRecordingRef.current && !sarvamSpeakingIdRef.current) {
              handleSarvamMic();
            }
          }, 600);
        }
      };
    } catch (err) {
      console.error('Sarvam TTS error:', err);
      setSarvamSpeakingId(null);
      if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current && !isLoadingRef.current) {
        if (autoListenTimeoutRef.current) clearTimeout(autoListenTimeoutRef.current);
        autoListenTimeoutRef.current = setTimeout(() => {
          if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current && !isSarvamRecordingRef.current && !sarvamSpeakingIdRef.current) {
            handleSarvamMic();
          }
        }, 800);
      }
    } finally {
      setSarvamTtsLoading(null);
    }
  };

  // ── Gate voice typing: Speak to type into first message box ──
  const handleGateVoiceTyping = async () => {
    if (isGateRecording) {
      gateMediaRecorderRef.current?.stop();
      if (gateSpeechRecRef.current) {
        try { gateSpeechRecRef.current.stop(); } catch {}
        gateSpeechRecRef.current = null;
      }
      setIsGateRecording(false);
      return;
    }
    setSupportGateError('');

    const SpeechRec = typeof window !== 'undefined' && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = supportLang;
        let finalTxt = '';
        rec.onresult = (e: any) => {
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) {
              finalTxt += (finalTxt ? ' ' : '') + e.results[i][0].transcript;
            } else {
              interim += e.results[i][0].transcript;
            }
          }
          const full = (finalTxt + ' ' + interim).trim();
          if (full) setSupportFirstMsg(full);
        };
        rec.onerror = () => {};
        rec.start();
        gateSpeechRecRef.current = rec;
      } catch (err) {
        console.warn('SpeechRecognition failed:', err);
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      gateAudioChunksRef.current = [];
      gateMediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => { if (e.data.size > 0) gateAudioChunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        setIsGateRecording(false);
        const blob = new Blob(gateAudioChunksRef.current, { type: 'audio/webm' });
        if (blob.size < 1000) return;
        const fd = new FormData();
        fd.append('file', blob, 'audio.webm');
        fd.append('language_code', supportLang);
        fd.append('model', 'saaras:v3');
        try {
          const res = await fetch('/api/sarvam/stt', { method: 'POST', body: fd });
          const data = await res.json();
          if (data.transcript && data.transcript.trim()) {
            setSupportFirstMsg(data.transcript.trim());
          }
        } catch (err) { console.error('Sarvam STT gate error:', err); }
      };
      recorder.start();
      setIsGateRecording(true);
    } catch (err: any) {
      setIsGateRecording(false);
      if (gateSpeechRecRef.current) {
        try { gateSpeechRecRef.current.stop(); } catch {}
        gateSpeechRecRef.current = null;
      }
      if (err.name === 'NotAllowedError') setToastMessage('⚠️ Microphone access denied. Please allow mic permission.');
      else console.error('Gate mic error:', err);
    }
  };

  // ── Send message in Voice Support and speak response ──
  const sendVoiceSupportMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isLoading) return;
    const currentActiveId = activeSupportSessionId;
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: text, timestamp: new Date() };
    setSupportSessions(prev => prev.map(s => s.id === currentActiveId ? { ...s, messages: [...s.messages, userMsg], updatedAt: new Date() } : s));
    setInputValue('');
    setIsLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: text,
          order_id: supportOrderId.toUpperCase(),
          thread_id: currentActiveId,
          user_id: currentUser?.id?.toString() || '',
          username: currentUser?.username || '',
        })
      });

      if (res.status === 403) {
        const forbiddenMsg = supportLang === 'hi-IN'
          ? 'यह ऑर्डर आपके खाते से संबंधित नहीं है। कृपया अपना ऑर्डर ID चेक करें।'
          : supportLang === 'mr-IN'
          ? 'हा ऑर्डर आपल्या खात्याशी संबंधित नाही. कृपया आपला ऑर्डर ID तपासा.'
          : '⚠️ This order does not belong to your account. Please check your Order ID.';
        const botMsg: Message = { id: crypto.randomUUID(), role: 'assistant', content: forbiddenMsg, timestamp: new Date() };
        setSupportSessions(prev => prev.map(s => s.id === currentActiveId ? { ...s, messages: [...s.messages, botMsg], updatedAt: new Date() } : s));
        speakWithSarvam(forbiddenMsg, botMsg.id, supportLang);
        return;
      }

      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      const cleaned = cleanCitation(data.res || '');
      const botMsg: Message = { id: crypto.randomUUID(), role: 'assistant', content: cleaned, timestamp: new Date() };
      setSupportSessions(prev => prev.map(s => s.id === currentActiveId ? { ...s, messages: [...s.messages, botMsg], updatedAt: new Date() } : s));
      if (cleaned) {
        speakWithSarvam(cleaned, botMsg.id, detectSupportLang(cleaned));
      }
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Sarvam AI STT: MediaRecorder → /api/sarvam/stt (with Hands-Free Phone Call VAD) ──
  const handleSarvamMic = async () => {
    if (isSarvamRecording) {
      userMutedMicRef.current = true;
      if (autoListenTimeoutRef.current) {
        clearTimeout(autoListenTimeoutRef.current);
        autoListenTimeoutRef.current = null;
      }
      if (sarvamSilenceTimerRef.current) {
        clearTimeout(sarvamSilenceTimerRef.current);
        sarvamSilenceTimerRef.current = null;
      }
      if (sarvamVadIntervalRef.current) {
        clearInterval(sarvamVadIntervalRef.current);
        sarvamVadIntervalRef.current = null;
      }
      if (sarvamAudioContextRef.current) {
        try { sarvamAudioContextRef.current.close(); } catch {}
        sarvamAudioContextRef.current = null;
      }
      if (sarvamStreamRef.current) {
        sarvamStreamRef.current.getTracks().forEach(t => {
          try { t.stop(); t.enabled = false; } catch {}
        });
        sarvamStreamRef.current = null;
      }
      if (sarvamSpeechRecRef.current) {
        try {
          sarvamSpeechRecRef.current.abort();
          sarvamSpeechRecRef.current.stop();
        } catch {}
        sarvamSpeechRecRef.current = null;
      }
      if (sarvamMediaRecorderRef.current && sarvamMediaRecorderRef.current.state === 'recording') {
        try { sarvamMediaRecorderRef.current.stop(); } catch {}
      }
      sarvamMediaRecorderRef.current = null;
      setIsSarvamRecording(false);
      return;
    }

    userMutedMicRef.current = false;

    if (autoListenTimeoutRef.current) {
      clearTimeout(autoListenTimeoutRef.current);
      autoListenTimeoutRef.current = null;
    }

    if (sarvamSpeakingId || sarvamCurrentAudioRef.current) {
      sarvamCurrentAudioRef.current?.pause();
      sarvamCurrentAudioRef.current = null;
      setSarvamSpeakingId(null);
    }

    sarvamSpeechDetectedRef.current = false;

    const triggerSilenceStop = () => {
      if (sarvamSilenceTimerRef.current) {
        clearTimeout(sarvamSilenceTimerRef.current);
        sarvamSilenceTimerRef.current = null;
      }
      if (sarvamVadIntervalRef.current) {
        clearInterval(sarvamVadIntervalRef.current);
        sarvamVadIntervalRef.current = null;
      }
      if (sarvamSpeechRecRef.current) {
        try {
          sarvamSpeechRecRef.current.abort();
          sarvamSpeechRecRef.current.stop();
        } catch {}
        sarvamSpeechRecRef.current = null;
      }
      if (sarvamMediaRecorderRef.current && sarvamMediaRecorderRef.current.state === 'recording') {
        sarvamMediaRecorderRef.current.stop();
      }
    };

    const SpeechRec = typeof window !== 'undefined' && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = supportLang;
        let finalTxt = '';
        rec.onresult = (e: any) => {
          sarvamSpeechDetectedRef.current = true;
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) {
              finalTxt += (finalTxt ? ' ' : '') + e.results[i][0].transcript;
            } else {
              interim += e.results[i][0].transcript;
            }
          }
          const full = (finalTxt + ' ' + interim).trim();
          if (full) setInputValue(full);

          if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current) {
            if (sarvamSilenceTimerRef.current) clearTimeout(sarvamSilenceTimerRef.current);
            sarvamSilenceTimerRef.current = setTimeout(() => {
              triggerSilenceStop();
            }, 1500);
          }
        };
        rec.onerror = () => {};
        rec.start();
        sarvamSpeechRecRef.current = rec;
      } catch (err) {
        console.warn('SpeechRecognition failed:', err);
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      sarvamStreamRef.current = stream;
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      sarvamAudioChunksRef.current = [];
      sarvamMediaRecorderRef.current = recorder;

      if (activeViewRef.current === 'voice-support' && supportGatePassedRef.current) {
        try {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            const audioCtx = new AudioContextClass();
            sarvamAudioContextRef.current = audioCtx;
            const source = audioCtx.createMediaStreamSource(stream);
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 512;
            analyser.smoothingTimeConstant = 0.3;
            source.connect(analyser);

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            let consecutiveQuietTicks = 0;
            const CHECK_INTERVAL = 100;

            sarvamVadIntervalRef.current = setInterval(() => {
              if (!isSarvamRecordingRef.current) return;
              analyser.getByteFrequencyData(dataArray);
              let sum = 0;
              for (let i = 0; i < bufferLength; i++) {
                sum += dataArray[i];
              }
              const averageVolume = sum / bufferLength;

              if (averageVolume > 14) {
                sarvamSpeechDetectedRef.current = true;
                consecutiveQuietTicks = 0;
                if (sarvamSilenceTimerRef.current) {
                  clearTimeout(sarvamSilenceTimerRef.current);
                  sarvamSilenceTimerRef.current = null;
                }
              } else if (sarvamSpeechDetectedRef.current) {
                consecutiveQuietTicks++;
                if (consecutiveQuietTicks >= 15) {
                  consecutiveQuietTicks = 0;
                  sarvamSpeechDetectedRef.current = false;
                  triggerSilenceStop();
                }
              }
            }, CHECK_INTERVAL);
          }
        } catch (vadInitErr) {
          console.warn('VAD AudioContext init warning:', vadInitErr);
        }
      }

      recorder.ondataavailable = (e) => { if (e.data.size > 0) sarvamAudioChunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach(t => {
          try { t.stop(); t.enabled = false; } catch {}
        });
        sarvamStreamRef.current = null;

        if (sarvamSpeechRecRef.current) {
          try {
            sarvamSpeechRecRef.current.abort();
            sarvamSpeechRecRef.current.stop();
          } catch {}
          sarvamSpeechRecRef.current = null;
        }

        if (sarvamVadIntervalRef.current) {
          clearInterval(sarvamVadIntervalRef.current);
          sarvamVadIntervalRef.current = null;
        }
        if (sarvamSilenceTimerRef.current) {
          clearTimeout(sarvamSilenceTimerRef.current);
          sarvamSilenceTimerRef.current = null;
        }
        if (sarvamAudioContextRef.current) {
          try { sarvamAudioContextRef.current.close(); } catch {}
          sarvamAudioContextRef.current = null;
        }
        setIsSarvamRecording(false);

        if (userMutedMicRef.current || !supportGatePassedRef.current || activeViewRef.current !== 'voice-support') {
          return;
        }

        const recordDuration = Date.now() - (sarvamRecStartTimeRef.current || 0);
        const blob = new Blob(sarvamAudioChunksRef.current, { type: 'audio/webm' });

        if (recordDuration < 600 || blob.size < 1200) {
          const fallback = inputRef.current?.value?.trim() || inputValue.trim();
          if (fallback) {
            sendVoiceSupportMessage(fallback);
          } else {
            if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current) {
              if (autoListenTimeoutRef.current) clearTimeout(autoListenTimeoutRef.current);
              autoListenTimeoutRef.current = setTimeout(() => {
                if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current && !isSarvamRecordingRef.current && !sarvamSpeakingIdRef.current && !isLoadingRef.current) {
                  handleSarvamMic();
                }
              }, 700);
            } else {
              const shortMsg = supportLang === 'hi-IN'
                ? '⚠️ रिकॉर्डिंग बहुत छोटी थी। कृपया माइक दबाकर साफ़ बोलें।'
                : supportLang === 'mr-IN'
                ? '⚠️ रेकॉर्डिंग खूप लहान होती. कृपया माइक दाबून स्पष्ट बोला.'
                : '⚠️ Too short! Please tap the mic and speak clearly.';
              setToastMessage(shortMsg);
            }
          }
          return;
        }

        const fd = new FormData();
        fd.append('file', blob, 'audio.webm');
        fd.append('language_code', supportLangRef.current || supportLang);
        fd.append('model', 'saaras:v3');
        try {
          const res = await fetch('/api/sarvam/stt', { method: 'POST', body: fd });
          const data = await res.json();
          const transcript = data.transcript && data.transcript.trim();
          if (transcript) {
            setInputValue(transcript);
            sendVoiceSupportMessage(transcript);
          } else {
            const fallback = inputRef.current?.value?.trim() || inputValue.trim();
            if (fallback) {
              sendVoiceSupportMessage(fallback);
            } else {
              if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current) {
                if (autoListenTimeoutRef.current) clearTimeout(autoListenTimeoutRef.current);
                autoListenTimeoutRef.current = setTimeout(() => {
                  if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current && !isSarvamRecordingRef.current && !sarvamSpeakingIdRef.current && !isLoadingRef.current) {
                    handleSarvamMic();
                  }
                }, 700);
              } else {
                const noSpeechMsg = supportLang === 'hi-IN'
                  ? '⚠️ आवाज़ सुनाई नहीं दी। कृपया दोबारा बोलें।'
                  : supportLang === 'mr-IN'
                  ? '⚠️ आवाज ऐकू आला नाही. कृपया पुन्हा बोला.'
                  : '⚠️ No speech detected. Please tap the mic and try again.';
                setToastMessage(noSpeechMsg);
              }
            }
          }
        } catch (err) {
          console.error('Sarvam STT error:', err);
          const fallback = inputRef.current?.value?.trim() || inputValue.trim();
          if (fallback) {
            sendVoiceSupportMessage(fallback);
          } else {
            if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current) {
              if (autoListenTimeoutRef.current) clearTimeout(autoListenTimeoutRef.current);
              autoListenTimeoutRef.current = setTimeout(() => {
                if (!userMutedMicRef.current && activeViewRef.current === 'voice-support' && supportGatePassedRef.current && !isSarvamRecordingRef.current && !sarvamSpeakingIdRef.current && !isLoadingRef.current) {
                  handleSarvamMic();
                }
              }, 1000);
            } else {
              setToastMessage('⚠️ Speech recognition error. Please check your mic and try again.');
            }
          }
        }
      };
      sarvamRecStartTimeRef.current = Date.now();
      recorder.start();
      setIsSarvamRecording(true);
    } catch (err: any) {
      setIsSarvamRecording(false);
      if (sarvamSpeechRecRef.current) {
        try { sarvamSpeechRecRef.current.stop(); } catch {}
        sarvamSpeechRecRef.current = null;
      }
      if (err.name === 'NotAllowedError') setToastMessage('⚠️ Microphone access denied. Please allow mic permission.');
      else console.error('Sarvam mic error:', err);
    }
  };

  return {
    supportGatePassed,
    setSupportGatePassed,
    supportOrderId,
    setSupportOrderId,
    supportFirstMsg,
    setSupportFirstMsg,
    supportLang,
    setSupportLang,
    supportGateError,
    setSupportGateError,
    isSarvamRecording,
    sarvamSpeakingId,
    setSarvamSpeakingId,
    sarvamTtsLoading,
    isSupportAutoSpeak,
    setIsSupportAutoSpeak,
    sarvamCurrentAudioRef,
    isGateRecording,
    callDuration,
    showCaptions,
    setShowCaptions,
    lastSpokenAnswer,
    userMutedMicRef,
    endVoiceCall,
    speakWithSarvam,
    handleGateVoiceTyping,
    sendVoiceSupportMessage,
    handleSarvamMic,
  };
}
