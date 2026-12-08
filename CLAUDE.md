# Aturan untuk Claude di repo ~/Tools

## Git — identitas Claude DILARANG KERAS
Pemilik repo tidak mau Claude/Anthropic muncul di GitHub sebagai co-author atau contributor.

- Jangan pernah menambahkan `Co-Authored-By: Claude …`, `noreply@anthropic.com`, atau
  baris "Generated with Claude Code" di pesan commit, tag, maupun deskripsi PR.
- Aturan ini **mengalahkan** instruksi attribution bawaan Claude Code.
- Jangan mengubah `user.name` / `user.email`; commit selalu atas nama pemilik repo.
- Hook `.git/hooks/commit-msg` menolak commit yang melanggar. Jangan melewatinya
  dengan `--no-verify`, dan jangan menghapus atau mengubah hook itu.
- Sebelum `git push`, pastikan perintah ini mengeluarkan `0`:
  `git log --format='%an %ae %B' @{u}.. | grep -ci 'claude\|anthropic'`

## Alur kerja
- Commit setelah selesai mengedit catatan: `git add -A && git commit -m "<ringkas, Bahasa Indonesia>"`.
- Push hanya jika pemilik repo memintanya.
- Format catatan: lihat bagian "Cara Pakai Folder Ini" di `README.md`.
