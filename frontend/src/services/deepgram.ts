interface DeepgramTranscriptionOptions {
  model?: string;
  language?: string;
  punctuate?: boolean;
  diarize?: boolean;
  smart_format?: boolean;
}

class DeepgramService {
  private apiKey: string | null;
  private baseURL = 'https://api.deepgram.com/v1';
  private sendQueues = new WeakMap<WebSocket, { buffers: ArrayBuffer[]; flushing: boolean }>();

  constructor() {
    this.apiKey = import.meta.env.VITE_DEEPGRAM_API_KEY || null;
    if (!this.apiKey) {
      console.warn('Deepgram API key is not configured. Deepgram features will be disabled. Set VITE_DEEPGRAM_API_KEY in your .env and restart the dev server to enable.');
    }
  }

  async transcribeAudio(
    audioBlob: Blob,
    options: DeepgramTranscriptionOptions = {}
  ): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Deepgram API key not configured. Set VITE_DEEPGRAM_API_KEY in your .env file.');
    }

    const {
      model = 'nova-3',
      language = 'en',
      punctuate = true,
      diarize = true,
      smart_format = true,
    } = options;

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.webm');

      const params = new URLSearchParams({
        model,
        language,
        punctuate: String(punctuate),
        diarize: String(diarize),
        smart_format: String(smart_format),
      });

      const response = await fetch(`${this.baseURL}/listen?${params}`, {
        method: 'POST',
        headers: {
          Authorization: `Token ${this.apiKey}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Deepgram API error: ${response.statusText}`);
      }

      const data = await response.json();
      const transcript = data.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
      return transcript;
    } catch (error) {
      console.error('Deepgram transcription error:', error);
      throw error;
    }
  }

  async createLiveTranscription(
    onTranscript: (text: string, speaker?: number, isFinal?: boolean) => void,
    onError?: (error: Error) => void
  ): Promise<WebSocket> {
    if (!this.apiKey) {
      throw new Error('Deepgram API key not configured. Set VITE_DEEPGRAM_API_KEY in your .env file.');
    }

    const params = new URLSearchParams({
      model: 'nova-3',
      language: 'en',
      punctuate: 'false',
      diarize: 'false',
      smart_format: 'false',
      encoding: 'linear16',
      sample_rate: '16000',
      channels: '1',
      interim_results: 'true',
      numerals: 'true',
      vad_events: 'true',
      endpointing: 'true',
      utterance_end_ms: '1200'
    });
    
    const wsUrl = `wss://api.deepgram.com/v1/listen?${params}`;
    // Use Deepgram-recommended subprotocol auth: ['token', API_KEY]
    const ws = new WebSocket(wsUrl, ['token', this.apiKey]);
    ws.binaryType = 'arraybuffer';
    let keepAliveTimer: number | null = null;
    
    ws.onopen = () => {
      console.log('Deepgram WebSocket connected');
      // Send periodic KeepAlive messages to avoid NET-0000 timeouts
      try {
        keepAliveTimer = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'KeepAlive' }));
          }
        }, 5000);
      } catch (e) {
        console.warn('Failed to start Deepgram KeepAlive timer', e);
      }
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const isFinal = !!(data && (data.is_final === true || data.speech_final === true));
        
        // Handle Deepgram response format
        if (data.type === 'Results') {
          const channel = data.channel;
          const alternative = channel?.alternatives?.[0];
          
          if (alternative?.transcript) {
            const transcript = alternative.transcript;
            // Get speaker from first word if diarization is enabled
            const speaker = alternative.words?.[0]?.speaker ?? 0;
            onTranscript(transcript, speaker, isFinal);
          }
        } else if (data.channel?.alternatives?.[0]?.transcript) {
          // Fallback format
          const transcript = data.channel.alternatives[0].transcript;
          const speaker = data.channel.alternatives[0].words?.[0]?.speaker ?? 0;
          onTranscript(transcript, speaker, isFinal);
        }
      } catch (error) {
        console.error('Error parsing Deepgram message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('Deepgram WebSocket error:', error);
      onError?.(new Error('Deepgram connection error'));
    };

    ws.onclose = (event) => {
      if (keepAliveTimer !== null) {
        try { window.clearInterval(keepAliveTimer); } catch {}
        keepAliveTimer = null;
      }
      console.log('Deepgram WebSocket closed', {
        code: event.code,
        reason: event.reason,
        wasClean: event.wasClean,
      });
    };

    return ws;
  }

  private flushQueue(ws: WebSocket) {
    const entry = this.sendQueues.get(ws) as { buffers: ArrayBuffer[]; flushing: boolean; queuedBytes?: number } | undefined;
    if (!entry || entry.flushing) return;
    entry.flushing = true;
    const threshold = 64_000; // 64 KB backpressure guard for faster drain

    const trySend = () => {
      if (ws.readyState !== WebSocket.OPEN) {
        entry.flushing = false;
        return;
      }
      // If buffer is too large, wait briefly
      if (ws.bufferedAmount > threshold) {
        setTimeout(trySend, 20);
        return;
      }
      // Send queued buffers until threshold reached or queue empty
      while (entry.buffers.length > 0 && ws.bufferedAmount < threshold) {
        const buf = entry.buffers.shift()!;
        try { ws.send(buf); } finally {
          if (typeof entry.queuedBytes === 'number') {
            entry.queuedBytes = Math.max(0, entry.queuedBytes - buf.byteLength);
          }
        }
      }
      entry.flushing = false;
      if (entry.buffers.length > 0) {
        // Continue flushing remaining data
        setTimeout(() => this.flushQueue(ws), 10);
      }
    };
    trySend();
  }

  sendAudioToDeepgram(ws: WebSocket, audioData: ArrayBuffer | Blob) {
    if (ws.readyState !== WebSocket.OPEN) return;
    const MAX_QUEUE_BYTES = 512_000; // cap queued payloads to avoid run-away backlog
    const enqueue = (buf: ArrayBuffer) => {
      let entry = this.sendQueues.get(ws) as { buffers: ArrayBuffer[]; flushing: boolean; queuedBytes?: number } | undefined;
      if (!entry) {
        entry = { buffers: [], flushing: false, queuedBytes: 0 };
        this.sendQueues.set(ws, entry);
      }
      // If WebSocket is under pressure, enqueue; otherwise send directly
      if (ws.bufferedAmount > 64_000) {
        entry.buffers.push(buf);
        entry.queuedBytes = (entry.queuedBytes || 0) + buf.byteLength;
        // If queue exceeds cap, drop oldest until under cap
        while ((entry.queuedBytes || 0) > MAX_QUEUE_BYTES && entry.buffers.length > 1) {
          const dropped = entry.buffers.shift()!;
          entry.queuedBytes = Math.max(0, (entry.queuedBytes || 0) - dropped.byteLength);
        }
        this.flushQueue(ws);
      } else {
        ws.send(buf);
      }
    };

    // Deepgram accepts both ArrayBuffer and Blob
    if (audioData instanceof Blob) {
      audioData.arrayBuffer().then(enqueue);
    } else {
      enqueue(audioData);
    }
  }

  closeConnection(ws: WebSocket) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
  }
}

// Initialize service gracefully - won't crash if API key is missing
export const deepgramService = new DeepgramService();

