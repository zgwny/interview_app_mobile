import { Chip } from 'react-native-paper';
import { difficultyColor } from '../theme';

interface Props { difficulty: string; size?: 'sm' | 'md'; }

export default function DifficultyBadge({ difficulty, size = 'md' }: Props) {
  const color = difficultyColor[difficulty] ?? '#8c8c8c';
  return (
    <Chip
      compact={size === 'sm'}
      style={{ backgroundColor: color + '22', alignSelf: 'flex-start' }}
      textStyle={{ color, fontSize: size === 'sm' ? 11 : 13, fontWeight: '600' }}
    >
      {difficulty}
    </Chip>
  );
}
