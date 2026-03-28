import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 🔥 YOUR CONFIG (keep as it is)
const firebaseConfig = {
  apiKey: "AIzaSyCsGeNFEpl-piSEVsjiUFEKy_hI7nnLfbo",
  authDomain: "mdc-event.firebaseapp.com",
  projectId: "mdc-event",
  storageBucket: "mdc-event.firebasestorage.app",
  messagingSenderId: "202622541401",
  appId: "1:202622541401:web:cc70d7ae61f4ba8a861b48",
  measurementId: "G-501KDYXL0E"
};

// 🔥 Initialize Firebase
const app = initializeApp(firebaseConfig);

// 🔥 THIS WAS MISSING — FIRESTORE CONNECTION
export const db = getFirestore(app);