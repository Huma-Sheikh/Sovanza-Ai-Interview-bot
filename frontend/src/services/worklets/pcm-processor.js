class PCMProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const proc = (options && options.processorOptions) || {};
    this.bufferSize = proc.bufferSize || 512;
    this.targetSampleRate = proc.targetSampleRate || 16000;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || input.length === 0) return true;
    const channel = input[0];
    const len = channel.length;
    const ratio = sampleRate / this.targetSampleRate;
    const outLen = Math.max(1, Math.floor(len / ratio));
    const buffer = new ArrayBuffer(outLen * 2);
    const view = new DataView(buffer);

    for (let i = 0; i < outLen; i++) {
      const idx = Math.min(len - 1, Math.floor(i * ratio));
      const s = Math.max(-1, Math.min(1, channel[idx]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }

    // Transfer ownership to avoid copies
    this.port.postMessage(buffer, [buffer]);
    return true;
  }
}

registerProcessor('pcm-processor', PCMProcessor);