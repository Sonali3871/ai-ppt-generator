// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBrslAk2bX7snHCk7KRxznjM_gbydljr3Y",
  authDomain: "mern-project-2026-ba175.firebaseapp.com",
  projectId: "mern-project-2026-ba175",
  storageBucket: "mern-project-2026-ba175.firebasestorage.app",
  messagingSenderId: "576868371979",
  appId: "1:576868371979:web:451df37dcd22b7cbee410e",
  measurementId: "G-ZEXGS2JT7J",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const firebaseDb = getFirestore(app, "(default)");

// Initialize the Gemini Developer API backend service
const ai = getAI(app, { backend: new GoogleAIBackend() });



// Create a GenerativeModel instance
export const GeminiAiModel = getGenerativeModel(ai, {
  model: "gemini-2.5-flash",
});