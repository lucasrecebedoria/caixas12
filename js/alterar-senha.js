import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged, updatePassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const auth = getAuth(app);
onAuthStateChanged(auth, (u)=>{ if(!u){ location.href="login.html"; }});

document.getElementById("formSenha").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const nova = document.getElementById("nova").value.trim();
  if(!nova){ return; }
  try{ await updatePassword(auth.currentUser, nova); alert("Senha atualizada."); }
  catch(e){ alert("Erro: " + e.message); }
});
