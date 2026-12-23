export const vsSonner: ReadonlyArray<readonly [string, string, string]> = [
  ['Swiping', 'Speed is averaged over the whole drag, so a slow drag that ends in a flick reads as slow.', 'Speed is read from the last 80 ms, so that flick dismisses the toast.'],
  ['Hidden toasts', 'Timers run for toasts tucked behind the stack.', 'A toast only counts down while it is visible.'],
  ['Screen readers', 'Every toast waits its turn.', 'Errors interrupt, and each toast is announced with its type.'],
  ['Time left', 'Not shown.', 'The status icon empties like a timer. Turn it off with timer={false}.'],
];

export const vsVaul: ReadonlyArray<readonly [string, string, string]> = [
  ['After you let go', 'Every release takes the same 0.5 s.', 'The drawer keeps the speed of your flick.'],
  ['Choosing a snap point', 'Fixed rules, such as skipping to the end on a fast flick.', 'The snap point nearest where the flick would coast to.'],
  ['Handle', 'A div the keyboard cannot reach. Clicking it cycles the snap points.', 'A button. Press it to open further, or use the arrow keys in both directions.'],
];
