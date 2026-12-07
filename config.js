// Firebase SDK 불러오기
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, collection, getDocs, addDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// 회원님 전용 파이어베이스 설정
const firebaseConfig = {
  apiKey: "AIzaSyCA7s9DUTqjda7FiQ3WrhNOnmLl2nBzNYI",
  authDomain: "home-99076.firebaseapp.com",
  projectId: "home-99076",
  storageBucket: "home-99076.firebasestorage.app",
  messagingSenderId: "42823126585",
  appId: "1:42823126585:web:7f27d19ff5e326a9bf07e8",
  measurementId: "G-RXKWPB1WTZ"
};

// 파이어베이스 초기화
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// app.js에서 쓸 수 있도록 window 전역 객체에 등록
window.firebaseAuth = auth;
window.firebaseDb = db;
window.createUserWithEmailAndPassword = createUserWithEmailAndPassword;
window.signInWithEmailAndPassword = signInWithEmailAndPassword;
window.signOut = signOut;
window.onAuthStateChanged = onAuthStateChanged;
window.collection = collection;
window.getDocs = getDocs;
window.addDoc = addDoc;
