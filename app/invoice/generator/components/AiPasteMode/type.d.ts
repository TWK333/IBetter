export interface AiPasteModeProps {
  className?: string;
  /** Called when the user wants to exit paste mode and go to manual. */
  onDismiss?: () => void;
}
