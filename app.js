// Untuk menghubungkan Google Sheets, isi URL Web App Apps Script pada API_URL.
const API_URL = "https://script.google.com/macros/s/AKfycbym4qjYIo2iv-BaenoVgaKmolXBqx2HxZsDPgUb3jZ9rHCqNCR6KmJPW_rqaipiITnI/exec";

const surveyQuestions = {
  pelanggan: [
    {title:"A. Identitas responden", fields:[
      ["Nama (boleh inisial)","text","nama"],
      ["Pekerjaan","text","pekerjaan"],
      ["Alamat/wilayah tempat tinggal","text","alamat"],
      ["Nomor kontak (opsional)","tel","kontak"]
    ]},
    {title:"B. Layanan yang digunakan", fields:[
      ["Layanan apa yang sedang/pernah Anda gunakan di Pertashop?","textarea","layanan"],
      ["Sudah berapa lama Anda menggunakan layanan tersebut?","text","lama_layanan"]
    ]},
    {title:"C. Pengetahuan tentang tata cara pelayanan", fields:[
      ["Apakah Anda mengetahui tata cara pelayanan/pembelian BBM di Pertashop?","select","tahu_prosedur",["Ya","Tidak","Kurang mengetahui"]],
      ["Jika ya, dari mana Anda mengetahui tata cara tersebut?","textarea","sumber_info"]
    ]},
    {title:"D. Kesulitan mendapatkan layanan", fields:[
      ["Apakah Anda pernah mengalami kesulitan saat mendapatkan layanan di Pertashop?","select","kesulitan",["Pernah","Tidak pernah"]],
      ["Jika pernah, kesulitan apa yang dialami dan bagaimana solusinya?","textarea","detail_kesulitan"]
    ]},
    {title:"E. Waktu pelayanan", fields:[
      ["Berapa lama waktu yang dibutuhkan dari awal hingga selesai dilayani?","text","waktu_layanan"]
    ]},
    {title:"F. Sikap petugas", fields:[
      ["Bagaimana sikap petugas saat melayani Anda?","textarea","sikap_petugas"]
    ]},
    {title:"G. Biaya pelayanan", fields:[
      ["Apakah biaya/harga yang dibayarkan sesuai dengan informasi atau harga resmi yang berlaku?","select","biaya_resmi",["Ya","Tidak","Tidak tahu"]],
      ["Apakah Anda pernah diminta atau memberi uang tambahan untuk mempercepat pelayanan?","select","uang_tambahan",["Pernah","Tidak pernah"]],
      ["Jika pernah, jelaskan secara singkat (opsional).","textarea","detail_uang"]
    ]},
    {title:"H. Hubungan dengan petugas", fields:[
      ["Apakah Anda memiliki kenalan/saudara yang bekerja di Pertashop sehingga memudahkan proses pelayanan?","select","kenalan",["Ya","Tidak"]],
      ["Jika ya, apakah hal tersebut memengaruhi pelayanan yang diterima?","textarea","detail_kenalan"]
    ]},
    {title:"I. Keberatan atau pengaduan", fields:[
      ["Pernahkah Anda mengajukan keberatan/protes atau menyampaikan keluhan tentang pelayanan?","select","pengaduan",["Pernah","Tidak pernah"]],
      ["Jika pernah, kepada siapa disampaikan dan bagaimana tanggapan petugas?","textarea","detail_pengaduan"]
    ]},
    {title:"J. Tingkat kepuasan", fields:[
      ["Bagaimana tingkat kepuasan Anda terhadap pelayanan Pertashop?","select","kepuasan",["Sangat puas","Puas","Cukup puas","Tidak puas","Sangat tidak puas"]],
      ["Apakah pelayanan sudah memenuhi harapan Anda? Jelaskan.","textarea","harapan"]
    ]},
    {title:"K. Saran dan masukan", fields:[
      ["Apa saran/masukan Anda untuk perbaikan pelayanan Pertashop?","textarea","saran"]
    ]},
    {title:"L. Pertanyaan lain", fields:[
      ["Apakah ada hal lain yang ingin Anda sampaikan terkait pelayanan Pertashop?","textarea","tambahan"]
    ]}
  ],
  petugas: [
    {title:"1. Identitas petugas",fields:[
      ["Nama (boleh inisial)","text","nama"],
      ["Jabatan","text","jabatan"],
      ["Nomor kontak (opsional)","tel","kontak"]
    ]},
    {title:"2. Tugas rutin dan tata cara",fields:[
      ["Apa saja tugas rutin Anda sebagai petugas/operator Pertashop?","textarea","tugas"],
      ["Bagaimana tata cara/prosedur Anda melaksanakan tugas dan melayani pelanggan?","textarea","prosedur"]
    ]},
    {title:"3. Lama bertugas",fields:[
      ["Sudah berapa lama Anda bertugas di bagian layanan Pertashop ini?","text","lama_bertugas"]
    ]},
    {title:"4. Pengalaman selama bertugas",fields:[
      ["Apa pengalaman suka dan duka selama melaksanakan tugas di Pertashop?","textarea","pengalaman"]
    ]},
    {title:"5. Tantangan atau hambatan",fields:[
      ["Apa tantangan atau hambatan yang dihadapi dalam melaksanakan tugas?","textarea","hambatan"]
    ]},
    {title:"6. Menangani keluhan pelanggan",fields:[
      ["Apa yang Anda lakukan jika ada masyarakat/pelanggan yang komplain atau mengeluh?","textarea","penanganan_komplain"]
    ]},
    {title:"7. Ucapan atau pemberian terima kasih",fields:[
      ["Apakah pernah menerima ucapan atau pemberian tanda terima kasih dari masyarakat yang dilayani?","select","pemberian",["Pernah","Tidak pernah"]],
      ["Jika pernah, dalam bentuk apa?","textarea","bentuk_pemberian"]
    ]},
    {title:"8. Pengawasan pekerjaan",fields:[
      ["Siapa yang mengontrol/mengawasi pekerjaan Anda?","text","pengawas"],
      ["Bagaimana mekanisme pengawasan atau evaluasi pekerjaan dilakukan?","textarea","mekanisme_pengawasan"]
    ]},
    {title:"9. Pertanyaan lain",fields:[
      ["Apakah ada hal lain yang ingin Anda sampaikan terkait tugas dan pelayanan di Pertashop?","textarea","tambahan"]
    ]}
  ]
};

const home = document.getElementById("home");
const formSection = document.getElementById("form-section");
const questionsEl = document.getElementById("questions");
const form = document.getElementById("survey-form");
let activeType = "";

function makeField(field, index) {
  const [label, type, name, options] = field;
  const id = `${name}_${index}`;
  let control = "";
  if (type === "select") {
    control = `<select id="${id}" name="${name}"><option value="">-- Pilih jawaban --</option>${options.map(x=>`<option>${x}</option>`).join("")}</select>`;
  } else if (type === "textarea") {
    control = `<textarea id="${id}" name="${name}" placeholder="Tulis jawaban Anda..."></textarea>`;
  } else {
    control = `<input id="${id}" name="${name}" type="${type}" ${name==="kontak"?"autocomplete=tel":""}>`;
  }
  return `<div class="question"><label for="${id}">${label}</label>${control}</div>`;
}

function openForm(type) {
  activeType = type;
  home.classList.add("hidden");
  formSection.classList.remove("hidden");
  document.getElementById("form-title").textContent = type === "pelanggan" ? "Kuesioner Pelanggan Pertashop" : "Kuesioner Petugas Pertashop";
  document.getElementById("form-description").textContent = type === "pelanggan" ? "Mohon jawab berdasarkan pengalaman Anda menggunakan layanan Pertashop." : "Mohon jawab berdasarkan pengalaman Anda bertugas di Pertashop.";
  questionsEl.innerHTML = surveyQuestions[type].map((section, i) => `<section><h3>${section.title}</h3>${section.fields.map((f,j)=>makeField(f,`${i}_${j}`)).join("")}</section>`).join("");
  document.getElementById("form-message").textContent = "";
  window.scrollTo(0,0);
}
document.querySelectorAll("[data-open]").forEach(btn => btn.addEventListener("click",()=>openForm(btn.dataset.open)));
document.getElementById("back-home").addEventListener("click",()=>{formSection.classList.add("hidden");home.classList.remove("hidden");window.scrollTo(0,0);});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const response = {type:activeType, typeLabel:activeType==="pelanggan"?"Pelanggan":"Petugas", submittedAt:new Date().toISOString(), answers:data};
  const saved = JSON.parse(localStorage.getItem("pertashop_responses") || "[]");
  saved.push(response);
  localStorage.setItem("pertashop_responses", JSON.stringify(saved));
  const message = document.getElementById("form-message");
  if (API_URL) {
    try {
      await fetch(API_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(response)});
      message.textContent = "Jawaban tersimpan di perangkat ini dan permintaan pengiriman ke Google Sheets sudah dikirim. Periksa halaman admin setelah konfigurasi selesai.";
    } catch (e) {
      message.textContent = "Jawaban tersimpan di perangkat ini, tetapi pengiriman online gagal. Silakan coba lagi nanti.";
    }
  } else {
    message.textContent = "Jawaban tersimpan di perangkat ini untuk uji coba. Agar terkumpul dari HP/perangkat lain, hubungkan Google Sheets sesuai panduan.";
  }
  form.reset();
  window.scrollTo(0,0);
});
