# سوق البلد - منصة طلبات متعددة المحلات
Vue 3 + Tailwind + Node/Express + SQL (SQLite عبر better-sqlite3).

## تشغيل
    npm run install:all
    cd server && npm run seed      # بيانات تجريبية
    # تطوير (طرفيتين):
    npm run dev:server             # http://localhost:3000
    npm run dev:client             # http://localhost:5173
    # إنتاج:
    npm run build && npm start     # كله على http://localhost:3000

حسابات تجريبية: مدير 01000000000 / admin123 ، محل 01000000001 / 123456 ، زبون 01000000003 / 123456
قبل الإنتاج: اضبط JWT_SECRET وغير كلمة سر المدير.

## المميزات
- زبون: أقسام، بحث بالمحل أو المنتج، منيو، سلة (محل واحد)، طلب كاش عند الاستلام، متابعة الحالة.
- محل: تسجيل، إدارة المنتجات، استلام الطلبات وتغيير حالتها.
- مدير: موافقة المحلات، نسبة عمولة لكل محل، إحصائيات الأرباح، إضافة أقسام.
- الأسعار بتتحسب من الداتابيز مش من العميل.

## الخطوة الجاية
إشعار واتساب للمحل عند طلب جديد، رفع صور المنتجات، دفتر الآجل، طلبات الجملة.

## Credits
Photos: Unsplash (https://unsplash.com/license) — IamCristian, Osarugue Igbinoba, Brooke Balentine, Claudio Schwarz, Bruno Delebecque, Alice Pasqual, Noelia Vega, Andy Luo, Skyler Ewing and others.
Mango juice photo: Matthias Rhomberg on Flickr (CC-BY 2.0), https://www.flickr.com/photos/33772123@N03/3444207913
Product photos (food-*.jpg): Wikimedia Commons contributors (https://commons.wikimedia.org), each under its own free license (CC BY / CC BY-SA / public domain) - see the file page of each image on Commons. These are generic representative photos, not the shops' own photos.

## Deploy (Fly.io, persistent volume)
Files: `Dockerfile`, `fly.toml`. Production mode (`NODE_ENV=production`) seeds only the admin (needs `ADMIN_PASSWORD`, optional `ADMIN_PHONE`) and the default categories, no demo accounts.
```
fly launch --no-deploy --copy-config      # choose a unique app name
fly volumes create souq_data --size 1 --region fra
fly secrets set ADMIN_PASSWORD=... JWT_SECRET=...
fly deploy --ha=false
```
Env: `DB_FILE`, `UPLOAD_DIR` (both on the volume at /data), `JWT_SECRET`, `PORT`.

### Free test hosting (Render, no card)
`render.yaml` deploys one free web service from this repo (Dockerfile). Free instances have an ephemeral disk: DB and uploads reset on restart or after 15 min idle (about 1 min cold start), and `SEED_DEMO=1` re-seeds the demo shops and demo accounts on every boot. For real use, deploy to a host with a persistent volume (see Fly.io above).

### Free test hosting without a card (Railway)
`railway.json` makes Railway build the Dockerfile. Create a project from this GitHub repo, add the variable `SEED_DEMO=1` (demo shops and accounts, data resets on restart), then Settings > Networking > Generate Domain. Free plan sleeps when idle and has a small monthly usage cap.
