/**
 * Тапсырманың нұсқауы. Оқушы бір оқығанда «не жазамын, қалай жазамын,
 * қалай тексеріледі» деген үш сұраққа жауап табуы керек.
 */
export type StepGuide = {
  /** Нақты әрекет: не жазу керек және қай жерге */
  do: string;
  /** Жазылу үлгісі: дайын жауап емес, орнына қойылатын сөздері бар қалып */
  how: string;
  /** Сан — тапсырманың келесі неше талабы осы қадамға жатады; мәтін — қадамның өз талабы (регулярлы өрнек) */
  use: number | string;
};

export type TaskGuide = {
  /** Жаңа тег не команда не істейді: бір-екі сөйлем */
  about: string;
  steps: StepGuide[];
};

export type TrackGuide = Record<string, TaskGuide>;

export const guide = (about: string, ...steps: StepGuide[]): TaskGuide => ({ about, steps });
export const step = (text: string, how: string, use: number | string = 1): StepGuide => ({ do: text, how, use });
