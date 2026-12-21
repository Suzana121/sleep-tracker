import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/AppText';
import TimeStepper from '../components/TimeStepper';
import QualityPicker from '../components/QualityPicker';
import TagChips from '../components/TagChips';
import { formatDuration, sleepDuration } from '../utils/sleepMath';
import { todayString } from '../utils/dates';
import { addNight } from '../services/sleepService';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n';

export default function LogScreen() {
  const { user } = useAuth(); // המשתמשת המחוברת
  const [bedMin, setBedMin] = useState(23 * 60); // 23:00
  const [wakeMin, setWakeMin] = useState(7 * 60); // 07:00
  const [quality, setQuality] = useState(3);
  const [tags, setTags] = useState([]);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // ערך נגזר: לא state. מחושב מחדש בכל רינדור
  const duration = sleepDuration(bedMin, wakeMin);

  function toggleTag(id) {
    setTags((current) =>
      current.includes(id) ? current.filter((t) => t !== id) : [...current, id]
    );
    setSaved(false);
  }

  function changeBedTime(minutes) {
    setBedMin(minutes);
    setSaved(false);
  }

  function changeWakeTime(minutes) {
    setWakeMin(minutes);
    setSaved(false);
  }

  function changeQuality(level) {
    setQuality(level);
    setSaved(false);
  }

  // async: הפונקציה מחכה לתשובה מהשרת באמצע, בלי לתקוע את המסך
  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await addNight(user.uid, {
        date: todayString(),
        bedMin,
        wakeMin,
        durationMin: duration,
        quality,
        tags,
      });
      setSaved(true);
    } catch (e) {
      console.log('Save error:', e);
      setError(t('log.saveError'));
    } finally {
      setSaving(false); // רץ תמיד, גם אחרי הצלחה וגם אחרי שגיאה
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.title}>{t('log.title')}</Text>

      <View style={styles.row}>
        <TimeStepper label={t('log.bedTime')} minutes={bedMin} onChange={changeBedTime} />
        <TimeStepper label={t('log.wakeTime')} minutes={wakeMin} onChange={changeWakeTime} />
      </View>

      <Text style={styles.duration}>{t('log.slept', { duration: formatDuration(duration) })}</Text>
      {duration < 6 * 60 ? (
        <Text style={styles.warn}>{t('log.shortWarning')}</Text>
      ) : null}

      <Text style={styles.section}>{t('log.howDidYouSleep')}</Text>
      <QualityPicker value={quality} onChange={changeQuality} />

      <Text style={styles.section}>{t('log.yesterday')}</Text>
      <TagChips selected={tags} onToggle={toggleTag} />

      <Pressable
        style={[styles.save, saving && styles.saveDisabled]}
        onPress={handleSave}
        disabled={saving || saved}
      >
        {saving ? (
          <ActivityIndicator color="#1a0d08" />
        ) : (
          <Text style={styles.saveText}>{saved ? t('log.saved') : t('log.save')}</Text>
        )}
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 80, paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  title: { color: '#efeaff', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
  duration: { color: '#ffe9b8', fontSize: 20, fontWeight: '700', marginTop: 4 },
  warn: { color: '#ff7a59', fontSize: 14 },
  section: { color: '#efeaff', fontSize: 17, fontWeight: '700', marginTop: 12 },
  save: {
    marginTop: 20,
    backgroundColor: '#ff7a59',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveDisabled: { opacity: 0.6 },
  saveText: { color: '#1a0d08', fontSize: 17, fontWeight: '800' },
  error: { color: '#ff7a59', fontSize: 14, textAlign: 'center' },
});