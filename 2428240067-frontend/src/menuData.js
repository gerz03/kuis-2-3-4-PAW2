// Kuis 3. Saat mengedit, kategoriId berasal dari hasil populate MongoDB.
export function keForm(menu = {}) {
  return {
    nama: menu.nama ?? '',
    harga: String(menu.harga ?? ''),
    kategoriId: menu.kategoriId?._id ?? menu.kategoriId ?? '',
    alamat: { jalan: menu.alamat?.jalan ?? '', kota: menu.alamat?.kota ?? '' },
    gambar: menu.gambar ?? null,
  };
}

export function keBody(form) {
  return {
    nama: form.nama.trim(),
    harga: Number(form.harga),
    kategoriId: form.kategoriId,
    alamat: { jalan: form.alamat.jalan.trim(), kota: form.alamat.kota.trim() },
    gambar: form.gambar,
  };
}
