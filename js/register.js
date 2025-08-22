import { app } from "./firebase-config.js";
import { getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { ADMINS_MATRICULA, emailFromMat } from "./utils.js";

const auth = getAuth(app);
const db = getFirestore(app);

document.getElementById("registerForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const matricula = document.getElementById("matricula").value.trim();
  const nome = document.getElementById("nome").value.trim();
  const senha = document.getElementById("senha").value.trim();
  const email = emailFromMat(matricula);
  try{
    const cred = await createUserWithEmailAndPassword(auth, email, senha);
    const uid = cred.user.uid;
    const role = ADMINS_MATRICULA.includes(matricula) ? "admin" : "user";
    await setDoc(doc(db, "usuarios", uid), {
      uid, matricula, nome, email, role, createdAt: serverTimestamp()
    });
    alert("Cadastro realizado! Faça login.");
    location.href="login.html";
  }catch(err){ alert("Erro ao registrar: " + err.message); }
});
