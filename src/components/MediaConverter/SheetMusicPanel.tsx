import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  Music,
  Play,
  Square,
  Download,
  FileCode2,
  FileText,
  Loader2,
  Sliders,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { saveAs } from 'file-saver';
import { useLanguage } from '../../contexts/LanguageContext';

export interface TranscribedNote {
  midi: number;
  name: string; // e.g. 'C4'
  solfegeKo: string; // e.g. '도'
  startSec: number;
  durationSec: number;
  beats: number; // quantized in quarter-note beats (0.25, 0.5, 1, 2, 4)
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE_KO = ['도', '도#', '레', '레#', '미', '파', '파#', '솔', '솔#', '라', '라#', '시'];

// Diatonic step index relative to C0 (0=C, 1=D, 2=E, 3=F, 4=G, 5=A, 6=B)
const DIATONIC_MAP = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const IS_SHARP = [false, true, false, true, false, false, true, false, true, false, true, false];

function midiToNote(midi: number) {
  const m = Math.max(21, Math.min(108, Math.round(midi)));
  const pc = m % 12;
  const oct = Math.floor(m / 12) - 1;
  return {
    midi: m,
    name: `${NOTE_NAMES[pc]}${oct}`,
    solfegeKo: `${SOLFEGE_KO[pc]}${oct}`,
  };
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// In-place Radix-2 Cooley-Tukey FFT
function fftMagnitude(real: Float32Array, imag: Float32Array): Float32Array {
  const n = real.length;
  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      [real[i], real[j]] = [real[j], real[i]];
      [imag[i], imag[j]] = [imag[j], imag[i]];
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }
  for (let s = 1; s < n; s <<= 1) {
    const angle = -Math.PI / s;
    const wReal = Math.cos(angle);
    const wImag = Math.sin(angle);
    for (let k = 0; k < n; k += s << 1) {
      let curR = 1;
      let curI = 0;
      for (let m = 0; m < s; m++) {
        const i1 = k + m;
        const i2 = i1 + s;
        const tR = curR * real[i2] - curI * imag[i2];
        const tI = curR * imag[i2] + curI * real[i2];
        real[i2] = real[i1] - tR;
        imag[i2] = imag[i1] - tI;
        real[i1] += tR;
        imag[i1] += tI;
        const nextR = curR * wReal - curI * wImag;
        curI = curR * wImag + curI * wReal;
        curR = nextR;
      }
    }
  }
  const half = n >> 1;
  const mag = new Float32Array(half);
  for (let i = 0; i < half; i++) {
    mag[i] = Math.hypot(real[i], imag[i]);
  }
  return mag;
}

// Harmonic-sum FFT detector with tonality check & pitch continuity
function detectMelodyMidiFFT(
  frame: Float32Array,
  sampleRate: number,
  prevMidi: number | null,
  fftSize = 8192
): { midi: number | null; rms: number } {
  let rms = 0;
  for (let i = 0; i < frame.length; i++) rms += frame[i] * frame[i];
  rms = Math.sqrt(rms / frame.length);
  if (rms < 0.008) return { midi: null, rms };

  const real = new Float32Array(fftSize);
  const imag = new Float32Array(fftSize);
  const len = Math.min(frame.length, fftSize);
  for (let i = 0; i < len; i++) {
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (len - 1)));
    real[i] = frame[i] * hann;
  }

  const mag = fftMagnitude(real, imag);
  const binHz = sampleRate / fftSize;

  // Compute average noise floor in melody band (220Hz - 1400Hz)
  const lowBin = Math.max(1, Math.floor(220 / binHz));
  const highBin = Math.min(mag.length - 1, Math.ceil(1400 / binHz));
  let bandSum = 0;
  for (let b = lowBin; b <= highBin; b++) bandSum += mag[b];
  const avgMag = bandSum / Math.max(1, highBin - lowBin + 1);

  const sampleBin = (hz: number) => {
    const idx = Math.round(hz / binHz);
    if (idx <= 1 || idx >= mag.length - 1) return 0;
    return Math.max(mag[idx - 1], mag[idx], mag[idx + 1]);
  };

  // Search treble melody range G3 (55) to C6 (84) with continuity preference
  let bestMidi = -1;
  let bestScore = 0;
  let rawBestPeak = 0;

  for (let m = 55; m <= 84; m++) {
    const f0 = midiToFreq(m);
    const h1 = sampleBin(f0);
    const h2 = sampleBin(f0 * 2);
    const h3 = sampleBin(f0 * 3);
    let score = h1 + 0.55 * h2 + 0.25 * h3;

    // Gentle continuity bonus to avoid random octave/large jumps on noisy frames
    if (prevMidi !== null) {
      const dist = Math.abs(m - prevMidi);
      if (dist === 0) score *= 1.18;
      else if (dist <= 4) score *= 1.08;
      else if (dist > 10) score *= 0.82;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMidi = m;
      rawBestPeak = h1;
    }
  }

  // Reject percussive/noisy frames where peak doesn't stand out above band average
  if (bestMidi === -1 || avgMag <= 0 || rawBestPeak < avgMag * 2.4) {
    return { midi: null, rms };
  }
  return { midi: bestMidi, rms };
}

// Fast YIN-style normalized difference pitch detector for solo monophonic audio
function detectPitchHz(frame: Float32Array, sampleRate: number, minHz = 130, maxHz = 1100): number | null {
  let rms = 0;
  for (let i = 0; i < frame.length; i++) {
    rms += frame[i] * frame[i];
  }
  rms = Math.sqrt(rms / frame.length);
  if (rms < 0.015) return null;

  const minLag = Math.max(8, Math.floor(sampleRate / maxHz));
  const maxLag = Math.min(Math.floor(frame.length / 2), Math.floor(sampleRate / minHz));
  if (maxLag <= minLag) return null;

  const diff = new Float32Array(maxLag + 1);
  for (let tau = minLag; tau <= maxLag; tau++) {
    let sum = 0;
    for (let i = 0; i < frame.length - tau; i++) {
      const d = frame[i] - frame[i + tau];
      sum += d * d;
    }
    diff[tau] = sum;
  }

  // Cumulative mean normalized difference
  let runningSum = 0;
  const cmndf = new Float32Array(maxLag + 1);
  cmndf[0] = 1;
  for (let tau = 1; tau <= maxLag; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  // Find first dip below threshold
  const threshold = 0.22;
  let bestTau = -1;
  for (let tau = minLag; tau < maxLag; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 <= maxLag && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  if (bestTau === -1) {
    // Fallback to global minimum
    let minVal = 1;
    for (let tau = minLag; tau <= maxLag; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        bestTau = tau;
      }
    }
    if (minVal > 0.38 || bestTau === -1) return null;
  }

  // Parabolic interpolation for sub-sample precision
  let betterTau = bestTau;
  if (bestTau > minLag && bestTau < maxLag) {
    const s0 = cmndf[bestTau - 1];
    const s1 = cmndf[bestTau];
    const s2 = cmndf[bestTau + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (denom !== 0) {
      betterTau += (s2 - s0) / denom;
    }
  }

  return sampleRate / betterTau;
}

function encodeMonoWavBase64(audioBuffer: AudioBuffer, maxSec: number): string {
  const targetRate = 16000;
  const srcRate = audioBuffer.sampleRate;
  const maxSrcSamples = Math.min(audioBuffer.length, Math.floor(maxSec * srcRate));
  const outLen = Math.floor((maxSrcSamples * targetRate) / srcRate);
  const chCount = audioBuffer.numberOfChannels;

  // Mix & downsample to 16kHz 16-bit mono PCM (~32KB/sec)
  const buffer = new ArrayBuffer(44 + outLen * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + outLen * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, targetRate, true);
  view.setUint32(28, targetRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, outLen * 2, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < chCount; c++) channels.push(audioBuffer.getChannelData(c));

  for (let i = 0; i < outLen; i++) {
    const srcIdx = Math.min(maxSrcSamples - 1, Math.floor((i * srcRate) / targetRate));
    let sample = 0;
    for (let c = 0; c < chCount; c++) sample += channels[c][srcIdx] / chCount;
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function quantizeBeats(durationSec: number, bpm: number): number {
  const rawBeats = (durationSec * bpm) / 60;
  const grid = [0.25, 0.5, 1, 1.5, 2, 3, 4];
  let best = grid[0];
  let minDist = Math.abs(rawBeats - best);
  for (const g of grid) {
    const d = Math.abs(rawBeats - g);
    if (d < minDist) {
      minDist = d;
      best = g;
    }
  }
  return best;
}

export const SheetMusicPanel: React.FC = () => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const L = (ko: string, en: string) => (isEn ? en : ko);

  const [fileName, setFileName] = useState<string>('');
  const [bpm, setBpm] = useState<number>(110);
  const [maxSeconds, setMaxSeconds] = useState<number>(30);
  const [analysisMode, setAnalysisMode] = useState<'ai' | 'melody' | 'solo'>('ai');
  const [showNoteLabels, setShowNoteLabels] = useState<boolean>(true);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<TranscribedNote[]>([]);
  const [audioDuration, setAudioDuration] = useState<number>(0);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeNoteIdx, setActiveNoteIdx] = useState<number>(-1);
  const [pdfExporting, setPdfExporting] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const playCtxRef = useRef<AudioContext | null>(null);
  const playTimersRef = useRef<number[]>([]);

  const stopPlayback = useCallback(() => {
    playTimersRef.current.forEach((id) => window.clearTimeout(id));
    playTimersRef.current = [];
    if (playCtxRef.current) {
      try {
        playCtxRef.current.close();
      } catch {}
      playCtxRef.current = null;
    }
    setIsPlaying(false);
    setActiveNoteIdx(-1);
  }, []);

  useEffect(() => {
    return () => stopPlayback();
  }, [stopPlayback]);

  const analyzeFile = async (file: File) => {
    stopPlayback();
    setAnalyzing(true);
    setError(null);
    setFileName(file.name);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      await ctx.close();

      setAudioDuration(audioBuffer.duration);

      // ── AI Mode (Gemini 2.5 Flash via /api/transcribe-score) ──
      if (analysisMode === 'ai') {
        const audioBase64 = encodeMonoWavBase64(audioBuffer, Math.min(maxSeconds, 45));
        const res = await fetch('/api/transcribe-score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64,
            mimeType: 'audio/wav',
          }),
        });

        const ct = res.headers.get('content-type') || '';
        if (res.status === 503 || res.status === 404 || !ct.includes('application/json')) {
          throw new Error(
            L(
              '서버에 GEMINI_API_KEY가 아직 등록되지 않았습니다. Cloudflare Pages Variables에 GEMINI_API_KEY를 등록하거나 추출 모드를 [일반 음악/영상 멜로디]로 바꿔주세요.',
              'GEMINI_API_KEY is not configured on Cloudflare Pages yet. Add GEMINI_API_KEY in Variables or switch Mode to Local Melody.'
            )
          );
        }

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || `AI Error (${res.status})`);
        }

        const aiBpm = Math.max(60, Math.min(180, Math.round(Number(data?.bpm) || bpm)));
        setBpm(aiBpm);

        const aiNotes: TranscribedNote[] = (Array.isArray(data?.notes) ? data.notes : [])
          .filter((n: any) => typeof n?.midi === 'number' && n.midi >= 40 && n.midi <= 96)
          .slice(0, 140)
          .map((n: any) => {
            const info = midiToNote(n.midi);
            const dur = Math.max(0.12, Number(n.durationSec) || 0.35);
            return {
              midi: info.midi,
              name: info.name,
              solfegeKo: info.solfegeKo,
              startSec: Number(n.startSec) || 0,
              durationSec: Number(dur.toFixed(2)),
              beats: quantizeBeats(dur, aiBpm),
            };
          });

        setNotes(aiNotes);
        if (aiNotes.length === 0) {
          setError(L('AI가 음표를 추출하지 못했습니다. 다른 구간이나 파일을 시도해보세요.', 'AI could not extract notes from this clip.'));
        }
        return;
      }

      const sr = audioBuffer.sampleRate;
      const totalSamples = Math.min(
        audioBuffer.length,
        Math.floor(maxSeconds * sr)
      );

      // Apply bandpass filter (220Hz - 1400Hz) in melody mode to remove drums/bass rumble
      let mono: Float32Array;
      if (analysisMode === 'melody' && typeof OfflineAudioContext !== 'undefined') {
        const offCtx = new OfflineAudioContext(1, totalSamples, sr);
        const src = offCtx.createBufferSource();
        src.buffer = audioBuffer;

        const hp = offCtx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 210;

        const lp = offCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1450;

        src.connect(hp);
        hp.connect(lp);
        lp.connect(offCtx.destination);
        src.start(0);
        const filtered = await offCtx.startRendering();
        mono = filtered.getChannelData(0);
      } else {
        mono = new Float32Array(totalSamples);
        const chCount = audioBuffer.numberOfChannels;
        for (let ch = 0; ch < chCount; ch++) {
          const data = audioBuffer.getChannelData(ch);
          for (let i = 0; i < totalSamples; i++) {
            mono[i] += data[i] / chCount;
          }
        }
      }

      const winSize = analysisMode === 'melody' ? 4096 : Math.min(4096, Math.max(2048, Math.floor(sr * 0.06)));
      const hopSize = Math.floor(sr * 0.06); // 60ms resolution

      const rawFrames: { t: number; midi: number | null; rms: number }[] = [];
      let lastDetectedMidi: number | null = null;
      for (let pos = 0; pos + winSize <= mono.length; pos += hopSize) {
        const slice = mono.subarray(pos, pos + winSize);
        if (analysisMode === 'melody') {
          const { midi, rms } = detectMelodyMidiFFT(slice, sr, lastDetectedMidi, 8192);
          if (midi !== null) lastDetectedMidi = midi;
          rawFrames.push({ t: pos / sr, midi, rms });
        } else {
          const hz = detectPitchHz(slice, sr);
          let rms = 0;
          for (let i = 0; i < slice.length; i++) rms += slice[i] * slice[i];
          rms = Math.sqrt(rms / slice.length);
          if (hz && hz >= 130 && hz <= 1100) {
            const midi = Math.round(69 + 12 * Math.log2(hz / 440));
            rawFrames.push({ t: pos / sr, midi, rms });
          } else {
            rawFrames.push({ t: pos / sr, midi: null, rms });
          }
        }
      }

      // Median smoothing (window 3)
      const smoothed = rawFrames.map((f, idx) => {
        const prev = rawFrames[idx - 1]?.midi;
        const next = rawFrames[idx + 1]?.midi;
        if (f.midi !== null && prev !== null && next !== null && prev === next && f.midi !== prev) {
          return { ...f, midi: prev };
        }
        return f;
      });

      // Merge consecutive frames + split on strong volume onset (repeated notes)
      const merged: TranscribedNote[] = [];
      let curMidi: number | null = null;
      let curStart = 0;
      let curEnd = 0;
      let prevRms = 0;

      const flushNote = () => {
        if (curMidi === null) return;
        const dur = curEnd - curStart;
        // Require at least 2 frames (~110ms) to filter out transient noise spikes
        if (dur >= 0.11) {
          const info = midiToNote(curMidi);
          merged.push({
            midi: info.midi,
            name: info.name,
            solfegeKo: info.solfegeKo,
            startSec: Number(curStart.toFixed(2)),
            durationSec: Number(dur.toFixed(2)),
            beats: quantizeBeats(dur, bpm),
          });
        }
      };

      for (const frame of smoothed) {
        if (frame.midi === null) {
          flushNote();
          curMidi = null;
          prevRms = frame.rms;
          continue;
        }
        const isOnset = prevRms > 0 && frame.rms > prevRms * 1.65 && frame.t - curStart >= 0.16;
        if (curMidi === frame.midi && !isOnset) {
          curEnd = frame.t + 0.06;
        } else {
          flushNote();
          curMidi = frame.midi;
          curStart = frame.t;
          curEnd = frame.t + 0.06;
        }
        prevRms = frame.rms;
      }
      flushNote();

      // Cap to clean readable length (up to 160 notes)
      setNotes(merged.slice(0, 160));
      if (merged.length === 0) {
        setError(
          L(
            '뚜렷한 멜로디 음정을 감지하지 못했습니다. 보컬·피아노 등 단선율 악기 위주의 파일로 시도해보세요.',
            'No clear melodic pitch detected. Try an audio/video file with a clearer lead melody.'
          )
        );
      }
    } catch (err: any) {
      setError(
        L(
          '오디오 트랙을 디코딩할 수 없습니다. MP3, WAV, MP4, WEBM 등 브라우저 지원 미디어 파일을 올려주세요.',
          'Failed to decode audio track. Please upload a browser-supported audio or video file (MP3, WAV, MP4, WEBM).'
        )
      );
      setNotes([]);
    } finally {
      setAnalyzing(false);
    }
  };

  const renderStaffCanvas = useCallback(
    (highlightIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = 980;
      const MARGIN_X = 48;
      const NOTES_PER_SYSTEM = 16;
      const SYSTEM_H = 148;
      const TOP_PAD = 92;

      const systems = Math.max(1, Math.ceil(notes.length / NOTES_PER_SYSTEM));
      const H = TOP_PAD + systems * SYSTEM_H + 40;
      canvas.width = W;
      canvas.height = H;

      // Crisp white sheet paper background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      // Sheet Title Header
      ctx.fillStyle = '#111827';
      ctx.font = '800 22px "Pretendard", "Malgun Gothic", sans-serif';
      const titleText = fileName ? fileName.replace(/\.[^.]+$/, '') : 'AllDesk Sheet Music';
      ctx.fillText(`🎼 ${titleText}`, MARGIN_X, 42);

      ctx.fillStyle = '#6b7280';
      ctx.font = '500 12px "Pretendard", "Malgun Gothic", sans-serif';
      ctx.fillText(
        `Tempo: ♩= ${bpm} BPM  ·  4/4  ·  Notes: ${notes.length}`,
        MARGIN_X,
        66
      );

      // Draw each staff system
      for (let sys = 0; sys < systems; sys++) {
        const yBase = TOP_PAD + sys * SYSTEM_H;
        const staffTop = yBase + 26;
        const lineGap = 11; // 5 lines: staffTop + 0, 11, 22, 33, 44 (bottom line = E4)
        const bottomLineY = staffTop + lineGap * 4;

        // 5 Staff lines
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 1.2;
        for (let l = 0; l < 5; l++) {
          const ly = staffTop + l * lineGap;
          ctx.beginPath();
          ctx.moveTo(MARGIN_X, ly);
          ctx.lineTo(W - MARGIN_X, ly);
          ctx.stroke();
        }

        // Left & Right system borders
        ctx.beginPath();
        ctx.moveTo(MARGIN_X, staffTop);
        ctx.lineTo(MARGIN_X, bottomLineY);
        ctx.moveTo(W - MARGIN_X, staffTop);
        ctx.lineTo(W - MARGIN_X, bottomLineY);
        ctx.stroke();

        // Treble Clef & 4/4 Time Signature
        ctx.fillStyle = '#111827';
        ctx.font = '46px serif';
        ctx.fillText('𝄞', MARGIN_X + 6, bottomLineY + 2);
        if (sys === 0) {
          ctx.font = 'bold 16px serif';
          ctx.fillText('4', MARGIN_X + 42, staffTop + 18);
          ctx.fillText('4', MARGIN_X + 42, staffTop + 38);
        }

        const startX = MARGIN_X + (sys === 0 ? 72 : 52);
        const usableW = W - MARGIN_X - startX - 18;
        const slotW = usableW / NOTES_PER_SYSTEM;

        const sliceStart = sys * NOTES_PER_SYSTEM;
        const sliceEnd = Math.min(notes.length, sliceStart + NOTES_PER_SYSTEM);

        for (let i = sliceStart; i < sliceEnd; i++) {
          const note = notes[i];
          const localIdx = i - sliceStart;
          const nx = startX + localIdx * slotW + slotW / 2;

          // Measure bar line every 4 notes
          if (localIdx > 0 && localIdx % 4 === 0) {
            ctx.strokeStyle = '#9ca3af';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(startX + localIdx * slotW, staffTop);
            ctx.lineTo(startX + localIdx * slotW, bottomLineY);
            ctx.stroke();
          }

          // Compute vertical diatonic offset relative to E4 (MIDI 64 -> step 4*7 + 2 = 30)
          const oct = Math.floor(note.midi / 12) - 1;
          const pc = note.midi % 12;
          const diatonicStep = oct * 7 + DIATONIC_MAP[pc];
          const e4Step = 4 * 7 + 2; // E4 = bottom line
          const stepsAboveE4 = diatonicStep - e4Step;
          const ny = bottomLineY - stepsAboveE4 * (lineGap / 2);

          // Ledger lines if below E4 (e.g. C4) or above F5
          ctx.strokeStyle = '#374151';
          ctx.lineWidth = 1.2;
          if (stepsAboveE4 <= -2) {
            for (let s = -2; s >= stepsAboveE4; s -= 2) {
              const ly = bottomLineY - s * (lineGap / 2);
              ctx.beginPath();
              ctx.moveTo(nx - 10, ly);
              ctx.lineTo(nx + 10, ly);
              ctx.stroke();
            }
          } else if (stepsAboveE4 >= 10) {
            for (let s = 10; s <= stepsAboveE4; s += 2) {
              const ly = bottomLineY - s * (lineGap / 2);
              ctx.beginPath();
              ctx.moveTo(nx - 10, ly);
              ctx.lineTo(nx + 10, ly);
              ctx.stroke();
            }
          }

          const isActive = i === highlightIdx;
          const isOpenHead = note.beats >= 2;
          const noteColor = isActive ? '#7c3aed' : '#111827';

          // Sharp sign
          if (IS_SHARP[pc]) {
            ctx.fillStyle = noteColor;
            ctx.font = 'bold 13px sans-serif';
            ctx.fillText('♯', nx - 16, ny + 4);
          }

          // Note head (tilted oval)
          ctx.save();
          ctx.translate(nx, ny);
          ctx.rotate(-0.3);
          ctx.beginPath();
          ctx.ellipse(0, 0, 6.2, 4.4, 0, 0, Math.PI * 2);
          if (isOpenHead) {
            ctx.strokeStyle = noteColor;
            ctx.lineWidth = 2;
            ctx.stroke();
          } else {
            ctx.fillStyle = noteColor;
            ctx.fill();
          }
          ctx.restore();

          // Stem (except whole notes)
          if (note.beats < 4) {
            ctx.strokeStyle = noteColor;
            ctx.lineWidth = 1.6;
            const stemDown = stepsAboveE4 >= 4;
            ctx.beginPath();
            if (stemDown) {
              ctx.moveTo(nx - 5.5, ny);
              ctx.lineTo(nx - 5.5, ny + 28);
            } else {
              ctx.moveTo(nx + 5.5, ny);
              ctx.lineTo(nx + 5.5, ny - 28);
            }
            ctx.stroke();
          }

          // Note label below staff
          if (showNoteLabels) {
            ctx.fillStyle = isActive ? '#7c3aed' : '#6b7280';
            ctx.font = '600 10px "Pretendard", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(isEn ? note.name : note.solfegeKo, nx, bottomLineY + 34);
            ctx.textAlign = 'left';
          }
        }
      }
    },
    [notes, fileName, bpm, showNoteLabels, isEn]
  );

  useEffect(() => {
    if (notes.length > 0) {
      renderStaffCanvas(activeNoteIdx);
    }
  }, [notes, activeNoteIdx, renderStaffCanvas]);

  const handlePlaySheet = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    if (notes.length === 0) return;

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioCtx();
    playCtxRef.current = ctx;
    setIsPlaying(true);

    // Master warm compressor + lowpass for pleasant piano-like tone
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.7;
    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 2600;
    masterFilter.Q.value = 0.7;
    masterFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    const firstStart = notes[0].startSec;
    const speedRatio = 110 / Math.max(60, bpm);
    const baseNow = ctx.currentTime + 0.06;
    let lastEndMs = 0;

    notes.forEach((n, idx) => {
      const relStartSec = Math.max(0, (n.startSec - firstStart) * speedRatio);
      const durSec = Math.max(0.18, Math.min(1.8, n.durationSec * speedRatio));
      const releaseTail = 0.22;
      const startAudio = baseNow + relStartSec;
      const freq = midiToFreq(n.midi);

      // Warm electric-piano voice: fundamental + soft 2nd harmonic
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startAudio);
      osc2.frequency.setValueAtTime(freq * 2, startAudio);

      const g1 = ctx.createGain();
      const g2 = ctx.createGain();

      // Natural piano attack + exponential decay + soft release tail
      g1.gain.setValueAtTime(0.0001, startAudio);
      g1.gain.linearRampToValueAtTime(0.24, startAudio + 0.015);
      g1.gain.exponentialRampToValueAtTime(0.08, startAudio + durSec);
      g1.gain.exponentialRampToValueAtTime(0.0001, startAudio + durSec + releaseTail);

      g2.gain.setValueAtTime(0.0001, startAudio);
      g2.gain.linearRampToValueAtTime(0.07, startAudio + 0.01);
      g2.gain.exponentialRampToValueAtTime(0.0001, startAudio + durSec * 0.7);

      osc1.connect(g1);
      osc2.connect(g2);
      g1.connect(masterFilter);
      g2.connect(masterFilter);

      osc1.start(startAudio);
      osc2.start(startAudio);
      osc1.stop(startAudio + durSec + releaseTail + 0.02);
      osc2.stop(startAudio + durSec + releaseTail + 0.02);

      const startMs = relStartSec * 1000;
      lastEndMs = Math.max(lastEndMs, (relStartSec + durSec + releaseTail) * 1000);

      const timer = window.setTimeout(() => {
        setActiveNoteIdx(idx);
      }, startMs);
      playTimersRef.current.push(timer);
    });

    const endTimer = window.setTimeout(() => {
      stopPlayback();
    }, lastEndMs + 150);
    playTimersRef.current.push(endTimer);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) saveAs(blob, `${fileName.replace(/\.[^.]+$/, '') || 'sheet'}_score.png`);
    });
  };

  const handleDownloadPdf = async () => {
    const canvas = canvasRef.current;
    if (!canvas || pdfExporting) return;
    setPdfExporting(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const pngDataUrl = canvas.toDataURL('image/png');
      const pngBytes = await fetch(pngDataUrl).then((r) => r.arrayBuffer());
      const pngImg = await pdfDoc.embedPng(pngBytes);

      const pageW = 595.28; // A4 width
      const scale = pageW / canvas.width;
      const pageH = Math.max(841.89, canvas.height * scale);
      const page = pdfDoc.addPage([pageW, pageH]);
      page.drawImage(pngImg, {
        x: 0,
        y: pageH - canvas.height * scale,
        width: pageW,
        height: canvas.height * scale,
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      saveAs(blob, `${fileName.replace(/\.[^.]+$/, '') || 'sheet'}_score.pdf`);
    } finally {
      setPdfExporting(false);
    }
  };

  const handleDownloadMusicXml = () => {
    if (notes.length === 0) return;
    const divisions = 4;
    const measuresXml: string[] = [];
    let curMeasure: string[] = [];
    let curBeats = 0;
    let measureNum = 1;

    const pushMeasure = () => {
      const attr =
        measureNum === 1
          ? `<attributes><divisions>${divisions}</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>`
          : '';
      measuresXml.push(`<measure number="${measureNum}">${attr}${curMeasure.join('')}</measure>`);
      measureNum++;
      curMeasure = [];
      curBeats = 0;
    };

    for (const n of notes) {
      const pc = n.midi % 12;
      const oct = Math.floor(n.midi / 12) - 1;
      const step = NOTE_NAMES[pc].replace('#', '');
      const alter = IS_SHARP[pc] ? '<alter>1</alter>' : '';
      const durDiv = Math.max(1, Math.round(n.beats * divisions));
      const typeTag =
        n.beats >= 4 ? 'whole' : n.beats >= 2 ? 'half' : n.beats >= 1 ? 'quarter' : n.beats >= 0.5 ? 'eighth' : '16th';

      if (curBeats + n.beats > 4 && curMeasure.length > 0) {
        pushMeasure();
      }
      curMeasure.push(
        `<note><pitch><step>${step}</step>${alter}<octave>${oct}</octave></pitch><duration>${durDiv}</duration><type>${typeTag}</type></note>`
      );
      curBeats += n.beats;
      if (curBeats >= 4) pushMeasure();
    }
    if (curMeasure.length > 0) pushMeasure();

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="3.1">
  <work><work-title>${fileName || 'AllDesk Score'}</work-title></work>
  <part-list><score-part id="P1"><part-name>Melody</part-name></score-part></part-list>
  <part id="P1">${measuresXml.join('')}</part>
</score-partwise>`;

    const blob = new Blob([xml], { type: 'application/vnd.recordare.musicxml+xml;charset=utf-8' });
    saveAs(blob, `${fileName.replace(/\.[^.]+$/, '') || 'sheet'}.musicxml`);
  };

  const handleDownloadTxt = () => {
    const text = [
      `[${fileName || 'AllDesk'} 계이름 악보] (BPM: ${bpm})`,
      '',
      notes.map((n, i) => `${i + 1}. ${n.solfegeKo} (${n.name}) — ${n.beats}박`).join('\n'),
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `${fileName.replace(/\.[^.]+$/, '') || 'sheet'}_notes.txt`);
  };

  return (
    <div className="space-y-5">
      {/* Upload & Analysis Options */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-5">
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) analyzeFile(f);
          }}
          className="border-2 border-dashed border-[#d8d7d3] dark:border-[#383838] hover:border-black dark:hover:border-white rounded-2xl p-8 text-center cursor-pointer transition bg-[#faf9f6] dark:bg-[#232323]"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) analyzeFile(f);
            }}
          />
          {analyzing ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
              <p className="text-sm font-bold text-[#37352f] dark:text-white">
                {L('오디오 음정을 분석해 오선보를 그리는 중...', 'Analyzing audio pitch & generating score...')}
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 dark:text-violet-300 flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-[#37352f] dark:text-white">
                {L('비디오 또는 음악 파일을 드래그하거나 클릭해 선택하세요', 'Drop a video or audio file here, or click to select')}
              </p>
              <p className="text-xs text-[#787774]">
                {L('지원 형식: MP3, WAV, OGG, M4A, MP4, WEBM, MOV (100% 브라우저 로컬 분석)', 'Supports MP3, WAV, OGG, M4A, MP4, WEBM, MOV (100% browser-local)')}
              </p>
              {fileName && (
                <span className="mt-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                  ✓ {fileName} ({audioDuration.toFixed(1)}s)
                </span>
              )}
            </div>
          )}
        </div>

        {/* Settings Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 font-semibold text-[#37352f] dark:text-[#e3e2e0]">
              <Sliders className="w-3.5 h-3.5 text-[#787774]" />
              <span>BPM: {bpm}</span>
              <input
                type="range"
                min={60}
                max={180}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-24 accent-violet-600"
              />
            </label>

            <label className="flex items-center gap-2 font-semibold text-[#37352f] dark:text-[#e3e2e0]">
              <span>{L('추출 모드:', 'Mode:')}</span>
              <select
                value={analysisMode}
                onChange={(e) => setAnalysisMode(e.target.value as 'ai' | 'melody' | 'solo')}
                className="px-2 py-1 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333]"
              >
                <option value="ai">{L('🤖 AI 정밀 채보 (Gemini · 추천)', '🤖 AI Transcription (Gemini)')}</option>
                <option value="melody">{L('🎵 로컬 멜로디 추출 (FFT)', '🎵 Local Melody (FFT)')}</option>
                <option value="solo">{L('🎹 로컬 단선율 정밀 (YIN)', '🎹 Local Solo (YIN)')}</option>
              </select>
            </label>

            <label className="flex items-center gap-2 font-semibold text-[#37352f] dark:text-[#e3e2e0]">
              <span>{L('최대 분석 길이:', 'Max Length:')}</span>
              <select
                value={maxSeconds}
                onChange={(e) => setMaxSeconds(Number(e.target.value))}
                className="px-2 py-1 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333]"
              >
                <option value={20}>20{L('초', 's')}</option>
                <option value={30}>30{L('초', 's')}</option>
                <option value={45}>45{L('초', 's')}</option>
                <option value={90}>90{L('초', 's')}</option>
              </select>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-[#37352f] dark:text-[#e3e2e0]">
              <input
                type="checkbox"
                checked={showNoteLabels}
                onChange={(e) => setShowNoteLabels(e.target.checked)}
                className="rounded accent-violet-600"
              />
              <span>{L('계이름 표시 (도레미)', 'Show Note Names')}</span>
            </label>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Rendered Sheet Music & Playback / Exports */}
      {notes.length > 0 && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-600" />
              <h3 className="text-sm font-bold text-[#37352f] dark:text-white">
                {L('생성된 오선보 악보', 'Generated Sheet Music')} ({notes.length}{L('음표', ' notes')})
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePlaySheet}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  isPlaying
                    ? 'bg-rose-600 text-white'
                    : 'bg-violet-600 hover:bg-violet-700 text-white'
                }`}
              >
                {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <Volume2 className="w-3.5 h-3.5" />
                <span>{isPlaying ? L('정지', 'Stop') : L('악보 미리듣기', 'Play Score')}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={pdfExporting}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1 transition"
              >
                {pdfExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>PDF</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                className="px-3 py-1.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold flex items-center gap-1 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PNG</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadMusicXml}
                className="px-3 py-1.5 rounded-xl bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] text-xs font-bold flex items-center gap-1 hover:bg-[#efefed] dark:hover:bg-[#333] transition"
                title={L('MuseScore 등에서 열 수 있는 MusicXML', 'MusicXML for MuseScore / Finale')}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>MusicXML</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadTxt}
                className="px-3 py-1.5 rounded-xl bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] text-xs font-bold flex items-center gap-1 hover:bg-[#efefed] dark:hover:bg-[#333] transition"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{L('계이름 TXT', 'Notes TXT')}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e9e9e7] dark:border-[#333] bg-white">
            <canvas ref={canvasRef} className="w-full h-auto block min-w-[760px]" />
          </div>
        </div>
      )}
    </div>
  );
};
