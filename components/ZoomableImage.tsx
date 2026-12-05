import { Image, type ImageLoadEventData } from 'expo-image';
import { memo, useEffect, useImperativeHandle, useState, type Ref } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { CalendarImage } from '@/constants/months';
import { colors } from '@/constants/theme';

export const MIN_SCALE = 1;
export const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;
const BUTTON_STEP = 1.6;
const TIMING = { duration: 220 };

/** Imperative controls, used by the on-screen zoom buttons. */
export type ZoomableImageHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
};

type Props = {
  source: CalendarImage;
  width: number;
  height: number;
  /** When false (page swiped away), zoom is reset. */
  active: boolean;
  /** Called with the zoom level, rounded to one decimal place. */
  onScaleChange?: (scale: number) => void;
  accessibilityLabel?: string;
  ref?: Ref<ZoomableImageHandle>;
};

function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

/** Max translation so the scaled content never leaves a gap at the edges. */
function clampTranslate(value: number, scale: number, content: number, view: number) {
  'worklet';
  const max = Math.max(0, (content * scale - view) / 2);
  return clamp(value, -max, max);
}

function ZoomableImageBase({
  source,
  width,
  height,
  active,
  onScaleChange,
  accessibilityLabel,
  ref,
}: Props) {
  const [loaded, setLoaded] = useState(false);
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const savedTx = useSharedValue(0);
  const savedTy = useSharedValue(0);
  const focalX = useSharedValue(0);
  const focalY = useSharedValue(0);
  const isZoomed = useSharedValue(false);
  // Size of the image as drawn with contentFit="contain" (letterbox excluded).
  const contentW = useSharedValue(width);
  const contentH = useSharedValue(height);

  useEffect(() => {
    contentW.set(width);
    contentH.set(height);
  }, [width, height, contentW, contentH]);

  // Reset zoom when the page is no longer visible.
  useEffect(() => {
    if (!active) {
      scale.set(1);
      savedScale.set(1);
      tx.set(0);
      ty.set(0);
    }
  }, [active, scale, savedScale, tx, ty]);

  useAnimatedReaction(
    () => scale.get() > 1.01,
    (zoomed, prev) => {
      if (zoomed !== prev) isZoomed.set(zoomed);
    },
  );

  useAnimatedReaction(
    () => Math.round(clamp(scale.get(), MIN_SCALE, MAX_SCALE) * 10) / 10,
    (level, prev) => {
      if (level !== prev && onScaleChange) scheduleOnRN(onScaleChange, level);
    },
  );

  /** Animate to a zoom level, keeping the centre of the view where it is. */
  const animateTo = (target: number) => {
    'worklet';
    const s0 = scale.get();
    const s1 = clamp(target, MIN_SCALE, MAX_SCALE);
    const ratio = s1 / s0;
    cancelAnimation(tx);
    cancelAnimation(ty);
    scale.set(withTiming(s1, TIMING));
    tx.set(withTiming(clampTranslate(tx.get() * ratio, s1, contentW.get(), width), TIMING));
    ty.set(withTiming(clampTranslate(ty.get() * ratio, s1, contentH.get(), height), TIMING));
  };

  useImperativeHandle(ref, () => ({
    zoomIn: () => animateTo(scale.get() * BUTTON_STEP),
    zoomOut: () => animateTo(scale.get() / BUTTON_STEP),
    reset: () => animateTo(1),
  }));

  const handleLoad = (e: ImageLoadEventData) => {
    setLoaded(true);
    const { width: iw, height: ih } = e.source;
    if (!iw || !ih) return;
    const fit = Math.min(width / iw, height / ih);
    contentW.set(iw * fit);
    contentH.set(ih * fit);
  };

  const settle = () => {
    'worklet';
    const s = clamp(scale.get(), MIN_SCALE, MAX_SCALE);
    scale.set(withTiming(s, TIMING));
    tx.set(withTiming(clampTranslate(tx.get(), s, contentW.get(), width), TIMING));
    ty.set(withTiming(clampTranslate(ty.get(), s, contentH.get(), height), TIMING));
  };

  const pinch = usePinchGesture({
    onActivate: (e) => {
      cancelAnimation(tx);
      cancelAnimation(ty);
      savedScale.set(scale.get());
      savedTx.set(tx.get());
      savedTy.set(ty.get());
      focalX.set(e.focalX - width / 2);
      focalY.set(e.focalY - height / 2);
    },
    onUpdate: (e) => {
      // Allow a little over/under-shoot while pinching; settle() springs back.
      const s = clamp(savedScale.get() * e.scale, MIN_SCALE * 0.8, MAX_SCALE * 1.2);
      const ratio = s / savedScale.get();
      // Keep the point under the fingers fixed (and follow the fingers as they move).
      tx.set(e.focalX - width / 2 - (focalX.get() - savedTx.get()) * ratio);
      ty.set(e.focalY - height / 2 - (focalY.get() - savedTy.get()) * ratio);
      scale.set(s);
    },
    onDeactivate: () => {
      settle();
    },
  });

  const pan = usePanGesture({
    // Only pan when zoomed in — otherwise horizontal swipes go to the pager.
    enabled: isZoomed,
    maxPointers: 1,
    onActivate: () => {
      cancelAnimation(tx);
      cancelAnimation(ty);
      savedTx.set(tx.get());
      savedTy.set(ty.get());
    },
    onUpdate: (e) => {
      const s = scale.get();
      tx.set(clampTranslate(savedTx.get() + e.translationX, s, contentW.get(), width));
      ty.set(clampTranslate(savedTy.get() + e.translationY, s, contentH.get(), height));
    },
    onDeactivate: (e) => {
      const s = scale.get();
      const maxX = Math.max(0, (contentW.get() * s - width) / 2);
      const maxY = Math.max(0, (contentH.get() * s - height) / 2);
      tx.set(withDecay({ velocity: e.velocityX, clamp: [-maxX, maxX] }));
      ty.set(withDecay({ velocity: e.velocityY, clamp: [-maxY, maxY] }));
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: (e) => {
      if (scale.get() > 1.01) {
        scale.set(withTiming(1, TIMING));
        tx.set(withTiming(0, TIMING));
        ty.set(withTiming(0, TIMING));
        return;
      }
      // Zoom in towards the tapped point.
      const s = DOUBLE_TAP_SCALE;
      const px = e.x - width / 2;
      const py = e.y - height / 2;
      scale.set(withTiming(s, TIMING));
      tx.set(withTiming(clampTranslate(px * (1 - s), s, contentW.get(), width), TIMING));
      ty.set(withTiming(clampTranslate(py * (1 - s), s, contentH.get(), height), TIMING));
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: scale.get() }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View style={[styles.container, { width, height }]} collapsable={false}>
        {!loaded && (
          <View style={styles.loading} pointerEvents="none">
            <ActivityIndicator color={colors.accent} size="large" />
          </View>
        )}
        <Animated.View style={[{ width, height }, animatedStyle]}>
          <Image
            source={source}
            style={StyleSheet.absoluteFill}
            contentFit="contain"
            // Keep full resolution so text stays sharp when zoomed in.
            allowDownscaling={false}
            transition={150}
            onLoad={handleLoad}
            accessibilityLabel={accessibilityLabel}
          />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

export const ZoomableImage = memo(ZoomableImageBase);

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
