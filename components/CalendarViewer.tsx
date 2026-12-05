import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import { ZoomControls } from '@/components/ZoomControls';
import {
  MAX_SCALE,
  MIN_SCALE,
  ZoomableImage,
  type ZoomableImageHandle,
} from '@/components/ZoomableImage';
import type { CalendarMonth, CalendarSide } from '@/constants/months';

export const SIDES: readonly CalendarSide[] = ['front', 'back'];

type Props = {
  month: CalendarMonth;
  side: CalendarSide;
  onSideChange: (side: CalendarSide) => void;
  /** Lets the screen adapt its hint text while the page is zoomed. */
  onZoomedChange?: (zoomed: boolean) => void;
};

/**
 * Horizontal two-page pager (front / back). Each page can be zoomed by pinch,
 * double-tap or the on-screen buttons. Paging is locked while zoomed so a
 * drag moves the page instead of flipping it.
 */
export function CalendarViewer({ month, side, onSideChange, onZoomedChange }: Props) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const imageRefs = useRef<(ZoomableImageHandle | null)[]>([]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  // Zoom level per side. A hidden page resets itself to 1×, which reports back here.
  const [scales, setScales] = useState<Record<CalendarSide, number>>({ front: 1, back: 1 });
  const index = SIDES.indexOf(side);
  const scale = scales[side];
  const zoomed = scale > MIN_SCALE + 0.01;

  useEffect(() => {
    onZoomedChange?.(zoomed);
  }, [zoomed, onZoomedChange]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.width || height !== size.height) setSize({ width, height });
  };

  // Keep the pager in sync when the side is changed from the tabs.
  useEffect(() => {
    if (size.width > 0) {
      scrollRef.current?.scrollTo({ x: index * size.width, animated: true });
    }
  }, [index, size.width]);

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!size.width) return;
    const next = Math.round(e.nativeEvent.contentOffset.x / size.width);
    const nextSide = SIDES[next];
    if (nextSide && nextSide !== side) onSideChange(nextSide);
  };

  const active = () => imageRefs.current[index];

  return (
    <View style={styles.container} onLayout={onLayout}>
      {size.width > 0 && (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          scrollEnabled={!zoomed}
          showsHorizontalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
          contentOffset={{ x: index * size.width, y: 0 }}
          onMomentumScrollEnd={onMomentumScrollEnd}
          scrollEventThrottle={16}
        >
          {SIDES.map((s, i) => (
            <View key={s} style={{ width: size.width, height: size.height }}>
              <ZoomableImage
                ref={(r) => {
                  imageRefs.current[i] = r;
                }}
                source={month[s]}
                width={size.width}
                height={size.height}
                active={i === index}
                onScaleChange={(level) => setScales((prev) => ({ ...prev, [s]: level }))}
                accessibilityLabel={`${month.name} calendar, ${s} side`}
              />
            </View>
          ))}
        </ScrollView>
      )}

      {size.width > 0 && (
        <ZoomControls
          scale={scale}
          minScale={MIN_SCALE}
          maxScale={MAX_SCALE}
          onZoomIn={() => active()?.zoomIn()}
          onZoomOut={() => active()?.zoomOut()}
          onReset={() => active()?.reset()}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
