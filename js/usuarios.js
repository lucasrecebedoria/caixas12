import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, getDocs, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { emailFromMat } from "./utils.js";

const auth = getAuth(app);
const db = getFirestore(app);
let dados = [];

onAuthStateChanged(auth, async (u)=>{
  if(!u){ location.href="login.html"; return; }
  await carregar();
});

async function carregar(){
  const snap = await getDocs(collection(db,"usuarios"));
  dados = snap.docs.map(d=> d.data());
  render(dados);
}

function render(rows){
  const qNome = document.getElementById("qNome").value.toLowerCase().trim();
  const qMat = document.getElementById("qMat").value.toLowerCase().trim();
  const list = rows.filter(r => 
    (!qNome || (r.nome||'').toLowerCase().includes(qNome)) &&
    (!qMat || (r.matricula||'').toLowerCase().includes(qMat))
  ).sort((a,b)=> (a.nome||'').localeCompare(b.nome||''));
  const tbody = document.getElementById("tbody");
  tbody.innerHTML = list.map(r=>`
    <tr>
      <td>${r.nome||"-"}</td>
      <td>${r.matricula||"-"}</td>
      <td>${r.role||"user"}</td>
      <td>
        <button class="btn ghost btn-sm" data-promover='${r.uid}' data-role='${r.role||"user"}'>${(r.role||"user")==="admin"?"Remover admin":"Tornar admin"}</button>
        <button class="btn ghost btn-sm" data-reset='${r.matricula}'>Resetar senha</button>
        <button class="btn ghost btn-sm" data-excluir='${r.uid}'>Excluir perfil</button>
      </td>
    </tr>
  `).join("");
}

document.getElementById("filtrar").addEventListener("click", ()=>render(dados));
document.getElementById("limpar").addEventListener("click", ()=>{
  document.getElementById("qNome").value="";
  document.getElementById("qMat").value="";
  render(dados);
});

document.addEventListener("click", async (e)=>{
  const p = e.target.closest("[data-promover]");
  if(p){
    const uid = p.getAttribute("data-promover");
    const role = p.getAttribute("data-role")==="admin" ? "user":"admin";
    await updateDoc(doc(db,"usuarios",uid), { role });
    alert("Perfil atualizado para: " + role);
    await carregar();
  }
  const rs = e.target.closest("[data-reset]");
  if(rs){
    const mat = rs.getAttribute("data-reset");
    try{
      await sendPasswordResetEmail(auth, emailFromMat(mat));
      alert("E-mail de redefinição enviado (para matricula@movebuss.local).");
    }catch(err){ alert("Erro ao enviar reset: " + err.message); }
  }
  const ex = e.target.closest("[data-excluir]");
  if(ex){
    const uid = ex.getAttribute("data-excluir");
    if(confirm("Excluir perfil do Firestore? (Isso não remove do Auth)")){
      await deleteDoc(doc(db,"usuarios",uid));
      alert("Perfil removido. (Para remover no Auth, use Admin SDK/Cloud Functions).");
      await carregar();
    }
  }
});
