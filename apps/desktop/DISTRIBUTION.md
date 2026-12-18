# YAROVISION Reels Desktop — Посібник із розповсюдження

Як збирати, підписувати, нотаризувати та постачати десктопний застосунок для **macOS, Windows і Linux**.

Пакування виконується за допомогою `electron-builder` (конфігурація: `apps/desktop/electron-builder.yml`). Рендерер — це збірка `apps/web`, вбудована в застосунок і доступна через захищений протокол `app://`. Для нативного експорту й транскодування використовується вбудований бінарний файл `ffmpeg` для кожної платформи.

---

## 1. Команди збірки

```bash
# із директорії apps/desktop
pnpm build            # збирає рендерер (apps/web) + main/preload (tsup)
pnpm pack             # electron-builder --dir : розпакований .app, БЕЗ підпису/нотаризації (локальне тестування)
pnpm dist             # повні інсталятори (dmg/zip, nsis, AppImage/deb) З підписом і нотаризацією
```

`pnpm pack` призначена для локального smoke-тестування; вона створює застосунок з ad-hoc-підписом, який запускається лише на вашій машині. `pnpm dist` створює справжні артефакти для розповсюдження та вимагає наведених нижче облікових даних.

---

## 2. Бінарні файли ffmpeg (автоматично)

Застосунок запускає вбудований `ffmpeg` із `resources/bin/<platform>-<arch>/ffmpeg[.exe]` (резолвер: `apps/desktop/src/main/sidecar/ffmpeg-path.ts`). Бінарні файли **ігноруються Git** і завантажуються за потреби:

```bash
pnpm --filter @openreel/desktop fetch:ffmpeg          # слоти для хост-платформи
node apps/desktop/scripts/fetch-ffmpeg.mjs --all       # усі слоти
```

`fetch-ffmpeg.mjs` завантажує зафіксовані **статично злінковані** GPL-збірки (OSXExperts 7.1 із дзеркала YAROVISION Reels для Apple Silicon, реліз `b6.1.1` із `eugeneware/ffmpeg-static` для інших цільових платформ), перевіряє кожен файл за жорстко заданим SHA256, записує їх у `resources/bin/<slot>/` та оновлює `MANIFEST.json`. Скрипт інтегровано в `pnpm pack`/`pnpm dist` і релізний CI. Хост macOS завантажує **обидва** варіанти — `darwin-arm64` і `darwin-x64`, оскільки mac-раннер збирає обидві архітектури. Ці збірки лінкуються лише із системними фреймворками (VideoToolbox/AudioToolbox/AVFoundation) та містять `libx264`/`libx265`/`prores`/AAC — автономність перевірено (`otool -L` не показує `/opt/homebrew`).

**Ліцензування:** це **GPL**-збірки (x264/x265). ffmpeg викликається як окремий процес (не лінкується), тому це сумісно з GPL; додавайте атрибуцію згідно з `LICENSES/FFMPEG.md` (продуктово-юридичне рішення, яке потрібно фіналізувати).

> Вбудований у macOS ffmpeg **підписується** як частина бандла застосунку, коли налаштовано ідентифікатор Developer ID (electron-builder підписує вбудовані бінарні файли автоматично).

---

## 3. Підписання та нотаризація для macOS

**Ідентифікатор підпису (Signing identity)** — налаштований в `electron-builder.yml` як
`Developer ID Application: Augustus Otu (864H636QW4)` (Team ID **864H636QW4**),
який є у зв'язці ключів цієї машини. Для CI встановіть той самий сертифікат Developer ID
через `CSC_LINK` (base64 або шлях до `.p12`) + `CSC_KEY_PASSWORD`.

**Нотаризація** — задано `mac.notarize.teamId: 864H636QW4`; `notarytool`
встановлено (Xcode). Надайте облікові дані ОДНИМ із двох способів:

```bash
# Варіант A: збережений профіль у зв'язці ключів (найпростіше локально) — виконати один раз:
xcrun notarytool store-credentials openreel-notary \
  --apple-id "you@example.com" --team-id 864H636QW4 \
  --password "abcd-efgh-ijkl-mnop"        # пароль застосунку (appleid.apple.com)
export APPLE_KEYCHAIN_PROFILE=openreel-notary

# Варіант B: змінні середовища (CI) — Apple ID:
export APPLE_ID="you@example.com"
export APPLE_APP_SPECIFIC_PASSWORD="abcd-efgh-ijkl-mnop"
export APPLE_TEAM_ID="864H636QW4"

# Варіант B': змінні середовища (CI) — ключ App Store Connect API (рекомендовано для CI):
export APPLE_API_KEY="/path/to/AuthKey_XXXX.p8"
export APPLE_API_KEY_ID="XXXXXXXXXX"
export APPLE_API_ISSUER="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

Після цього `pnpm dist` підписує збірку за допомогою Developer ID, прикріплює (staples) тікет нотаризації та створює dmg/zip, що проходить перевірку Gatekeeper. Без облікових даних `pnpm dist` завершується помилкою на кроці нотаризації (для непідписаних локальних збірок використовуйте `pnpm pack`).

---

## 4. Підписання для Windows

Надайте сертифікат OV/EV Authenticode через змінні середовища (використовується electron-builder для інсталятора NSIS):

```bash
export CSC_LINK="/path/to/win-cert.pfx"   # або base64-кодування файлу .pfx
export CSC_KEY_PASSWORD="…"
```

У релізному CI ці значення беруться із секретів `WIN_CSC_LINK` / `WIN_CSC_KEY_PASSWORD`. (Без них інсталятор Windows буде непідписаним і викликатиме попередження SmartScreen — це прийнятно лише для внутрішнього тестування; релізний workflow усе одно його збирає.)

---

## 5. Завантаження та оновлення

Поки ми відновлюємо домен YAROVISION Reels, використовуйте [вебсайт на Cloudflare](https://open-reel.niiyeboah1996.workers.dev/) та [останній публічний десктопний реліз](https://github.com/Augani/openreel-video/releases/latest). Реліз містить DMG-образи для Apple Silicon і Intel, інсталятор Windows x64, а також пакети AppImage і Debian для Linux x64. Щоб оновитися зі старішої збірки, яка досі перевіряє попередній домен, встановіть актуальний реліз вручну один раз.

Desktop 1.2.2 і новіші версії використовують універсальний фід electron-updater за адресою `https://github.com/Augani/openreel-video/releases/latest/download`. Публікуйте маніфести платформ, ZIP-архіви оновлень для macOS і blockmap-файли разом з інсталяторами. Застосунок перевіряє наявність новішої версії під час запуску, після чого пропонує **Download** і **Restart & Install**. Перед перезапуском спрацьовує захист від втрати незбережених змін. Оновлення для macOS вимагають підписаної збірки. Внутрішні оновлення в Linux використовують AppImage.

## 6. Публікація релізу

1. Підвищте версію в `apps/desktop/package.json`, закоммітьте зміни та відправте відповідний тег `vX.Y.Z` у публічний репозиторій.
2. [Релізний workflow](../../.github/workflows/release.yml) збирає інсталятори для платформ і завантажує доступні ресурси в чернетку GitHub-релізу. Якщо налаштовано облікові дані R2, він також підтримує необов'язкове дзеркало.
3. Коли облікові дані для підпису macOS зберігаються локально, зберіть і нотаризуйте обидві архітектури Mac, а потім додайте їхні DMG-образи, ZIP-архіви оновлень, blockmap-файли та об'єднаний `latest-mac.yml` до чернетки. Перевірте проходження Gatekeeper і звірте кожен маніфест оновлень із файлами в чернетці.
4. Опублікуйте завершений реліз як останній десктопний реліз (latest). [Ендпоінт завантаження на вебсайті](https://open-reel.niiyeboah1996.workers.dev/api/downloads) зчитує публічний реліз і формує кнопки завантаження. Зберігайте окремі релізи Android і залежностей поза фідом останнього десктопного релізу.

Workflow зчитує такі необов'язкові облікові дані із секретів GitHub Actions.

| Облікові дані | Призначення |
|---|---|
| `MAC_CSC_LINK`, `MAC_CSC_KEY_PASSWORD` | Ідентифікатор підпису Apple Developer ID |
| `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | Нотаризація Apple |
| `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD` | Підпис Windows Authenticode |
| `R2_ACCOUNT_ID`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Необов'язкове дзеркало R2 та маніфест |

---

## 7. Ідентичність застосунку

- Назва продукту: **YAROVISION Reels** · appId: `video.openreel.desktop` · версія: `apps/desktop/package.json`.
- Примітка: ідентифікатор GPU-бандла, зазначений у `src/main/index.ts` (`com.openreel.video`), відрізняється від `video.openreel.desktop` — узгодьте їх, якщо потрібен єдиний ідентифікатор.

## Що ми (власник продукту) маємо надати
1. ~~Бінарні файли ffmpeg / атрибуція GPL / автооновлення~~ — **виконано** (§2, §5).
2. **Підпис macOS**: `MAC_CSC_LINK` / `MAC_CSC_KEY_PASSWORD` + `APPLE_ID` / `APPLE_APP_SPECIFIC_PASSWORD` / `APPLE_TEAM_ID` (§3, §6) — потрібно для встановлення автооновлень на macOS.
3. **Підпис Windows**: `WIN_CSC_LINK` / `WIN_CSC_KEY_PASSWORD`, або прийняти непідписану збірку для Windows (§4).
4. Заповніть реальні контакти підтримки / пропозиції вихідного коду в `LICENSES/FFMPEG.md`.
