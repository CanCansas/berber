// --- TELEGRAM BİLGİLERİNİ BURAYA YAZIN ---
const TELEGRAM_BOT_TOKEN = "8957339499: AAEpb74BTmPdr3nRiNpPH
RJz3R_SSDCesQc"; 
const TELEGRAM_CHAT_ID = "1627909958"; 

let secilenHizmet = "";
let secilenTarih = "";

// Sayfa Elemanları
const butonlar = document.querySelectorAll("#hizmetler button");
const tarihKutusu = document.getElementById("tarih-secici");
const onayButonu = document.getElementById("onay-butonu");
const isimKutusu = document.getElementById("musteri-isim");
const telefonKutusu = document.getElementById("musteri-tel");

const girisFormu = document.getElementById("giris-formu");
const gizliListe = document.getElementById("gizli-liste");
const listeAlani = document.getElementById("randevu-listesi");
const girisButonu = document.getElementById("giris-butonu");
const cikisButonu = document.getElementById("cikis-butonu");
const kadiInput = document.getElementById("kullanici-adi");
const sifreInput = document.getElementById("sifre");

// Müşteri Seçim Mantığı - Telefonlarda Donma Problemi Çözüldü
butonlar.forEach(buton => {
    buton.addEventListener("click", (e) => {
        // Tüm buton stillerini sıfırla
        butonlar.forEach(b => {
            b.style.backgroundColor = "#ffffff";
            b.style.color = "#333333";
            b.style.borderColor = "#e0dcd5";
        });

        // Seçilen butonu renklendir
        const aktifButon = e.currentTarget;
        aktifButon.style.backgroundColor = "#ffcc00";
        aktifButon.style.color = "#000000";
        aktifButon.style.borderColor = "#111111";
        
        // Veriyi doğrudan HTML etiketinden çekiyoruz (Kusursuz yöntem)
        secilenHizmet = aktifButon.getAttribute("data-hizmet");
    });
});

tarihKutusu.addEventListener("change", () => {
    secilenTarih = tarihKutusu.value;
});

// Randevuyu Tamamla Butonu
onayButonu.addEventListener("click", () => {
    const isim = isimKutusu.value;
    const telefon = telefonKutusu.value;

    if (!secilenHizmet || !secilenTarih || !isim || !telefon) {
        alert("Lütfen tüm alanları doldurun ve bir hizmet seçin!");
        return;
    }

    // 1. ADIM: Randevuyu Yerel Hafızaya Kaydet (Admin paneli için)
    const yeniRandevu = {
        id: Date.now(),
        isim: isim,
        telefon: telefon,
        hizmet: secilenHizmet,
        tarih: secilenTarih
    };

    let mevcutRandevular = JSON.parse(localStorage.getItem("berber_randevulari")) || [];
    mevcutRandevular.push(yeniRandevu);
    localStorage.setItem("berber_randevulari", JSON.stringify(mevcutRandevular));

    // 2. ADIM: Telegram Botuna Anında Bildirim Gönder
    const mesajIcerigi = `🚨 YENİ RANDEVU GELDİ! 🚨\n\n👤 Müşteri: ${isim}\n📞 Telefon: ${telefon}\n💈 Hizmet: ${secilenHizmet}\n📅 Tarih: ${secilenTarih}`;

    fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: mesajIcerigi
        })
    })
    .then(res => {
        if (!res.ok) console.log("Telegram ayarlarında hata var.");
    })
    .catch(err => console.log("Bağlantı hatası:", err));

    // Ekran Temizliği ve Kullanıcı Bilgilendirme
    alert("Randevunuz başarıyla kaydedildi! Berberin cebine bildirim gönderildi. ✨");

    isimKutusu.value = "";
    telefonKutusu.value = "";
    tarihKutusu.value = "";
    secilenHizmet = "";
    
    butonlar.forEach(b => {
        b.style.backgroundColor = "#ffffff";
        b.style.color = "#333333";
        b.style.borderColor = "#e0dcd5";
    });

    if (gizliListe.style.display === "block") {
        randevulariListele();
    }
});

// BERBER PANELİ GİRİŞ MANTIĞI
girisButonu.addEventListener("click", () => {
    const kadi = kadiInput.value;
    const sifre = sifreInput.value;

    if (kadi === "admin" && sifre === "1234") {
        alert("Giriş Başarılı!");
        girisFormu.style.display = "none";
        gizliListe.style.display = "block";
        randevulariListele();
        
        kadiInput.value = "";
        sifreInput.value = "";
    } else {
        alert("Hatalı kullanıcı adı veya şifre!");
    }
});

cikisButonu.addEventListener("click", () => {
    gizliListe.style.display = "none";
    girisFormu.style.display = "block";
});

function randevulariListele() {
    let mevcutRandevular = JSON.parse(localStorage.getItem("berber_randevulari")) || [];
    
    if (mevcutRandevular.length === 0) {
        listeAlani.innerHTML = `<p style="color: #aaa; font-style: italic;">Henüz alınmış bir randevu yok.</p>`;
        return;
    }

    listeAlani.innerHTML = "";
    // En yeni randevuyu en üstte gösterir
    mevcutRandevular.reverse().forEach(randevu => {
        const randevuKutusu = document.createElement("div");
        randevuKutusu.innerHTML = `
            <strong>Müşteri:</strong> ${randevu.isim} <br>
            <strong>Telefon:</strong> ${randevu.telefon} <br>
            <strong>Hizmet:</strong> ${randevu.hizmet} <br>
            <strong>Tarih:</strong> ${randevu.tarih}
        `;
        listeAlani.appendChild(randevuKutusu);
    });
}