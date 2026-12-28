import { getStorage } from "@firebase/storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBWIwAPFJ6e8VpFmYhtkpf-i1X1g-d_5Vw",
  authDomain: "job-prep-b231a.firebaseapp.com",
  projectId: "job-prep-b231a",
  storageBucket: "job-prep-b231a.firebasestorage.app",
  messagingSenderId: "1029264749331",
  appId: "1:1029264749331:web:659219a46403c5f2b2a0e6",
  measurementId: "G-S1ZBC62PZ7",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
// const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
