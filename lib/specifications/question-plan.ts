/**
 * ҰБТ информатика спецификациясы бойынша бекіту сұрақтарының жоспары.
 *
 * Әр бөлімге қанша сұрақ керегі JUZ40 сұрақ базасындағы үлеске сай
 * бөлінді (2026-12-15 талдауы, 23 063 сұрақ). Ортақ бөлімдер (мысалы,
 * «желілер мен қауіпсіздік») екі спецификацияға тең бөлінді.
 * Барлығы 5000-нан асады; әр тақырыпқа кемінде MIN_PER_TOPIC сұрақ.
 */
import { INFORMATICS_UBT_SPEC, type SpecPreset } from "@/lib/specifications/informatics-ubt";

export const TOTAL_TARGET = 5400;
export const MIN_PER_TOPIC = 14;
export const MAX_PER_TOPIC = 80;

/** Спецификация атауы → JUZ40 базасындағы салмағы */
const SECTION_WEIGHT: Record<string, number> = {
  "Компьютердің құрылғылары": 1474,
  "Компьютерлік желілер. Компьютерлік желілерді ұйымдастыру": 1233,
  "Ақпараттық қауіпсіздік": 1232,
  "Ақпаратты ұсыну және өлшеу": 441,
  "Ақпаратты кодтау": 441,
  "Есептеу жүйелері": 479,
  "Компьютердің логикалық негіздері": 1103,
  "Python программалау тілінде алгоритмдерді программалау": 2527,
  "Алгоритмдер және программалау (функция, рекурсия, жолдармен және файлдармен жұмыс, сұрыптау, граф)": 2460,
  "Аппараттық және программалық қамтамасыз ету": 852,
  "Реляциялық деректер қоры": 520,
  "Мәліметтер қорын жасау. Құрылымдалған сұраныстар (SQL)": 1244,
  "Ақпараттық технологияларды дамытудағы қазіргі заманғы үрдістер. IT Startup": 1568,
  "Ақпараттық объектілерді құру және түрлендіру (электрондық кестелер)": 1201,
  "Web-жобалау": 2555
};

export type TopicQuestionTarget = {
  topicId: string;
  specIndex: number;
  target: number;
};

function sectionWeight(item: SpecPreset) {
  return SECTION_WEIGHT[item.title] ?? 500;
}

/** Әр тақырыптың мақсатты сұрақ саны (бір тақырып екі бөлімде болса — қосылады) */
export function buildQuestionTargets(items: SpecPreset[] = INFORMATICS_UBT_SPEC): TopicQuestionTarget[] {
  const totalWeight = items.reduce((sum, item) => sum + sectionWeight(item), 0);
  const byTopic = new Map<string, TopicQuestionTarget>();

  items.forEach((item, specIndex) => {
    if (!item.topicIds.length) {
      return;
    }
    const sectionTarget = Math.round((TOTAL_TARGET * sectionWeight(item)) / totalWeight);
    const perTopic = Math.min(MAX_PER_TOPIC, Math.max(MIN_PER_TOPIC, Math.ceil(sectionTarget / item.topicIds.length)));

    for (const topicId of item.topicIds) {
      const existing = byTopic.get(topicId);
      if (existing) {
        existing.target = Math.min(MAX_PER_TOPIC, existing.target + perTopic);
      } else {
        byTopic.set(topicId, { topicId, specIndex, target: perTopic });
      }
    }
  });

  return [...byTopic.values()];
}

/** Тақырыпқа қатысты оқу мақсаттары (сұрақты нақты мақсатқа байлау үшін) */
export function objectivesForTopic(topicId: string, items: SpecPreset[] = INFORMATICS_UBT_SPEC) {
  return items
    .filter((item) => item.topicIds.includes(topicId))
    .flatMap((item) => item.objectives.map((objective) => ({ ...objective, section: item.title })));
}
