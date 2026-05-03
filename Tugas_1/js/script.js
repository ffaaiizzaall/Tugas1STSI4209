// Fungsi Login
document.addEventListener('DOMContentLoaded', function() {
    
    const loginForm = document.getElementById('loginForm');
    const emailField = document.getElementById('email');
    const passwordField = document.getElementById('password');

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const emailInput = emailField.value;
            const passInput = passwordField.value;
            const user = dataPengguna.find(u => u.email === emailInput && u.password === passInput);

            if (user) {
                localStorage.setItem('userSession', JSON.stringify(user));
                
                window.location.href = "dashboard.html";
            } else {
                alert("Email atau password yang Anda masukkan salah!");
                passwordField.value = "";
                passwordField.focus();
            }
        });
    }
});


//Dashboard Utama
 const userSession = JSON.parse(localStorage.getItem('userSession'));
    const userName = userSession ? userSession.nama : "Mahasiswa";

    function updateDashboard() {
        const now = new Date();
        const hr = now.getHours();
        
        const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        document.getElementById('current-time').innerHTML = `<i class="bi bi-clock me-2"></i> ${timeStr} WIB`;

        let greet = "Selamat Malam";
        if (hr >= 5 && hr < 11) greet = "Selamat Pagi";
        else if (hr >= 11 && hr < 15) greet = "Selamat Siang";
        else if (hr >= 15 && hr < 18) greet = "Selamat Sore";
        
        document.getElementById('greeting-msg').innerText = `${greet}, ${userName}!`;
    }

    function loadStats() {
        document.getElementById('total-barang').innerText = dataBahanAjar.length;
        
        const sumStok = dataBahanAjar.reduce((acc, curr) => acc + curr.stok, 0);
        document.getElementById('total-stok').innerText = sumStok.toLocaleString('id-ID');
    }

    setInterval(updateDashboard, 1000);
    updateDashboard();
    loadStats();

    function cariPengiriman() {
        const noDO = document.getElementById('inputDO').value;
        const display = document.getElementById('hasilTracking');
        
        const data = dataTracking[noDO];

        if (data) {
            display.style.display = 'block';
            
            document.getElementById('resNama').innerText = userName;
            document.getElementById('resEkspedisi').innerText = data.ekspedisi;
            document.getElementById('resStatus').innerText = data.status;

            const prog = document.getElementById('progBar');
            if(data.status === "Selesai") {
                prog.style.width = "100%";
                prog.className = "progress-bar bg-success";
            } else if(data.status === "Dalam Perjalanan") {
                prog.style.width = "65%";
                prog.className = "progress-bar bg-primary progress-bar-striped progress-bar-animated";
            } else {
                prog.style.width = "30%";
                prog.className = "progress-bar bg-warning";
            }

            const logContainer = document.getElementById('resLog');
            logContainer.innerHTML = "";
            data.perjalanan.forEach(item => {
                const li = document.createElement('li');
                li.innerHTML = `<i class="bi bi-clock me-2 text-primary"></i> <b>${item.waktu}</b> - ${item.keterangan}`;
                logContainer.appendChild(li);
            });

        } else {
            alert("Nomor DO tidak ditemukan!");
            display.style.display = 'none';
        }
    }


// MODUL TRACKING PENGIRIMAN
function lacakPaket() {
    const inputDO = document.getElementById('inputDO');
    const resultArea = document.getElementById('resultArea');
    const noDO = inputDO.value.trim();
    const data = dataTracking[noDO];

    if (data) {
        resultArea.style.display = 'block';
        
        document.getElementById('resNama').innerText = data.nama; 
        document.getElementById('resNoDO').innerText = data.nomorDO;
        document.getElementById('resEkspedisi').innerText = data.ekspedisi;
        document.getElementById('resStatus').innerText = data.status;

        const list = document.getElementById('timelineList');
        list.innerHTML = "";
        
        data.perjalanan.forEach((step, index) => {
            const item = document.createElement('div');
            
            const isActive = index === 0 ? 'active-step' : '';
            const iconClass = index === 0 ? 'bi-check-lg' : 'bi-circle-fill';
            
            item.className = `timeline-item ${isActive}`;
            item.style.animationDelay = `${index * 0.1}s`;
            
            item.innerHTML = `
                <div class="timeline-icon">
                    <i class="bi ${iconClass}" style="font-size: 0.8rem;"></i>
                </div>
                <div class="timeline-content">
                    <h6 class="fw-bold mb-1">${step.keterangan}</h6>
                    <p class="text-muted small mb-0">${step.waktu}</p>
                </div>`;
            
            list.appendChild(item);
        });
    } else {
        alert("Nomor DO: " + noDO + " tidak ditemukan dalam sistem.");
        resultArea.style.display = 'none';
    }
}

// Penambahan Stok Buku
function loadDataAwal() {
    const tbody = document.getElementById('bodyStok');
    if (!tbody) return; 

    tbody.innerHTML = ""; 

    let dataTampil = JSON.parse(localStorage.getItem('dataInventaris'));

    if (!dataTampil) {
        dataTampil = typeof dataBahanAjar !== 'undefined' ? dataBahanAjar : [];
        localStorage.setItem('dataInventaris', JSON.stringify(dataTampil));
    }

    dataTampil.forEach((item, index) => {
        appendTableRow(item.cover, item.kodeBarang, item.namaBarang, item.edisi, item.kodeLokasi, item.stok, index);
    });
}

function appendTableRow(cover, kode, nama, edisi, lokasi, stok, index) {
    const tbody = document.getElementById('bodyStok');
    const row = document.createElement('tr'); 
    
    const imgSrc = cover || 'https://via.placeholder.com/150x200?text=BMP';

    row.innerHTML = `
        <td class="ps-3"><img src="${imgSrc}" class="img-cover" alt="cover"></td>
        <td><span class="fw-bold text-dark">${kode}</span></td>
        <td>${nama}</td>
        <td><span class="badge rounded-pill bg-light text-dark border">Edisi ${edisi}</span></td>
        <td><span class="text-muted small">${lokasi}</span></td>
        <td><span class="fw-bold ${stok < 50 ? 'text-danger' : 'text-primary'}">${stok}</span></td>
        <td class="text-center">
            <button class="btn btn-sm btn-light rounded-circle shadow-sm" onclick="hapusBaris(${index})">
                <i class="bi bi-trash3 text-danger"></i>
            </button>
        </td>
    `;
    tbody.appendChild(row);
}


function tambahStokDOM() {
    const kode = document.getElementById('inKode').value;
    const nama = document.getElementById('inNama').value;
    const lokasi = document.getElementById('inLokasi').value;
    const edisi = document.getElementById('inEdisi').value;
    const stok = document.getElementById('inStok').value;
    const fileInput = document.getElementById('inCover'); 

    if(!kode || !nama) {
        alert("Harap isi Kode dan Nama Barang!");
        return;
    }

    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();

        reader.onload = function(e) {
            const base64Image = e.target.result;
            simpanKeLocalStorage(kode, nama, lokasi, edisi, stok, base64Image);
        };

        reader.readAsDataURL(fileInput.files[0]);
    } else {
        simpanKeLocalStorage(kode, nama, lokasi, edisi, stok, '');
    }
}

function simpanKeLocalStorage(kode, nama, lokasi, edisi, stok, coverData) {
    let dataTampil = JSON.parse(localStorage.getItem('dataInventaris')) || [];
    
    dataTampil.push({
        cover: coverData,
        kodeBarang: kode,
        namaBarang: nama,
        edisi: edisi,
        kodeLokasi: lokasi,
        stok: parseInt(stok)
    });

    localStorage.setItem('dataInventaris', JSON.stringify(dataTampil));
    loadDataAwal();

    document.getElementById('formStok').reset();
    bootstrap.Modal.getInstance(document.getElementById('modalTambahStok')).hide();
}

function hapusStok(index) {
    if(confirm("Apakah Anda yakin ingin menghapus data ini?")) {
        let dataTampil = JSON.parse(localStorage.getItem('dataInventaris'));
        dataTampil.splice(index, 1); 
        localStorage.setItem('dataInventaris', JSON.stringify(dataTampil));
        
        loadDataAwal();
    }
}

document.addEventListener('DOMContentLoaded', loadDataAwal);