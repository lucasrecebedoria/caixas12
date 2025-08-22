# MoveBuss Caixas (v6)

Login por **matrícula** (internamente `matricula@movebuss.local`).  
Coleções criadas automaticamente: `usuarios`, `caixas`, `relatorios`.

## Publicação
1. Suba tudo num repositório novo.
2. Ative **GitHub Pages** (Deploy from branch, root).
3. No **Console Firebase → Firestore → Rules**, cole o conteúdo de `firestore.rules` e **Publish**.

## Admins
Matrículas: `4144`, `70029`, `6266` (ver `js/utils.js`).

## Observação
Se ver `Missing or insufficient permissions`, confira se:
- Você **publicou** as regras (`firestore.rules`).
- O documento `usuarios/{uid}` foi criado (via registro).
