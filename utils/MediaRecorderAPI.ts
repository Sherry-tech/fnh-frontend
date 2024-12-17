export default class MediaRecorderAPI {
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private blob: Blob | null = null;
  private stream: MediaStream;
  private options: MediaRecorderOptions;

  constructor(stream: MediaStream, options?: MediaRecorderOptions) {
    this.stream = stream;
    this.options = options || {};
    this.initiate();
  }

  private initiate(): void {
    this.recorder = new MediaRecorder(this.stream, this.options);
    this.recorder.ondataavailable = (e: BlobEvent) => {
      this.chunks.push(e.data);
      // Alternatively, create Blob on stop:
      // this.blob = new Blob(this.chunks, { type: 'video/mp4' });
    };
  }

  async startRecording(): Promise<void> {
    if(this.recorder) this.recorder.start();
  }

  stopRecording(): Promise<void> {
    return new Promise((resolve) => {
      if(this.recorder) {
        this.recorder.onstop = () => {
          // Combine chunks into a single Blob on stop
          this.blob = new Blob(this.chunks, { type: 'video/mp4' });
          resolve();
        };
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