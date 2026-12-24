/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Penghitung kunjungan GoatCounter, tanpa cookie dan tanpa memuat skrip pihak ketiga.
   Dikirim sekali saat halaman dibuka, sebelum ada file yang dipilih. Isi, nama file, dan bagian ? atau # dari alamat tidak ikut. */
(function () {
  'use strict';
  const SITUS = 'xmlpph21.taxyapper.my.id';
  if (location.hostname !== SITUS) return; // salinan lokal dan pratinjau tidak dihitung
  let asal = ''; try { const u = new URL(document.referrer); if (u.hostname !== SITUS) asal = u.origin + u.pathname; } catch (e) { /* dibuka langsung */ }
  const isi = { p:SITUS + '/', t:'Generator XML Bukti Potong PPh 21', r:asal, s:screen.width, b:navigator.webdriver ? 153 : 0, rnd:Math.random().toString(36).slice(2, 7) };
  new Image().src = 'https://taxyapper.goatcounter.com/count?' + new URLSearchParams(isi);
})();
