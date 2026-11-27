import { IconComponent } from '../../../shared/components/icon/icon.component';
import { NumberInputComponent } from '../../../shared/components/number-input/number-input.component';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fairySkills } from '../../../../data/fairy/skills';
import type { FairySkillId } from '../../../../domain/fairy/fairy-catalog-ids';
import {
  FAIRY_TRAITS,
  type ActiveFairyTrait,
  type FairyTrait,
} from '../../../../domain/fairy/fairy-personality';
import { resolveFairySchoolValue } from '../../../../domain/fairy/fairy-school';

@Component({
  selector: 'hwh-fairy-school',
  imports: [NumberInputComponent, FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-school.component.html',
  styleUrl: './fairy-school.component.scss',
})
export class FairySchoolComponent {
  readonly activeTraits = input.required<readonly ActiveFairyTrait[]>();
  readonly context = input('');
  readonly mode = input<'school' | 'manual'>('school');
  readonly valuesRead = output<readonly ActiveFairyTrait[]>();
  readonly activeChange = output<{ trait: FairyTrait; active: boolean }>();
  readonly skills = fairySkills;
  readonly traits = FAIRY_TRAITS;
  readonly skillId = signal<FairySkillId | ''>('');
  readonly skill = computed(() => this.skills.find((skill) => skill.id === this.skillId()));
  readonly remaining = signal<Partial<Record<FairyTrait, number | null>>>({});
  readonly message = signal('');
  readonly preview = computed(() =>
    this.activeTraits().flatMap(({ trait }) => {
      const reading = this.reading(trait);
      return reading
        ? [
            reading.kind === 'exact'
              ? { trait, value: reading.value }
              : { trait, value: null, minimum: reading.minimum },
          ]
        : [];
    }),
  );
  private readonly identity = computed(
    () =>
      `${this.context()}:${this.mode()}:${this.activeTraits()
        .map((entry) => entry.trait)
        .sort()
        .join(',')}`,
  );
  constructor() {
    effect(() => {
      this.identity();
      this.chooseSkill('');
    });
  }
  current(trait: FairyTrait): ActiveFairyTrait | undefined {
    return this.activeTraits().find((entry) => entry.trait === trait);
  }
  requirement(trait: FairyTrait): number | null {
    return this.skill()?.requirements.find((entry) => entry.trait === trait)?.minimum ?? null;
  }
  reading(trait: FairyTrait) {
    const minimum = this.requirement(trait);
    return this.current(trait) && minimum !== null
      ? resolveFairySchoolValue(minimum, this.remaining()[trait] ?? null)
      : null;
  }
  currentLabel(trait: FairyTrait): string {
    const entry = this.current(trait);
    return !entry
      ? '-'
      : entry.minimum !== undefined
        ? `>= ${entry.minimum}`
        : `${entry.value ?? '?'}`;
  }
  chooseSkill(id: FairySkillId | ''): void {
    this.skillId.set(id);
    this.remaining.set({});
    this.message.set('');
  }
  setRemaining(trait: FairyTrait, value: number | null): void {
    this.remaining.update((values) => ({ ...values, [trait]: value }));
    this.message.set('');
  }
  setExact(trait: FairyTrait, value: number | null): void {
    if (this.current(trait)) this.valuesRead.emit([{ trait, value }]);
  }
  apply(): void {
    const readings = this.preview();
    if (!readings.length) return;
    this.valuesRead.emit(readings);
    this.chooseSkill('');
    this.message.set(`${readings.length} trait values applied. Other values are unchanged.`);
  }
}
