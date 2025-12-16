interface AudioCaptureOptions {
  onUserAudio?: (audioData: ArrayBuffer) => void;
  onSpeakerAudio?: (audioData: ArrayBuffer) => void;
  onError?: (error: Error) => void;
  usePCM?: boolean; // force PCM fallback for compatibility
  autoGate?: boolean; // if both sources present, gate to the active source
}

class AudioCaptureService {
  private userMediaStream: MediaStream | null = null;
  private speakerMediaStream: MediaStream | null = null;
  private displayMediaStream: MediaStream | null = null; // Keep full display stream for video
  private userAudioContext: AudioContext | null = null;
  private speakerAudioContext: AudioContext | null = null;
  private userMediaRecorder: MediaRecorder | null = null;
  private speakerMediaRecorder: MediaRecorder | null = null;
  private isCapturing = false;

  async startCapture(options: AudioCaptureOptions = {}) {
    try {
      // Auto-gating is opt-in; only enable when explicitly requested and both callbacks provided
      const enableAutoGate = options.autoGate === true && !!(options.onUserAudio && options.onSpeakerAudio);
      let activeSource: 'user' | 'speaker' | null = null;
      let lastSwitchTs = 0;
      let lastUserLevel = 0;
      let lastSpeakerLevel = 0;
      const MIN_LEVEL = 25; // lower threshold to detect speech sooner (Int16 scale)
      const SWITCH_HYSTERESIS_MS = 150; // switch a bit faster while avoiding flapping

      const calcLevel = (buf: ArrayBuffer) => {
        // Sample sparsely for performance
        const view = new Int16Array(buf);
        const step = 64;
        let sum = 0;
        for (let i = 0; i < view.length; i += step) {
          sum += Math.abs(view[i]);
        }
        return sum / (Math.floor(view.length / step) + 1);
      };

      const shouldForward = (type: 'user' | 'speaker', buf: ArrayBuffer) => {
        if (!enableAutoGate) return true;
        const level = calcLevel(buf);
        const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());

        // Track last levels for decision-making
        if (type === 'user') lastUserLevel = level; else lastSpeakerLevel = level;

        if (activeSource === null) {
          // Suppress forwarding below threshold to avoid noise/backlog
          const thresholdHit = (lastUserLevel > MIN_LEVEL || lastSpeakerLevel > MIN_LEVEL);
          if (thresholdHit) {
            // Pick the dominant source as soon as either crosses threshold
            activeSource = (lastUserLevel >= lastSpeakerLevel) ? 'user' : 'speaker';
            lastSwitchTs = now;
            return true;
          }
          return false;
        }

        if (activeSource === type) {
          // Continue forwarding active source while it has reasonable level
          return level > MIN_LEVEL || (now - lastSwitchTs) < SWITCH_HYSTERESIS_MS;
        } else {
          // Allow switch if other source becomes clearly active and hysteresis elapsed
          const otherLevel = (type === 'user') ? lastUserLevel : lastSpeakerLevel;
          if (otherLevel > MIN_LEVEL && (now - lastSwitchTs) > SWITCH_HYSTERESIS_MS) {
            activeSource = type;
            lastSwitchTs = now;
            return true;
          }
          // Otherwise, suppress non-active source
          return false;
        }
      };

      // Capture microphone (user audio)
      this.userMediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Capture system audio (speaker output) and video
      // Note: Browser limitations - getDisplayMedia can capture system audio in Chrome/Edge
      // User needs to select "Share tab audio" or "Share system audio" in the browser prompt
      try {
        // Request display media with audio and video (this will prompt user to share screen/audio)
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          audio: {
            // Prefer raw tab/system audio without mic DSP
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            sampleRate: 48000,
            channelCount: 1,
            // Hint Chrome/Edge to include tab/system audio when available
            // Not part of the spec; supported in Chromium when sharing a tab
            systemAudio: 'include',
          } as MediaTrackConstraints,
          video: true, // Keep video for display
        });

        // Store the full display stream for video display
        this.displayMediaStream = displayStream;

        // Extract audio tracks for processing
        const audioTracks = displayStream.getAudioTracks();
        if (audioTracks.length > 0) {
          this.speakerMediaStream = new MediaStream(audioTracks);
          // Keep video tracks - don't stop them
        } else {
          console.warn('No audio tracks in display media');
          this.speakerMediaStream = null;
        }
      } catch (error) {
        console.warn('System audio capture not available:', error);
        // Fallback: Use microphone only
        this.speakerMediaStream = null;
        this.displayMediaStream = null;
      }

      // Setup audio processing
      const usePCM = !!options.usePCM;
      // Process user audio
      if (this.userMediaStream && options.onUserAudio) {
        const forwardUser = (buf: ArrayBuffer) => {
          if (shouldForward('user', buf)) options.onUserAudio!(buf);
        };
        if (usePCM) {
          await this.setupAudioProcessingFallback(this.userMediaStream, forwardUser, 'user');
        } else {
          await this.setupMediaRecorder(this.userMediaStream, forwardUser, 'user');
        }
      }

      // Process speaker audio
      if (this.speakerMediaStream && options.onSpeakerAudio) {
        const forwardSpeaker = (buf: ArrayBuffer) => {
          if (shouldForward('speaker', buf)) options.onSpeakerAudio!(buf);
        };
        if (usePCM) {
          await this.setupAudioProcessingFallback(this.speakerMediaStream, forwardSpeaker, 'speaker');
        } else {
          await this.setupMediaRecorder(this.speakerMediaStream, forwardSpeaker, 'speaker');
        }
      }

      this.isCapturing = true;
    } catch (error) {
      console.error('Error starting audio capture:', error);
      options.onError?.(error as Error);
      throw error;
    }
  }

  private async setupMediaRecorder(
    stream: MediaStream,
    onAudioData: (audioData: ArrayBuffer) => void,
    type: 'user' | 'speaker'
  ) {
    try {
      // Determine best MIME type
      let mimeType = 'audio/webm;codecs=opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/webm';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'audio/ogg;codecs=opus';
        }
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: mimeType as any,
      });

      mediaRecorder.ondataavailable = async (event) => {
        if (event.data.size > 0) {
          const arrayBuffer = await event.data.arrayBuffer();
          // Debug: log chunk sizes to confirm audio is flowing
          try {
            console.debug(`${type} audio chunk`, {
              bytes: arrayBuffer.byteLength,
              mimeType,
            });
          } catch {}
          onAudioData(arrayBuffer);
        }
      };

      // Start recording with smaller timeslice for lower latency (100ms intervals)
      mediaRecorder.start(100);

      // Store recorder for cleanup
      if (type === 'user') {
        this.userMediaRecorder = mediaRecorder;
      } else {
        this.speakerMediaRecorder = mediaRecorder;
      }
    } catch (error) {
      console.error(`Error setting up ${type} MediaRecorder:`, error);
      // Fallback to ScriptProcessorNode
      this.setupAudioProcessingFallback(stream, onAudioData, type);
    }
  }

  private async setupAudioProcessingFallback(
    stream: MediaStream,
    onAudioData: (audioData: ArrayBuffer) => void,
    type: 'user' | 'speaker'
  ) {
    try {
      const audioContext = type === 'user' 
        ? (this.userAudioContext = new AudioContext({ sampleRate: 16000, latencyHint: 'interactive' }))
        : (this.speakerAudioContext = new AudioContext({ sampleRate: 16000, latencyHint: 'interactive' }));
      
      const source = audioContext.createMediaStreamSource(stream);
      // Prefer AudioWorklet for low-latency, non-blocking processing
      const workletUrl = new URL('./worklets/pcm-processor.js', import.meta.url);
      try {
        await audioContext.audioWorklet.addModule(workletUrl.href);
        // Use ~8ms frames at target 16kHz (128 samples) for lower end-to-end latency
        const bufferSize = 128;
        const node = new AudioWorkletNode(audioContext, 'pcm-processor', {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          channelCount: 1,
          processorOptions: { bufferSize, targetSampleRate: 16000 },
        });

        // Aggregate small PCM chunks into ~8ms packets at 16kHz to keep latency low
        const targetBytes = 16000 /* Hz */ * 2 /* bytes per sample */ * 1 /* channel */ / 1000 * 8; // 256 bytes
        let pendingBytes = 0;
        let pendingBuffers: ArrayBuffer[] = [];

        node.port.onmessage = (event) => {
          const buffer: ArrayBuffer = event.data;
          pendingBuffers.push(buffer);
          pendingBytes += buffer.byteLength;

          if (pendingBytes >= targetBytes) {
            // Concatenate and flush
            const out = new Uint8Array(pendingBytes);
            let offset = 0;
            for (const b of pendingBuffers) {
              out.set(new Uint8Array(b), offset);
              offset += b.byteLength;
            }
            pendingBuffers = [];
            pendingBytes = 0;
            onAudioData(out.buffer);
          }
        };

        source.connect(node);
        // Silence output to avoid any mixing overhead
        const mute = audioContext.createGain();
        mute.gain.value = 0;
        node.connect(mute);
        mute.connect(audioContext.destination);
        // Ensure processing starts promptly
        try { await audioContext.resume(); } catch {}
      } catch (err) {
        console.warn('AudioWorklet unavailable, falling back to ScriptProcessor', err);
        // Use moderate buffers to keep CPU and message rate balanced
        const bufferSize = 1024;
        const processor = audioContext.createScriptProcessor(bufferSize, 1, 1);

        processor.onaudioprocess = (e) => {
          const inputData = e.inputBuffer.getChannelData(0);
          // Downsample to 16 kHz and convert Float32 to Int16 PCM
          const ratio = audioContext.sampleRate / 16000;
          const outLen = Math.max(1, Math.floor(inputData.length / ratio));
          const buffer = new ArrayBuffer(outLen * 2);
          const view = new DataView(buffer);

          for (let i = 0; i < outLen; i++) {
            const idx = Math.min(inputData.length - 1, Math.floor(i * ratio));
            const s = Math.max(-1, Math.min(1, inputData[idx]));
            view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
          }

          onAudioData(buffer);
        };

        source.connect(processor);
        processor.connect(audioContext.destination);
        try { await audioContext.resume(); } catch {}
      }
    } catch (error) {
      console.error(`Error setting up ${type} fallback audio processing:`, error);
    }
  }

  async stopCapture() {
    this.isCapturing = false;

    if (this.userMediaRecorder && this.userMediaRecorder.state !== 'inactive') {
      this.userMediaRecorder.stop();
    }

    if (this.speakerMediaRecorder && this.speakerMediaRecorder.state !== 'inactive') {
      this.speakerMediaRecorder.stop();
    }

    if (this.userMediaStream) {
      this.userMediaStream.getTracks().forEach((track) => track.stop());
      this.userMediaStream = null;
    }

    if (this.speakerMediaStream) {
      this.speakerMediaStream.getTracks().forEach((track) => track.stop());
      this.speakerMediaStream = null;
    }

    if (this.displayMediaStream) {
      this.displayMediaStream.getTracks().forEach((track) => track.stop());
      this.displayMediaStream = null;
    }

    if (this.userAudioContext) {
      await this.userAudioContext.close();
      this.userAudioContext = null;
    }

    if (this.speakerAudioContext) {
      await this.speakerAudioContext.close();
      this.speakerAudioContext = null;
    }
  }

  getIsCapturing() {
    return this.isCapturing;
  }

  getUserMediaStream() {
    return this.userMediaStream;
  }

  getSpeakerMediaStream() {
    return this.speakerMediaStream;
  }

  getDisplayMediaStream() {
    return this.displayMediaStream;
  }
}

export const audioCaptureService = new AudioCaptureService();

