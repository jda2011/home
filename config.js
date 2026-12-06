// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCA7s9DUTqjda7FiQ3WrhNOnmLl2nBzNYI",
    authDomain: "home-99076.firebaseapp.com",
    projectId: "home-99076",
    storageBucket: "home-99076.firebasestorage.app",
    messagingSenderId: "42823126585",
    appId: "1:42823126585:web:7f27d19ff5e326a9bf07e8",
    measurementId: "G-RXKWPB1WTZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
