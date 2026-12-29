// Tambahkan di index.html tepat sebelum </body>:  <script src="beli.js"></script>
(function () {
  var API = 'https://sx-bayar.aimlocksettings.workers.dev';
  var OTOMATIS = ['SensXync', 'SensXyncManager'];
  var lama = window.order, timer;

  var qr = document.createElement('script');
  qr.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
  document.head.appendChild(qr);

  var box = document.createElement('div');
  box.className = 'ov'; box.hidden = true; box.style.zIndex = 60; box.setAttribute('data-lenis-prevent', '');
  box.innerHTML = '<div class="sh"><div class="top"><b>Pembayaran QRIS</b><button class="x" type="button">✕</button></div>' +
    '<div class="pn" style="text-align:center"><div class="big" id="qt"></div><p class="mono">Bayar tepat sampai 3 angka terakhir</p>' +
    '<div id="qq" style="background:#fff;padding:14px;width:268px;margin:auto;border-radius:12px"></div><p id="qs"></p>' +
    '<button class="btn" type="button" id="qc" hidden>Salin token</button></div></div>';
  document.body.appendChild(box);
  var $ = function (i) { return document.getElementById(i); };
  box.querySelector('.x').onclick = function () { box.hidden = true; clearTimeout(timer); };

  function simpan(o) { try { o ? localStorage.sxOrder = JSON.stringify(o) : delete localStorage.sxOrder; } catch (e) {} }
  function tampil(o) {
    box.hidden = false; clearTimeout(timer);
    $('qt').textContent = 'Rp' + o.total.toLocaleString('id-ID');
    $('qq').innerHTML = ''; $('qq').hidden = false; $('qc').hidden = true;
    new QRCode($('qq'), { text: o.qris, width: 240, height: 240, correctLevel: QRCode.CorrectLevel.M });
    $('qs').textContent = 'Menunggu pembayaran...';
    cek(o);
  }
  function cek(o) {
    fetch(API + '/status?id=' + o.id).then(function (r) { return r.json(); }).then(function (d) {
      if (d.status === 'lunas') {
        $('qq').hidden = true;
        $('qs').textContent = 'Lunas. Simpan token Anda (aktif dalam beberapa menit): ' + d.token;
        $('qs').style.userSelect = 'text';
        $('qc').hidden = false;
        $('qc').onclick = function () { navigator.clipboard.writeText(d.token).then(function () { $('qc').textContent = 'Tersalin'; }); };
        return;
      }
      if (d.status === 'kedaluwarsa' || d.status === 'tidak_ada') { simpan(null); $('qq').hidden = true; $('qs').textContent = 'Pesanan kedaluwarsa. Jangan bayar QR ini, buat pesanan baru.'; return; }
      if (d.status === 'diproses') $('qs').textContent = 'Pembayaran diterima, token sedang dibuat...';
      else if (Date.now() > o.sampai) { $('qq').hidden = true; $('qs').textContent = 'Waktu bayar habis. Jika sudah bayar, tunggu di halaman ini.'; }
      timer = setTimeout(function () { cek(o); }, 4000);
    }).catch(function () { timer = setTimeout(function () { cek(o); }, 6000); });
  }

  window.order = function () {
    var nama = P[cur].nama;
    if (OTOMATIS.indexOf(nama) < 0) return lama();
    if (!window.QRCode) return alert('Halaman belum siap, coba lagi.');
    fetch(API + '/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ produk: nama, paket: K[sel][0] }) })
      .then(function (r) { return r.json(); })
      .then(function (o) { if (o.error) return alert(o.error); simpan(o); tampil(o); })
      .catch(function () { alert('Server pembayaran tidak bisa dihubungi.'); });
  };

  // lanjutkan pesanan terakhir jika halaman dimuat ulang
  qr.onload = function () { try { if (localStorage.sxOrder) tampil(JSON.parse(localStorage.sxOrder)); } catch (e) {} };
})();
