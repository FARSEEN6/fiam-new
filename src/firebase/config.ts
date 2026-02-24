import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDl0aPzPj2UMmx4XZ7UHefDRj69JmBBRLY",
    authDomain: "fiamoto.firebaseapp.com",
    projectId: "fiamoto",
    storageBucket: "fiamoto.firebasestorage.app",
    messagingSenderId: "184262448030",
    appId: "1:184262448030:web:410872dc6370ee6d34bc8f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);

export default app;
