import { FEEL } from "./feel";

export class BarVisibility {
  private visible = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly onChange: (visible: boolean) => void,
    private readonly setTimer = (fn: () => void, ms: number) =>
      setTimeout(fn, ms),
    private readonly clearTimer = (timer: ReturnType<typeof setTimeout>) =>
      clearTimeout(timer),
    /** true の間は隠さない（帯の中にフォーカスがあるときなど）。隠す予定は持ち越す */
    private readonly isHeld: () => boolean = () => false
  ) {}

  shown(): void {
    this.showAndSchedule();
  }

  interacted(): void {
    if (this.isHeld()) {
      this.showAndSchedule();
      return;
    }
    this.clearScheduledHide();
    this.setVisible(false);
  }

  poked(): void {
    this.showAndSchedule();
  }

  dispose(): void {
    this.clearScheduledHide();
  }

  private showAndSchedule(): void {
    this.setVisible(true);
    this.clearScheduledHide();
    this.timer = this.setTimer(() => {
      this.timer = undefined;
      if (this.isHeld()) {
        this.showAndSchedule();
        return;
      }
      this.setVisible(false);
    }, FEEL.barHideDelayMs);
  }

  private clearScheduledHide(): void {
    if (this.timer === undefined) return;
    this.clearTimer(this.timer);
    this.timer = undefined;
  }

  private setVisible(visible: boolean): void {
    if (this.visible === visible) return;
    this.visible = visible;
    this.onChange(visible);
  }
}
