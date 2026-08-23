import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from './firebase';

// Helper to log activities
export const logActivity = async (action: string, userEmail: string) => {
  try {
    await addDoc(collection(db, 'recentActivity'), {
      action,
      userEmail,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error("Failed to log activity", error);
  }
};

export const addEventDoc = async (collectionName: string, data: any, userEmail: string) => {
  const docRef = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  await logActivity(`Added new event in ${collectionName}`, userEmail);
  return docRef.id;
};

export const updateEventDoc = async (collectionName: string, id: string, data: any, userEmail: string) => {
  const docRef = doc(db, collectionName, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp()
  });
  await logActivity(`Updated event in ${collectionName}`, userEmail);
};

export const deleteEventDoc = async (collectionName: string, id: string, userEmail: string) => {
  const docRef = doc(db, collectionName, id);
  await deleteDoc(docRef);
  await logActivity(`Deleted event from ${collectionName}`, userEmail);
};

export const getRecentActivities = async (limitCount = 10) => {
  const q = query(collection(db, 'recentActivity'), orderBy('timestamp', 'desc'), limit(limitCount));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const fetchDashboardStats = async () => {
  // To keep reads low, we could fetch small counts, but for a premium feel 
  // without Cloud Functions, we'll do lightweight counts if possible.
  // In a real large-scale app, we'd use aggregate queries.
  // For now, we'll just return placeholder structures that the components will populate via snapshot size.
  return {};
};
