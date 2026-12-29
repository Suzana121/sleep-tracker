import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import GlassCard from './GlassCard';
import IconCircle from './IconCircle';
import { findTag, tagLabel } from '../data/tags';
import { qualityPercent } from '../utils/quality';
import { t } from '../i18n';
import { colors, fontSizes, radius, spacing } from '../theme';

// 'With   ▬▬▬▬▬▬──   72%'
function QualityBar({ label, quality, color }) {
  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${qualityPercent(quality)}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.barValue}>{qualityPercent(quality)}%</Text>
    </View>
  );
}

// How you woke up after nights with one tag. The color belongs to the tag, it doesn't mean good or bad
export default function TagInsightCard({ insight }) {
  const { tag, result, qualityWith, qualityWithout } = insight;
  const { icon, color } = findTag(tag);
  const isSame = result === 'same';
  return (
    <GlassCard style={styles.card}>
      <View style={styles.top}>
        <IconCircle icon={icon} color={color} />
        <View style={[styles.texts, isSame && styles.textsInRow]}>
          <Text style={styles.name}>{tagLabel(tag)}</Text>
          <Text style={styles.result}>{t(`insights.${result}`)}</Text>
        </View>
      </View>
      {isSame ? null : (
        <View style={styles.bars}>
          <QualityBar label={t('insights.with')} quality={qualityWith} color={color} />
          <QualityBar label={t('insights.without')} quality={qualityWithout} color={colors.textFaint} />
        </View>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 14, gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1 },
  textsInRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.sm },
  name: { color: colors.text, fontSize: fontSizes.body, fontWeight: '500' },
  result: { color: colors.textMuted, fontSize: fontSizes.small },
  bars: { gap: spacing.xs },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  barLabel: { color: colors.textMuted, fontSize: fontSizes.caption, width: 48 },
  track: { flex: 1, height: 5, borderRadius: radius.pill, backgroundColor: colors.cardRaised, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  barValue: { color: colors.textMuted, fontSize: fontSizes.caption, width: 36 },
});
