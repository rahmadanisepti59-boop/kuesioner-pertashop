const API_URL = "";
const responsesEl = document.getElementById("responses");
const statusEl = document.getElementById("admin-status");
let allResponses = [];

function localResponses(){return JSON.parse(localStorage.getItem("pertashop_responses")||"[]");}
function showResponses(items){
  allResponses = items;
  if(!items.length){responsesEl.innerHTML="<p>Belum ada jawaban yang tersimpan.</p>";return;}
  responsesEl.innerHTML = items.slice().reverse().map((item,idx)=>{
    const answers=item.answers||{};
    const details=Object.entries(answers).map(([k,v])=>`<p><strong>${escapeHtml(k.replaceAll("_"," "))}:</strong> ${escapeHtml(v||"-")}</p>`).join("");
    return `<article class="response-card"><h3>${escapeHtml(item.typeLabel||item.type||"Responden")} — ${escapeHtml(item.submittedAt||"")}</h3>${details}</article>`;
  }).join("");
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function refresh(){
  const local=localResponses();
  if(API_URL){
    try{
      const res=await fetch(`${API_URL}?action=list`);
      const data=await res.json();
      showResponses(data.responses||[]);
      statusEl.textContent="Menampilkan data dari Google Sheets.";
      return;
    }catch(e){statusEl.textContent="Tidak dapat mengambil data online. Menampilkan data lokal."; }
  }else{statusEl.textContent="Mode lokal: hanya jawaban pada browser ini yang terlihat.";}
  showResponses(local);
}
document.getElementById("refresh").addEventListener("click",refresh);
document.getElementById("export").addEventListener("click",()=>{
  const rows=[["jenis","waktu","pertanyaan","jawaban"]];
  allResponses.forEach(r=>Object.entries(r.answers||{}).forEach(([k,v])=>rows.push([r.typeLabel||r.type,r.submittedAt,k,v])));
  const csv=rows.map(row=>row.map(x=>`"${String(x??"").replaceAll('"','""')}"`).join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="jawaban_kuesioner_pertashop.csv";a.click();URL.revokeObjectURL(a.href);
});
document.getElementById("clear").addEventListener("click",()=>{
  if(confirm("Hapus semua jawaban lokal pada browser ini?")){localStorage.removeItem("pertashop_responses");refresh();}
});
refresh();
