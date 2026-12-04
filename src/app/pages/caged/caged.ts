import { Component, inject, signal } from '@angular/core';
import { AudioService } from '../../core/music/audio.service';
import { Mark, MusicService } from '../../core/music/music.service';
import { FretboardComponent } from '../../shared/music/fretboard/fretboard.component';
import { ChordDiagramComponent } from '../../shared/music/chord-diagram/chord-diagram.component';

@Component({
  selector: 'app-caged',
  imports: [FretboardComponent, ChordDiagramComponent],
  templateUrl: './caged.html',
  styleUrl: './caged.css',
})
export class Caged {
  protected readonly music = inject(MusicService);
  protected readonly audio = inject(AudioService);
  protected readonly root = signal(0);
  protected readonly shapeName = signal('E');
  protected readonly degrees = signal(false);

  protected shapes() {
    return this.music.shapes(this.root());
  }

  protected current() {
    return this.shapes().find((shape) => shape.name === this.shapeName()) ?? this.shapes()[0];
  }

  protected fretMarks(): Mark[] {
    const marks = this.music.marksOf([this.root(), (this.root() + 4) % 12, (this.root() + 7) % 12], this.root(), this.degrees());
    const currentShape = this.current();
    currentShape.shape.forEach((fret, string) => {
      if (fret < 0) return;
      const existing = marks.find((mark) => mark.s === string && mark.f === fret);
      if (existing) {
        existing.c = '#3558e6';
        delete existing.d;
      } else {
        const pc = (this.music.OPEN[string] + fret) % 12;
        marks.push({
          s: string,
          f: fret,
          c: '#3558e6',
          t: pc === this.root() ? 'r' : 'n',
          l: this.degrees() ? this.music.IV[(pc - this.root() + 12) % 12] : this.music.D[pc],
        });
      }
    });
    return marks;
  }
}
