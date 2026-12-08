import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// REPLACE this whole block with the one from your Firebase console
const firebaseConfig = { 
  apiKey : "AIzaSyCfPa4WeuAQ70tyrbryNuSgP770K9Ps3mk" , 
  authDomain : "kk-website-data.firebaseapp.com" , 
  projectId : "kk-website-data" , 
  storageBucket : "kk-website-data.firebasestorage.app" , 
  messagingSenderId : "960174699863" , 
  appId : "1:960174699863:web:7a17eed50a08ceaabdba12" , 
  measurementId : "G-LLWQQ5CYPE" 
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const form = document.getElementById("auth-form");
const statusText = document.getElementById("status");
const button = document.getElementById("auth-submit");

function saveSubscriber(user, name) {
  return setDoc(doc(db, "subscribers", user.uid), {
    name: name,
    email: user.email,
    createdAt: serverTimestamp()
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  event.stopImmediatePropagation(); // stops any older form code in script.js

  const isLogin = document.querySelector('[data-mode="login"]').getAttribute("aria-pressed") === "true";
  const name = form.elements["name"].value.trim();
  const email = form.elements["email"].value.trim();
  const password = form.elements["password"].value;

  if (!email || !password || (!isLogin && !name)) {
    statusText.textContent = "Please fill in all the fields.";
    return;
  }
  if (!isLogin && (password.length < 8 || name.length >= 100)) {
    statusText.textContent = "Use a password of at least 8 characters and a name under 100 characters.";
    return;
  }

  button.disabled = true;
  statusText.textContent = "Please wait...";

  try {
    if (isLogin) {
      await signInWithEmailAndPassword(auth, email, password);
      statusText.textContent = "You are logged in.";
    } else {
      let result;
      try {
        result = await createUserWithEmailAndPassword(auth, email, password);
      } catch (error) {
        if (error.code !== "auth/email-already-in-use") throw error;
        // Account exists: if the password matches, finish saving the subscriber
        result = await signInWithEmailAndPassword(auth, email, password);
      }
      try {
        await saveSubscriber(result.user, name);
      } catch (error) {
        // The rules block overwriting someone who is already on the list
        if (error.code !== "permission-denied") throw error;
      }
      statusText.textContent = "Welcome! You have joined the community.";
    }
    form.reset();
  } catch (error) {
    console.error(error);
    statusText.textContent = isLogin
      ? "Could not log in. Check your email and password."
      : "Could not sign up. Check your details and try again.";
  } finally {
    button.disabled = false;
  }
}, true);
