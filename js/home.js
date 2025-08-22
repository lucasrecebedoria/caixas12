import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, getDoc, updateDoc, query, where, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { ADMINS_MATRICULA, formatBR, todayKey } from "./utils.js";

const auth = getAuth(app);
const db = getFirestore(app);

let perfil = null;
let caixaAtual = null;

onAuthStateChanged(auth, async (u)=>{
  if(!u){ location.href="login.html"; return; }
  const ps = await getDoc(doc(db,"usuarios",u.uid));
  if(!ps.exists()){ alert("Perfil não encontrado no Firestore. Registre-se novamente."); await signOut(auth); return; }
  perfil = ps.data();
  const isAdmin = (perfil.role === "admin") || ADMINS_MATRICULA.includes(perfil.matricula);

  const badge = document.getElementById("userBadge");
  badge.textContent = `${perfil.nome} (${perfil.matricula})${isAdmin?" • ADMIN":""}`;
  badge.className = `badge ${isAdmin?"gold":"green"}`;
  document.getElementById("usersLink").classList.toggle("hidden", !isAdmin);

  document.getElementById("hoje").textContent = formatBR(new Date());
  await carregarCaixaAberto(u.uid);
});

async function carregarCaixaAberto(uid){
  const snap = await getDocs(query(collection(db,"caixas"),
    where("uid","==",uid), where("status","==","aberto"), where("dia","==",todayKey())
  ));
  caixaAtual = snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
  atualizarUI();
}
function atualizarUI(){
  document.getElementById("situacao").textContent = caixaAtual? "Aberto":"Fechado";
  document.getElementById("caixaId").textContent = caixaAtual? caixaAtual.id : "—";
  document.getElementById("goAbastecer").classList.toggle("hidden", !caixaAtual);
}

document.getElementById("abrirCaixa").addEventListener("click", async ()=>{
  if(caixaAtual){ alert("Já há um caixa aberto hoje."); return; }
  if(!perfil){ alert("Perfil não carregado."); return; }
  const u = auth.currentUser;
  try{
    const docRef = await addDoc(collection(db,"caixas"), {
      uid: u.uid, matricula: perfil.matricula, nome: perfil.nome,
      abertura: serverTimestamp(), dia: todayKey(), status:"aberto",
      totais:{bruto:0,sangria:0,liquido:0}
    });
    caixaAtual = { id:docRef.id };
    atualizarUI();
    alert("Caixa aberto.");
  }catch(e){
    console.error(e); alert("Permissões insuficientes ao criar caixa. Verifique regras Firestore.");
  }
});
document.getElementById("fecharCaixa").addEventListener("click", async ()=>{
  if(!caixaAtual){ alert("Nenhum caixa aberto."); return; }
  try{
    await updateDoc(doc(db,"caixas",caixaAtual.id), { status:"fechado", fechamento: serverTimestamp() });
    caixaAtual = null; atualizarUI(); alert("Caixa fechado.");
  }catch(e){ console.error(e); alert("Erro ao fechar caixa."); }
});

document.getElementById("logoutBtn").addEventListener("click", async ()=>{
  await signOut(auth); location.href="login.html";
});
