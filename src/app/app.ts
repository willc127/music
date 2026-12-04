import { Component, signal } from '@angular/core';
import { Builder } from './pages/builder/builder';
import { Harmony } from './pages/harmony/harmony';
import { Functions as FunctionsPage } from './pages/functions/functions';
import { Scales } from './pages/scales/scales';
import { Caged } from './pages/caged/caged';

@Component({
  selector: 'app-root',
  imports: [Builder, Harmony, FunctionsPage, Scales, Caged],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly tabs = [
    ['mon', 'Acordes'],
    ['har', 'Harmonia'],
    ['fun', 'Repouso · Tensão'],
    ['esc', 'Escalas'],
    ['cag', 'CAGED'],
  ];
  protected readonly activeTab = signal('har');
  protected selectTab(tab: string): void {
    this.activeTab.set(tab);
  }
}
