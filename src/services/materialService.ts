import { collection, query, where, getDocs, deleteDoc, doc, getDoc, orderBy, limit, setDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { LearningMaterial } from '../types';
import { handleFirestoreError, OperationType } from '../lib/errorHandlers';

export const materialService = {
  async getMaterialsByLevel(levels: string[]) {
    const path = 'materials';
    try {
      const q = query(
        collection(db, path),
        where('classLevels', 'array-contains-any', levels)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LearningMaterial));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return []; // unreachable but for safety
    }
  },

  async getRecommendedMaterials(levels: string[], limitCount: number = 4) {
    const path = 'materials';
    try {
      // Since firestore doesn't support combined order by and array-contains-any effectively with multiple fields easily without indexes
      // and we want "top views + saves", we'll fetch all matching levels and sort in memory for more accurate recommendation logic
      // (viewCount + saveCount)
      const q = query(
        collection(db, path),
        where('classLevels', 'array-contains-any', levels)
      );
      const snapshot = await getDocs(q);
      const materials = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LearningMaterial));
      
      // Sort by combined popularity (views + saves * 2 to weigh saves more)
      return materials
        .sort((a, b) => ((b.viewCount || 0) + (b.saveCount || 0) * 2) - ((a.viewCount || 0) + (a.saveCount || 0) * 2))
        .slice(0, limitCount);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  async getAllMaterials() {
    const path = 'materials';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LearningMaterial));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  async toggleSaveMaterial(userId: string, materialId: string, isSaved: boolean) {
    const favId = `${userId}_${materialId}`;
    const path = `users/${userId}/favorites/${favId}`;
    const materialPath = `materials/${materialId}`;
    try {
      const favRef = doc(db, `users/${userId}/favorites`, favId);
      const materialRef = doc(db, 'materials', materialId);
      
      if (isSaved) {
        await deleteDoc(favRef);
        await updateDoc(materialRef, {
          saveCount: increment(-1)
        });
        return false;
      } else {
        await setDoc(favRef, {
          userId,
          materialId,
          savedAt: serverTimestamp()
        });
        await updateDoc(materialRef, {
          saveCount: increment(1)
        });
        return true;
      }
    } catch (error) {
      console.error("Error toggling save:", error);
      // If material doc update fails, it might be because it's missing saveCount field
      // We can try to handle it or just log it for now
      return isSaved;
    }
  },

  async getFavorites(userId: string) {
    const path = `users/${userId}/favorites`;
    try {
      const snapshot = await getDocs(collection(db, path));
      const materialIds = snapshot.docs.map(doc => doc.data().materialId);
      if (materialIds.length === 0) return [];

      const materials: LearningMaterial[] = [];
      for (const id of materialIds) {
        const mDoc = await getDoc(doc(db, 'materials', id));
        if (mDoc.exists()) {
          materials.push({ id: mDoc.id, ...mDoc.data() } as LearningMaterial);
        }
      }
      return materials;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  async addToHistory(userId: string, materialId: string) {
    const path = `users/${userId}/history/${materialId}`;
    const materialPath = `materials/${materialId}`;
    try {
      const histRef = doc(db, `users/${userId}/history`, materialId);
      const materialRef = doc(db, 'materials', materialId);

      await setDoc(histRef, {
        userId,
        materialId,
        viewedAt: serverTimestamp()
      });

      // Increment view count
      await updateDoc(materialRef, {
        viewCount: increment(1)
      });
    } catch (error) {
      console.error("Error adding to history:", error);
    }
  },

  async getHistory(userId: string) {
    const path = `users/${userId}/history`;
    try {
      const q = query(collection(db, path), orderBy('viewedAt', 'desc'), limit(20));
      const snapshot = await getDocs(q);
      const historyData = snapshot.docs.map(doc => doc.data());
      
      const materials: LearningMaterial[] = [];
      for (const item of historyData) {
        const mDoc = await getDoc(doc(db, 'materials', item.materialId));
        if (mDoc.exists()) {
          materials.push({ id: mDoc.id, ...mDoc.data() } as LearningMaterial);
        }
      }
      return materials;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  }
};
