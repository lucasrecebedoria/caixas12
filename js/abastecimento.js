import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, getDoc, updateDoc, query, where, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { formatBR, todayKey, money } from "./utils.js";

const auth = getAuth(app);
const db = getFirestore(app);
let perfil = null;
let caixaAtual = null;

onAuthStateChanged(auth, async (u)=>{
  if(!u){ location.href="login.html"; return; }
  const ps = await getDoc(doc(db,"usuarios",u.uid));
  if(!ps.exists()){ alert("Perfil não encontrado."); location.href="home.html"; return; }
  perfil = ps.data();

  // exige caixa aberto hoje
  const snap = await getDocs(query(collection(db,"caixas"),
    where("uid","==",u.uid), where("status","==","aberto"), where("dia","==",todayKey())
  ));
  if(snap.empty){ alert("Abra um caixa na Home para abastecer."); location.href="home.html"; return; }
  caixaAtual = { id: snap.docs[0].id, ...snap.docs[0].data() };

  document.getElementById("data").value = formatBR(new Date());
  document.getElementById("matRecebedor").value = perfil.matricula;
});

document.getElementById("bordos").addEventListener("input", ()=>{
  const n = Number(document.getElementById("bordos").value)||0;
  document.getElementById("valor").value = (n*5).toFixed(2);
});

document.getElementById("formAb").addEventListener("submit", async (e)=>{
  e.preventDefault();
  if(!caixaAtual){ alert("Abra o caixa primeiro."); return; }
  const bordos = Number(document.getElementById("bordos").value||0);
  if(bordos<=0){ alert("Informe bordos."); return; }
  const registro = {
    tipo:"abastecimento",
    caixaId: caixaAtual.id,
    uid: auth.currentUser.uid,
    dia: todayKey(),
    dataBR: document.getElementById("data").value,
    validador: document.getElementById("validador").value,
    bordos,
    valor: bordos*5,
    prefixo: "55"+ String(document.getElementById("prefixo").value).padStart(3,"0"),
    motorista: document.getElementById("matMotorista").value.trim(),
    recebedor: perfil.matricula,
    nomeRecebedor: perfil.nome,
    obs: document.getElementById("obs").value.trim(),
    createdAt: serverTimestamp(),
  };
  try{
    await addDoc(collection(db,"relatorios"), registro);
    const cxRef = doc(db,"caixas",caixaAtual.id);
    const cxSnap = await getDoc(cxRef);
    const totais = cxSnap.exists() && cxSnap.data().totais ? cxSnap.data().totais : {bruto:0,sangria:0,liquido:0};
    totais.bruto += registro.valor;
    totais.liquido = (totais.bruto||0) - (totais.sangria||0);
    await updateDoc(cxRef, { totais });
    imprimirRecibo(registro);
  }catch(e){
    console.error(e); alert("Erro ao salvar. Verifique regras Firestore.");
  }
});

document.getElementById("sangriaBtn").addEventListener("click", async ()=>{
  if(!caixaAtual){ alert("Abra o caixa primeiro."); return; }
  const valor = prompt("Valor a ser sangrado (R$):");
  if(!valor) return;
  const motivo = prompt("Motivo da sangria:");
  try{
    await addDoc(collection(db,"relatorios"), {
      tipo:"sangria", aprovado:false, caixaId:caixaAtual.id, dia: todayKey(),
      valor: Number(valor), motivo, solicitante: perfil.matricula, uid: auth.currentUser.uid, createdAt: serverTimestamp()
    });
    alert("Sangria solicitada. Aguarde aprovação do admin nos relatórios.");
  }catch(e){ console.error(e); alert("Erro ao solicitar sangria."); }
});

function imprimirRecibo(r){
  const html = `
  <div class="receipt">
    <h1>RECIBO DE PAGAMENTO MANUAL</h1>
    <hr>
    <div>Tipo de validador: ${r.validador}</div>
    <div>PREFIXO: ${r.prefixo}</div>
    <div>QUANTIDADE BORDOS: ${r.bordos}</div>
    <div>VALOR: ${money(r.valor)}</div>
    <div>MATRICULA MOTORISTA: ${r.motorista}</div>
    <div>MATRICULA RECEBEDOR: ${r.recebedor}</div>
    <br>
    <div>ASSINATURA RECEBEDOR: _____________________</div>
    <hr>
  </div>`;
  const w = window.open("","_blank","width=320,height=600");
  w.document.write(`<!doctype html><meta charset='utf-8'><style>@media print{.receipt{width:260px;font-family:monospace}}</style>${html}`);
  w.document.close(); w.focus(); w.print(); setTimeout(()=>w.close(), 500);
}
