import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { Skeleton } from '../ui/kit';
import { Icon } from '../ui/Icon';

/**
 * Loads a historical asset's image straight from the institution's own URL (`originalAssetUrl`) --
 * never downloaded, re-hosted or copied by FaithScroll, same policy `Slideshow.tsx` already uses for
 * owner-supplied photos. There is no FaithScroll-run image proxy or CDN today, so this is the honest,
 * safe default: direct institutional hotlinking, with a real loading state, a real (non-fake) error
 * state, and the platform's own HTTP cache doing the "bounded caching" (iOS NSURLCache / Android's
 * OkHttp disk cache, both size- and age-bounded by the OS, not by us) -- documented here rather than
 * reimplemented, since adding a second, custom cache layer on top of one the OS already runs would be
 * complexity without benefit.
 *
 * "Offline fallback" is deliberately modest and honest: this component cannot detect true device
 * connectivity (no network-state library is a dependency of this app), so it does not claim to. What it
 * does do is distinguish *why* nothing is showing: a plain "Image unavailable" message on load failure
 * (which a lost connection is the most common real-world cause of), rather than either crashing or
 * silently rendering a blank box.
 */
export function AssetImage({ uri, alt, height, rounded = true }: { uri: string; alt: string; height: number; rounded?: boolean }) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  return (
    <View style={[{ height, backgroundColor: colors.surfaceHi, overflow: 'hidden' }, rounded && { borderRadius: radius.lg }]}>
      {state !== 'error' && (
        <Image
          source={{ uri }}
          accessibilityLabel={alt}
          accessible
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
          onLoadStart={() => setState((s) => (s === 'error' ? s : 'loading'))}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
        />
      )}
      {state === 'loading' && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Skeleton height={height} width="100%" radiusSize={rounded ? radius.lg : 0} />
        </View>
      )}
      {state === 'error' && (
        <View style={st.errorWrap} accessibilityRole="text" accessibilityLabel="Image unavailable">
          <Icon name="alert" size={18} color={colors.textDim} />
          <Text style={st.errorText}>Image unavailable{'\n'}Check your connection and try again.</Text>
        </View>
      )}
    </View>
  );
}

/** The attribution/license line shown under every asset image wherever it appears -- never optional,
 * since several of these licenses legally require it. `onPressLink` is left to the caller (opens the
 * license URL or the institution's collection page) rather than this component owning navigation. */
export function AttributionLine({ text, onPress }: { text: string; onPress?: () => void }) {
  return (
    <View style={st.attrWrap} accessibilityRole={onPress ? 'button' : 'text'}>
      <Text style={st.attrText} numberOfLines={2} onPress={onPress}>{text}</Text>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  errorWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xs, padding: space.lg },
  errorText: { color: colors.textDim, fontSize: type.small, textAlign: 'center', lineHeight: 18 },
  attrWrap: { paddingTop: space.xs },
  attrText: { color: colors.textDim, fontSize: type.caption, lineHeight: 16 },
}));
