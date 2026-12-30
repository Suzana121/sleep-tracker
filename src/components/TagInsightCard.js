import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import InsightCard from './InsightCard';
import { findTag, tagLabel } from '../data/tags';
import { qualityPercent } from '../utils/quality';
import { t } from '../i18n';
import { colors, fontSizes, radius, spacing } from '../theme';

// 'With   ▬▬▬▬▬▬──'
function QualityBar({ label, quality, color }) {
  return (
    <View style={styles.barRow} accessible accessibilityLabel={`${label} ${qualityPercent(quality)}%`}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${qualityPercent(quality)}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

// How you woke up after nights with one tag. The color belongs to the tag, it doesn't mean good or bad
export default function TagInsightCard({ insight }) {
  const { tag, result, qualityWith, qualityWithout } = insight;
  const { icon, color } = findTag(tag);
  return (
    <InsightCard icon={icon} color={color} title={tagLabel(tag)} text={t(`insights.${result}`)}>
      <View style={styles.bars}>
        <QualityBar label={t('insights.with')} quality={qualityWith} color={color} />
        <QualityBar label={t('insights.without')} quality={qualityWithout} color={colors.textFaint} />
      </View>
    </InsightCard>
  );
}

const styles = StyleSheet.create({
  bars: { gap: spacing.xs },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  barLabel: { color: colors.textMuted, fontSize: fontSizes.caption, width: 56 },
  track: { flex: 1, height: 5, borderRadius: radius.pill, backgroundColor: colors.cardRaised, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
