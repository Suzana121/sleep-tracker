import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getDocsFromServer,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';

// כל הגישה למסד הנתונים נמצאת בקובץ הזה. המסכים לא מדברים עם Firestore ישירות

// users/{uid}/nights: לכל משתמשת יש "תיקייה" משלה של לילות
function nightsCollection(uid) {
  return collection(db, 'users', uid, 'nights');
}

function nightDoc(uid, nightId) {
  return doc(db, 'users', uid, 'nights', nightId);
}

// Create or replace. המזהה של הלילה הוא התאריך שלו ('2026-12-21'),
// ולכן אי אפשר שיהיו שני לילות באותו תאריך: שמירה שנייה פשוט מחליפה את הראשונה
export async function saveNight(uid, night) {
  await setDoc(nightDoc(uid, night.date), {
    ...night,
    updatedAt: serverTimestamp(),
  });

  // לילות ישנים נשמרו עם מזהה אקראי, ולפעמים כמה פעמים לאותו תאריך.
  // אחרי השמירה מוחקים אותם, כדי שיישאר רק הלילה הזה
  const sameDate = await getDocs(query(nightsCollection(uid), where('date', '==', night.date)));
  const oldCopies = sameDate.docs.filter((d) => d.id !== night.date);
  await Promise.all(oldCopies.map((d) => deleteDoc(d.ref)));

  return night.date;
}

// Read: החדש ביותר ראשון
export async function getNights(uid) {
  const q = query(nightsCollection(uid), orderBy('date', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Update
export async function updateNight(uid, nightId, changes) {
  await updateDoc(nightDoc(uid, nightId), changes);
}

// Delete
export async function deleteNight(uid, nightId) {
  await deleteDoc(nightDoc(uid, nightId));
}

const BATCH_SIZE = 500;

// Delete every night, when the account is deleted. FromServer: without a connection, getDocs would
// answer with an empty list, and it would look as if there was nothing to delete
export async function deleteAllNights(uid) {
  const { docs } = await getDocsFromServer(nightsCollection(uid));
  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    docs.slice(i, i + BATCH_SIZE).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}
