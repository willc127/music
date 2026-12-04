import { Component, inject, signal } from '@angular/core';
import { AudioService } from '../../core/music/audio.service';
import { MusicService } from '../../core/music/music.service';
import { FretboardComponent } from '../../shared/music/fretboard/fretboard.component';
import { ChordDiagramComponent } from '../../shared/music/chord-diagram/chord-diagram.component';

@Component({
  selector: 'app-builder',
  imports: [FretboardComponent, ChordDiagramComponent],
  templateUrl: './builder.html',
  styleUrl: './builder.css',
})
export class Builder {
  protected readonly music = inject(MusicService);
  protected readonly audio = inject(AudioService);
  protected readonly root = signal(0);
  protected readonly intervals = signal([0, 4, 7]);
  protected readonly degrees = signal(false);

  protected toggleInterval(interval: number): void {
    if (interval === 0) return;
    this.intervals.update((current) => current.includes(interval)
      ? current.filter((value) => value !== interval)
      : [...current, interval].sort((a, b) => a - b));
  }

  protected pitches(): number[] {
    return [...new Set([0, ...this.intervals()])].sort((a, b) => a - b).map((interval) => (this.root() + interval) % 12);
  }

  protected chordName(): string {
    const normalized = [...new Set([0, ...this.intervals()])]
      .sort((a, b) => a - b)
      .join();
    const type = Object.keys(this.music.Q).find((key) =>
      this.music.Q[key][2].map((interval) => interval % 12).sort((a, b) => a - b).join() === normalized,
    );
    return this.music.D[this.root()] + (type ? this.music.Q[type][0] : ' (personalizado)');
  }

  protected voicings() {
    return this.music.voicings(this.root(), 'x', [...new Set([0, ...this.intervals()])].sort((a, b) => a - b));
  }

  protected fretMarks() {
    return this.music.marksOf(this.pitches(), this.root(), this.degrees());
  }

  protected setPreset(type: string): void {
    this.intervals.set(this.music.Q[type][2].map((interval) => interval % 12));
  }

  protected chordTypes(): string[] {
    return Object.keys(this.music.Q);
  }
}
