# Site APROCAVIP com backoffice

Site público + backoffice completo (Node.js 22, Express, SQLite). Sem base de dados externa: tudo fica numa pasta `data/`.

## Arrancar
```bash
npm install
npm start            # http://localhost:3000
```
Na primeira vez, abra **/admin** e crie a conta de administrador. O conteúdo do site atual (aprocavip.com) é carregado automaticamente.

## Variáveis de ambiente
| Variável | Para quê |
|---|---|
| `PORT` | Porta (padrão 3000) |
| `DATA_DIR` | Pasta da base de dados e dos ficheiros carregados (padrão `./data`). Em alojamento na nuvem aponte para um volume persistente, ex.: `/data` |
| `NODE_ENV=production` | Cookies só por HTTPS |
| `SESSION_SECRET` | Opcional; se vazio é gerada e guardada automaticamente |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Opcional: avisos por email dos novos pedidos |

## Publicar (ex.: Railway)
1. Criar serviço a partir deste repositório (deteta Node automaticamente, comando `npm start`).
2. Criar um volume montado em `/data` e definir `DATA_DIR=/data` e `NODE_ENV=production`.
3. Gerar domínio e, quando quiser, apontar `aprocavip.com`.
4. No painel do backoffice, carregar em **Copiar para este servidor** para trazer as imagens do site antigo.

## O que o backoffice gere
Notícias/atividades (com categorias, capa, anexos PDF, agendamento, destaque, SEO), páginas, menus (principal e rodapé, com submenus), banners, vantagens, logótipos (apoios/associados), órgãos sociais e membros, formulários (construtor de campos), pedidos recebidos (estados, notas, anexos, exportação CSV), biblioteca de ficheiros, definições do site (contactos, textos da página inicial, SEO), utilizadores (administrador/editor), registo de atividade e cópia de segurança.

Os endereços antigos (`/blog?category=…`, `/blog/…`, `/aviso-convocatoria`, `/legal/privacy`, …) redirecionam para os novos.
