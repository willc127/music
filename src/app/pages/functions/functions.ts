import { Component, inject, signal } from '@angular/core';
import { AudioService } from '../../core/music/audio.service';
import { MusicService } from '../../core/music/music.service';

@Component({
  selector: 'app-functions',
  imports: [],
  templateUrl: './functions.html',
  styleUrl: './functions.css',
})
export class Functions {
  protected readonly music = inject(MusicService);
  protected readonly audio = inject(AudioService);
  protected readonly key = signal(0);
  protected readonly seventh = signal(false);
  protected readonly group = signal('Todos');

  readonly feel = [
    'Casa: ponto de chegada.',
    'Prepara o V. Suave, pede movimento.',
    'Repouso leve e ambíguo.',
    'Afasta da casa e prepara a tensão.',
    'Pede resolução e quer voltar ao I.',
    'Repouso suave e melancólico.',
    'Instável: pede o I.',
  ];

  readonly groups = [
    'Todos', 'Cadências', 'Rock', 'Pop', 'Jazz', 'Blues', 'MPB / Bossa', 'Folk / Country', 'Menor',
  ];

  readonly progressions: { group: string; name: string; mode: 'maj' | 'min'; degrees: number[]; description: string }[] = [
    { group: 'Cadências', name: 'ii – V – I', mode: 'maj', degrees: [1, 4, 0], description: 'A preparação leva à tensão, que resolve no repouso.' },
    { group: 'Cadências', name: 'I – IV – V – I', mode: 'maj', degrees: [0, 3, 4, 0], description: 'Sai de casa, prepara, cria tensão e volta.' },
    { group: 'Rock', name: 'I – IV – V', mode: 'maj', degrees: [0, 3, 4], description: 'A sequência fundamental do rock clássico.' },
    { group: 'Pop', name: 'I – V – vi – IV', mode: 'maj', degrees: [0, 4, 5, 3], description: 'Uma das progressões mais usadas no pop.' },
    { group: 'Jazz', name: 'ii – V – I', mode: 'maj', degrees: [1, 4, 0], description: 'Cadência fundamental do jazz.' },
    { group: 'Blues', name: 'Blues de 12 compassos', mode: 'maj', degrees: [0, 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4], description: 'Estrutura clássica de 12 compassos com acordes dominantes.' },
    { group: 'MPB / Bossa', name: 'ii – V – I – VI7', mode: 'maj', degrees: [1, 4, 0, 5], description: 'Clássico da bossa nova e da música brasileira.' },
    { group: 'Folk / Country', name: 'I – IV – I – V7', mode: 'maj', degrees: [0, 3, 0, 4], description: 'Base tradicional de country e folk.' },
    { group: 'Menor', name: 'i – VI – III – VII', mode: 'min', degrees: [0, 5, 2, 6], description: 'Progressão épica em tom menor.' },
  ];

  protected field() {
    return this.music.field(this.key(), 'maj', this.seventh());
  }

  protected filteredProgressions() {
    return this.progressions.filter((progression) =>
      this.group() === 'Todos' || progression.group === this.group());
  }

  protected progressionChords(progression: { mode: 'maj' | 'min'; degrees: number[] }) {
    const field = this.music.field(this.key(), progression.mode, this.seventh());
    return progression.degrees.map((degree) => field[degree]);
  }

  protected playChord(chord: { pc: number; t: string }): void {
    this.audio.chord(this.music.voicings(chord.pc, chord.t).best);
  }

  protected playProgression(progression: { mode: 'maj' | 'min'; degrees: number[] }): void {
    const field = this.music.field(this.key(), progression.mode, this.seventh());
    progression.degrees.forEach((degree, index) => {
      const chord = field[degree];
      this.audio.chord(this.music.voicings(chord.pc, chord.t).best, index * 0.9);
    });
  }
}
