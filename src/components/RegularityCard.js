import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import InsightCard from './InsightCard';
import PressableScale from './PressableScale';
import { formatTime } from '../utils/sleepMath';
import { t } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

// 'Bedtime   around 23:30, give or take 40 min'
function TimeRow({ label, time }) {
  return (
    <View style={styles.row}>
      <Text style={styles.text}>{label}</Text>
      <Text style={styles.value}>
        {t(time.deviation === 0 ? 'regularity.exact' : 'regularity.around', {
          time: formatTime(time.average),
          m: time.deviation,
        })}
      </Text>
    </View>
  );
}

// How steady bedtime and wake time are: one line, and a tap opens the times behind it.
// No score and no warning colors: it describes the last two weeks, it doesn't grade them
export default function RegularityCard({ regularity }) {
  const [open, setOpen] = useState(false);
  const { ready, need, level, bed, wake, count } = regularity;

  if (!ready) {
    return <InsightCard icon="repeat-outline" title={t('regularity.title')} text={t('regularity.need', { count: need })} />;
  }

  return (
    <PressableScale
      onPress={() => setOpen(!open)}
      to={0.98}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
    >
      <InsightCard
        icon="repeat-outline"
        title={t('regularity.title')}
        text={t(`regularity.${level}`)}
        end={<Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textMuted} />}
      >
        {open ? (
          <View style={styles.details}>
            <TimeRow label={t('dashboard.bedTime')} time={bed} />
            <TimeRow label={t('dashboard.wakeTime')} time={wake} />
            {level === 'steady' ? null : <Text style={styles.text}>{t('regularity.tip')}</Text>}
            <Text style={styles.note}>{t('regularity.note', { count })}</Text>
          </View>
        ) : null}
      </InsightCard>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  details: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.md },
  value: { color: colors.text, fontSize: fontSizes.small, fontVariant: ['tabular-nums'] },
  text: { color: colors.textMuted, fontSize: fontSizes.small, lineHeight: 19 },
  note: { color: colors.textFaint, fontSize: fontSizes.caption },
});
