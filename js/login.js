import { app } from "./firebase-config.js";
import { getAuth, signInWithEmailAndPassword, setPersistence, browserLocalPersistence, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { emailFromMat } from "./utils.js";

const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence);
onAuthStateChanged(auth, (u)=>{ if(u){ location.href="home.html"; }});

document.getElementById("loginForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const matricula = document.getElementById("matricula").value.trim();
  const senha = document.getElementById("senha").value.trim();
  const email = emailFromMat(matricula);
  try{
    await signInWithEmailAndPassword(auth, email, senha);
    location.href="home.html";
  }catch(err){ alert("Erro ao entrar: " + err.message); }
});
