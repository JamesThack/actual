import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

type ProgressBarProps = {
  /** Fraction filled; values outside 0–1 are clamped. */
  progress: number;
  color?: string;
  height?: number;
};

export function ProgressBar({
  progress,
  color = theme.accent,
  height = 3,
}: ProgressBarProps) {
  const clamped = Number.isFinite(progress)
    ? Math.min(Math.max(progress, 0), 1)
    : 0;

  return (
    <View
      aria-hidden
      style={{
        width: '100%',
        height,
        borderRadius: height,
        backgroundColor: theme.tableBorder,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${clamped * 100}%`,
          height: '100%',
          borderRadius: height,
          backgroundColor: color,
          transition: 'background-color .25s',
        }}
      />
    </View>
  );
}
