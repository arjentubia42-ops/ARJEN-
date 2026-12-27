
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    updateProfile,
    setPersistence,
    browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


// ==================================
// FIREBASE CONFIGURATION
// ==================================

const firebaseConfig = {
    apiKey: "AIzaSyAlbOnSSKe1lWtYHgWcOzL6zNZ_gNav_3g",
    authDomain: "tubia-a8caa.firebaseapp.com",
    projectId: "tubia-a8caa",
    storageBucket: "tubia-a8caa.firebasestorage.app",
    messagingSenderId: "295174431103",
    appId: "1:295174431103:web:d3fe90c4eed1135d177a4a"
};


// ==================================
// INITIALIZE FIREBASE
// ==================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
    prompt: "select_account"
});


// ==================================
// REDIRECT DESTINATION
// CHANGE THIS TO YOUR WEBSITE URL
// ==================================

const REDIRECT_URL = "https://your-website.com/";


// ==================================
// HTML ELEMENTS
// ==================================

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");

let isSignup = true;


// ==================================
// AUTHENTICATION PERSISTENCE
// ==================================

await setPersistence(auth, browserLocalPersistence);


// ==================================
// SWITCH SIGN UP / SIGN IN
// ==================================

function setMode(signup) {

    isSignup = signup;

    signupTab.classList.toggle("active", signup);
    loginTab.classList.toggle("active", !signup);

    nameField.classList.toggle("hidden", !signup);
    confirmField.classList.toggle("hidden", !signup);

    nameInput.required = signup;
    confirmPasswordInput.required = signup;

    formTitle.textContent = signup
        ? "Create Account"
        : "Welcome Back";

    formSubtitle.textContent = signup
        ? "Join us and discover something beautiful."
        : "Sign in to continue your journey.";

    submitBtn.textContent = signup
        ? "CREATE ACCOUNT"
        : "SIGN IN";

    message.textContent = "";

    passwordInput.value = "";
    confirmPasswordInput.value = "";
}

signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));


// ==================================
// ERROR MESSAGES
// ==================================

function showError(error) {

    const errors = {
        "auth/email-already-in-use":
            "This email already has an account. Please sign in.",

        "auth/invalid-email":
            "Please enter a valid email address.",

        "auth/weak-password":
            "Your password must contain at least 6 characters.",

        "auth/user-not-found":
            "No account found. Please sign up first.",

        "auth/wrong-password":
            "Incorrect password. Please try again.",

        "auth/invalid-credential":
            "Invalid email or password.",

        "auth/popup-closed-by-user":
            "Google sign-in was cancelled.",

        "auth/popup-blocked":
            "Your browser blocked the Google popup. Please allow popups.",

        "auth/network-request-failed":
            "Network error. Please check your internet connection.",

        "auth/unauthorized-domain":
            "This website domain is not authorized in Firebase."
    };

    message.style.color = "#b34b45";

    message.textContent =
        errors[error.code] ||
        error.message ||
        "Something went wrong. Please try again.";
}


// ==================================
// LOADING STATE
// ==================================

function setLoading(loading, originalText) {

    submitBtn.disabled = loading;
    googleBtn.disabled = loading;

    submitBtn.textContent = loading
        ? "PLEASE WAIT..."
        : originalText;
}


// ==================================
// EMAIL SIGN UP / LOGIN
// ==================================

authForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    const originalText = isSignup
        ? "CREATE ACCOUNT"
        : "SIGN IN";

    message.textContent = "";

    if (isSignup) {

        const name = nameInput.value.trim();
        const confirmPassword = confirmPasswordInput.value;

        if (!name) {
            message.textContent = "Please enter your full name.";
            message.style.color = "#b34b45";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            message.style.color = "#b34b45";
            return;
        }

    }

    try {

        setLoading(true, originalText);

        if (isSignup) {

            // CREATE NEW ACCOUNT

            const result = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            await updateProfile(result.user, {
                displayName: nameInput.value.trim()
            });

        } else {

            // LOGIN EXISTING ACCOUNT

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

        }

        message.style.color = "#55845c";
        message.textContent = "Success! Redirecting...";

        window.location.replace(REDIRECT_URL);

    } catch (error) {

        showError(error);

        setLoading(false, originalText);

    }

});


// ==================================
// GOOGLE SIGN UP / LOGIN
// ==================================

googleBtn.addEventListener("click", async () => {

    message.textContent = "";

    googleBtn.disabled = true;
    submitBtn.disabled = true;

    googleBtn.textContent = "Connecting to Google...";

    try {

        const result = await signInWithPopup(
            auth,
            googleProvider
        );

        message.style.color = "#55845c";
        message.textContent = "Google authentication successful! Redirecting...";

        window.location.replace(REDIRECT_URL);

    } catch (error) {

        showError(error);

        googleBtn.disabled = false;
        submitBtn.disabled = false;

        googleBtn.innerHTML =
            '<span class="google-icon">G</span> Continue with Google';

    }

});


// ==================================
// CHECK EXISTING AUTHENTICATION
// ==================================

if (auth.currentUser) {

    window.location.replace(REDIRECT_URL);

}
