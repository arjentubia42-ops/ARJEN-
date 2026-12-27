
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

// FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyAlbOnSSKe1lWtYHgWcOzL6zNZ_gNav_3g",
    authDomain: "tubia-a8caa.firebaseapp.com",
    projectId: "tubia-a8caa",
    storageBucket: "tubia-a8caa.firebasestorage.app",
    messagingSenderId: "295174431103",
    appId: "1:295174431103:web:d3fe90c4eed1135d177a4a"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// GOOGLE PROVIDER
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
    prompt: "select_account"
});

// REDIRECT DESTINATION
const REDIRECT_URL =
    "https://sites.google.com/view/arjentubia/home";

// HTML ELEMENTS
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
const confirmPasswordInput =
    document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");

let isSignup = true;
let isAuthenticating = false;

// FIREBASE PERSISTENCE
await setPersistence(auth, browserLocalPersistence);

// REDIRECT ONLY AFTER SUCCESSFUL AUTHENTICATION
function redirectUser() {

    message.style.color = "#55845c";
    message.textContent =
        "Welcome to ARJEN! Redirecting...";

    submitBtn.disabled = true;
    googleBtn.disabled = true;

    setTimeout(() => {
        window.location.replace(REDIRECT_URL);
    }, 1000);
}

// SWITCH FORM MODE
function setMode(signup) {

    if (isAuthenticating) return;

    isSignup = signup;

    signupTab.classList.toggle("active", signup);
    loginTab.classList.toggle("active", !signup);

    nameField.classList.toggle("hidden", !signup);
    confirmField.classList.toggle("hidden", !signup);

    nameInput.required = signup;
    confirmPasswordInput.required = signup;

    passwordInput.autocomplete = signup
        ? "new-password"
        : "current-password";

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

// TAB EVENTS
signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));

// ERROR HANDLING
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
            "Incorrect email or password.",

        "auth/popup-closed-by-user":
            "Google sign-in was cancelled.",

        "auth/popup-blocked":
            "Your browser blocked the Google popup. Allow popups and try again.",

        "auth/unauthorized-domain":
            "This domain is not authorized in Firebase.",

        "auth/account-exists-with-different-credential":
            "An account already exists with this email using another sign-in method.",

        "auth/network-request-failed":
            "Network error. Check your internet connection.",

        "auth/operation-not-allowed":
            "This sign-in method is not enabled in Firebase.",

        "auth/too-many-requests":
            "Too many attempts. Please try again later."
    };

    message.style.color = "#b34b45";

    message.textContent =
        errors[error.code] ||
        "Something went wrong. Please try again.";

    console.error("Firebase error:", error);
}

// LOADING STATE
function setLoading(loading) {

    submitBtn.disabled = loading;
    googleBtn.disabled = loading;

    signupTab.disabled = loading;
    loginTab.disabled = loading;

    submitBtn.textContent = loading
        ? "PLEASE WAIT..."
        : (isSignup ? "CREATE ACCOUNT" : "SIGN IN");

    googleBtn.innerHTML = loading
        ? "CONNECTING..."
        : '<span class="google-icon">G</span> Continue with Google';
}

// EMAIL SIGNUP AND LOGIN
authForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (isAuthenticating) return;

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    message.textContent = "";

    if (!email || !password) {
        message.style.color = "#b34b45";
        message.textContent =
            "Please complete all required fields.";
        return;
    }

    if (isSignup) {

        const name = nameInput.value.trim();

        if (!name) {
            message.style.color = "#b34b45";
            message.textContent =
                "Please enter your full name.";
            return;
        }

        if (password !== confirmPasswordInput.value) {
            message.style.color = "#b34b45";
            message.textContent =
                "Your passwords do not match.";
            return;
        }
    }

    isAuthenticating = true;
    setLoading(true);

    try {

        if (isSignup) {

            const result =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            await updateProfile(result.user, {
                displayName: nameInput.value.trim()
            });

            console.log("ARJEN account created.");

        } else {

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            console.log("ARJEN login successful.");
        }

        // ONLY SUCCESSFUL AUTHENTICATION REACHES THIS LINE
        redirectUser();

    } catch (error) {

        showError(error);

        isAuthenticating = false;
        setLoading(false);
    }
});

// GOOGLE AUTHENTICATION
googleBtn.addEventListener("click", async () => {

    if (isAuthenticating) return;

    isAuthenticating = true;
    setLoading(true);

    message.textContent = "";

    try {

        const result = await signInWithPopup(
            auth,
            googleProvider
        );

        console.log(
            "Google login successful:",
            result.user.email
        );

        // REDIRECT AFTER GOOGLE AUTHENTICATION SUCCESS
        redirectUser();

    } catch (error) {

        showError(error);

        isAuthenticating = false;
        setLoading(false);
    }
});

// INITIAL FORM
setMode(true);

console.log("ARJEN authentication ready.");
