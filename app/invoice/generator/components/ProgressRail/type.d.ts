import type { GeneratorStage } from '@/stores/useInvoiceDraftStore';

export interface ProgressStage {
  readonly id: GeneratorStage;
  readonly label: string;
}

export interface ProgressRailProps {
  /** Currently active stage. */
  current: GeneratorStage;
  /** Stages that are complete (rendered in solid gradient). */
  completed?: readonly GeneratorStage[];
  /** Click handler for jumping directly to a stage. */
  onSelect?: (stage: GeneratorStage) => void;
  className?: string;
}
