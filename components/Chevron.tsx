import { View } from 'react-native';

type Props = {
  direction: 'left' | 'right';
  color: string;
  size?: number;
};

/** Dependency-free chevron icon drawn with borders. */
export function Chevron({ direction, color, size = 10 }: Props) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderLeftWidth: 2,
        borderBottomWidth: 2,
        borderColor: color,
        transform: [{ rotate: direction === 'left' ? '45deg' : '-135deg' }],
        marginLeft: direction === 'left' ? size * 0.3 : 0,
        marginRight: direction === 'right' ? size * 0.3 : 0,
      }}
    />
  );
}
