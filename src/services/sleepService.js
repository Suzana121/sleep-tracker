import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import "firebase/firestore"

// כל הגישה למסד הנתונים נמצאת בקובץ הזה. המסכים לא מדברים עם Firestore ישירות

// users/{uid}/nights: לכל משתמשת יש "תיקייה" משלה של לילות
function nightsCollection(uid) {
  return collection(db, 'users', uid, 'nights');
}

function nightDoc(uid, nightId) {
  return doc(db, 'users', uid, 'nights', nightId);
}

// Create
export async function addNight(uid, night) {
  const ref = await addDoc(nightsCollection(uid), {
    ...night,
    createdAt: serverTimestamp(),
  });
  return ref.id;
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