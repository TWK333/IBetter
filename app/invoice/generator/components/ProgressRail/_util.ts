import { PROGRESS_STAGES } from './_config';
import type { GeneratorStage } from '@/stores/useInvoiceDraftStore';

export const stageIndex = (stage: GeneratorStage): number =>
  PROGRESS_STAGES.findIndex((item) => item.id === stage);

export const progressPercent = (stage: GeneratorStage): number => {
  const index = stageIndex(stage);
  if (index < 0) return 0;
  return Math.round(((index + 1) / PROGRESS_STAGES.length) * 100);
};
