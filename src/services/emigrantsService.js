import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";

const colRef = collection(db, "emigrants");

// READ (sorted by year)
export async function getEmigrants() {
  const q = query(colRef, orderBy("year", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// CREATE
export async function addEmigrant(data) {
  return await addDoc(colRef, data);
}

// UPDATE
export async function updateEmigrant(id, data) {
  const ref = doc(db, "emigrants", id);
  return await updateDoc(ref, data);
}

// DELETE
export async function deleteEmigrant(id) {
  const ref = doc(db, "emigrants", id);
  return await deleteDoc(ref);
}
