// frame-sequence.js: describes a frame sequence from its film.json
// (written by assemble-film.py). It knows how many frames there are and where each one is.
// It loads nothing: it is only the address book. Used by FrameLoader.

export class FrameSequence {
  /**
   * @param {string} filmInfoUrl address of film.json (e.g. "/film/desktop/film.json")
   * @param {object} filmInfo contents of film.json
   */
  constructor(filmInfoUrl, filmInfo) {
    this.baseUrl = new URL('.', new URL(filmInfoUrl, document.baseURI)).href;
    this.frameCount = filmInfo.frameCount;
    this.framesPerSecond = filmInfo.fps;
    this.frameWidth = filmInfo.frameWidth;
    this.frameHeight = filmInfo.frameHeight;
    this.seamColor = filmInfo.seamColor ?? null;
    this.variant = filmInfo.variant ?? 'desktop';
    this.framePrefix = filmInfo.framePrefix ?? 'f_';
    this.frameIndexDigits = filmInfo.frameIndexDigits ?? 4;
    this.firstFrameIndex = filmInfo.firstFrameIndex ?? 1;
    this.frameExtension = filmInfo.frameExtension ?? 'jpg';
  }

  /** Downloads and reads film.json. */
  static async load(filmInfoUrl) {
    const response = await fetch(filmInfoUrl);
    if (!response.ok) throw new Error(`Cannot read ${filmInfoUrl} (response ${response.status})`);
    const filmInfo = await response.json();
    if (!Number.isInteger(filmInfo.frameCount) || filmInfo.frameCount < 1) {
      throw new Error(`${filmInfoUrl}: frameCount missing or invalid`);
    }
    return new FrameSequence(filmInfoUrl, filmInfo);
  }

  /** Address of the frame at the index (0 to frameCount - 1). */
  urlForIndex(frameIndex) {
    const fileNumber = String(frameIndex + this.firstFrameIndex).padStart(this.frameIndexDigits, '0');
    return `${this.baseUrl}${this.framePrefix}${fileNumber}.${this.frameExtension}`;
  }

  /** Bytes a decoded frame takes in memory (4 bytes per pixel: red, green, blue, alpha). */
  get decodedFrameBytes() {
    return this.frameWidth * this.frameHeight * 4;
  }
}
