import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AudioService {
  private context?: AudioContext;
  readonly openStrings = [40, 45, 50, 55, 59, 64];

  async pluck(midi: number, time = 0): Promise<void> {
    this.context ??= new AudioContext();
    if (this.context.state === 'suspended') await this.context.resume();
    const start = this.context.currentTime + time;
    const oscillator = this.context.createOscillator();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, start);
    filter.frequency.exponentialRampToValueAtTime(350, start + 1.2);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.22, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + 1.8);
    oscillator.connect(filter).connect(gain).connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(start + 1.9);
  }

  chord(shape: number[], time = 0): void {
    shape.forEach((fret, string) => {
      if (fret >= 0) void this.pluck(this.openStrings[string] + fret, time + string * 0.05);
    });
  }

  scale(intervals: number[], root: number, timeStep = 0.4): void {
    intervals.forEach((interval, index) => {
      void this.pluck(this.openStrings[0] + (root - 4 + 12) % 12 + interval + 12, index * timeStep);
    });
  }
}
