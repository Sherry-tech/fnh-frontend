export default class MediaRecorderAPI {
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private blob: Blob | null = null;
  private stream: MediaStream;
  private options: MediaRecorderOptions;
  private mimeType: string;

  constructor(stream: MediaStream, options?: MediaRecorderOptions) {
    this.stream = stream;
    this.mimeType = MediaRecorderAPI.getSupportedMimeType();
    // Bitrates are capped so a 90s answer stays uploadable on slow mobile links
    // (browser defaults are ~2.5 Mbps video). These are hints — browsers clamp them.
    this.options = {
      mimeType: this.mimeType,
      videoBitsPerSecond: 1_500_000,
      audioBitsPerSecond: 128_000,
      ...options,
    };
    this.initiate();
  }

  static getSupportedMimeType(): string {
    const types = [
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    return types.find(type => MediaRecorder.isTypeSupported(type)) || '';
  }

  getMimeType(): string {
    return this.mimeType;
  }

  private initiate(): void {
    this.recorder = new MediaRecorder(this.stream, this.options);
    this.recorder.ondataavailable = (e: BlobEvent) => {
      if (e.data && e.data.size > 0) this.chunks.push(e.data);
    };
  }

  // `timeslice` (ms) makes the browser flush a fragment every N ms instead of buffering the whole
  // take as one; the fragments are concatenated into a single file on stop.
  async startRecording(timeslice?: number): Promise<void> {
    this.chunks = [];
    if(this.recorder) this.recorder.start(timeslice);
  }

  stopRecording(): Promise<void> {
    return new Promise((resolve) => {
      if(this.recorder && this.recorder.state !== 'inactive') {
        this.recorder.onstop = () => {
          this.blob = new Blob(this.chunks, { type: this.mimeType });
          resolve();
        };
        this.recorder.stop();
      } else {
        if (this.chunks.length > 0) {
          this.blob = new Blob(this.chunks, { type: this.mimeType });
        }
        resolve();
      }
    });
  }

  async pauseRecording(): Promise<void> {
    if(this.recorder) this.recorder.pause();
  }

  async resumeRecording(): Promise<void> {
    if(this.recorder) this.recorder.resume();
  }

  getBlob(): Blob | null {
    return this.blob;
  }
}