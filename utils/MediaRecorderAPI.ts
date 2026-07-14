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
    this.options = options || { mimeType: this.mimeType };
    this.initiate();
  }

  static getSupportedMimeType(): string {
    // iOS/Safari can only decode H.264 (avc1) video — request it explicitly:
    // bare 'video/mp4' lets Chromium pick VP9/Opus, which iPhones cannot play.
    const types = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2', // H.264 + AAC (Safari)
      'video/mp4;codecs=avc1.42E01E,opus',      // H.264 + Opus (Chromium >= 126)
      'video/mp4;codecs=avc1',
      'video/mp4',
      'video/webm;codecs=h264,opus',            // H.264 in WebM (older Chromium)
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

  async startRecording(): Promise<void> {
    this.chunks = [];
    if(this.recorder) this.recorder.start();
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