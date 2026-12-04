import { Component, inject, signal } from '@angular/core';
import { AudioService } from '../../core/music/audio.service';
import { MusicService } from '../../core/music/music.service';
import { FretboardComponent } from '../../shared/music/fretboard/fretboard.component';

@Component({
  selector: 'app-scales',
  imports: [FretboardComponent],
  templateUrl: './scales.html',
  styleUrl: './scales.css',
})
export class Scales {
  protected readonly music = inject(MusicService);
  protected readonly audio = inject(AudioService);
  protected readonly root = signal(9);
  protected readonly scaleKey = signal('pm');
  protected readonly box = signal(-1);
  protected readonly degrees = signal(false);

  protected scaleKeys(): string[] {
    return Object.keys(this.music.SC);
  }

  protected intervals(): number[] {
    return this.music.SC[this.scaleKey()][1];
  }

  protected pitches(): number[] {
    return this.intervals().map((interval) => (this.root() + interval) % 12);
  }

  protected boxes() {
    return this.intervals().length === 5
      ? this.music.scaleBoxes(this.root(), this.pitches())
      : [];
  }

  protected fretMarks() {
    const selectedBox = this.boxes()[this.box()];
    return this.music.marksOf(this.pitches(), this.root(), this.degrees()).map((mark) => ({
      ...mark,
      d: selectedBox && !selectedBox.cells.has(`${mark.s},${mark.f}`) ? 1 : undefined,
    }));
  }

  protected playScale(): void {
    this.audio.scale(this.intervals(), this.root());
  }
}
