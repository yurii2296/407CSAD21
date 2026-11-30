---
name: build-and-test
description: "Застосовуй, коли потрібно налаштувати npm scripts, збірку, Jest-тести та кросплатформні CI-скрипти для наявних src/hello.js і src/add.js."
---

# Збірка та тестування

Налаштуй npm-проєкт `hello` на основі вже наявних `src/hello.js` і `src/add.js`. Спершу перевір, що обидва файли існують; якщо будь-якого бракує, зупинись і повідом про це.

## Очікуваний результат

Створи або налаштуй такі файли:

- `package.json`:
  - `name`: `hello`
  - `version`: `1.0.0`
  - `private`: `true`
  - `scripts.start`: `node src/hello.js`
  - `scripts.build`: `node scripts/build.js`
  - `scripts.test`: `jest`
  - `devDependencies.jest`: Jest як залежність розробки.
- `scripts/build.js`: Node.js-скрипт, який через `fs` створює `dist/` рекурсивно та копіює `src/hello.js` і `src/add.js` у `dist/`. Формуй шляхи через `path`, а не через платформо-залежні роздільники. Після збірки `dist/hello.js` має запускатися разом із `dist/add.js`.
- `tests/basic.test.js`: CommonJS-тест Jest, який імпортує `add` з `src/add.js` і перевіряє `BasicAddition` через `expect(add(2, 3)).toBe(5)`.
- `package-lock.json`: генеруй командою `npm install`; не створюй і не редагуй lock-файл вручну.
- `ci.sh`: Bash-скрипт із `set -euo pipefail`, який встановлює залежності, запускає `npm test` та `npm run build`. Якщо `package-lock.json` відсутній, використовуй `npm install`; інакше використовуй `npm ci`. Познач `ci.sh` виконуваним у Git індексі командою `git update-index --chmod=+x ci.sh`, не змінюючи інші файли індексу. Якщо файл ще не відстежується, додай до індексу лише `ci.sh` командою `git add -- ci.sh`, перш ніж змінювати його mode.
- `ci.bat`: Windows-скрипт з тією самою послідовністю. Кожну npm-команду викликай через `call`; після кожного такого виклику перевір `%errorlevel%` і заверши скрипт з ненульовим кодом, якщо команда впала. Використовуй `npm ci`, коли є `package-lock.json`, та `npm install`, коли його немає.

У `ci.bat` перевірку коду завершення розміщуй після відповідного виклику `call npm ...`. Скрипт має продовжувати виконання після успішного npm-виклику й негайно завершуватись з помилкою після невдалого.

Приклад структури `ci.bat`:

```bat
@echo off
if exist package-lock.json (
  call npm ci
) else (
  call npm install
)
if errorlevel 1 exit /b %errorlevel%
call npm test
if errorlevel 1 exit /b %errorlevel%
call npm run build
if errorlevel 1 exit /b %errorlevel%
```

## Ідемпотентність і конфлікти

- Перед зміною перевір вміст цільових файлів; не перезаписуй наявні файли наосліп.
- Для наявного `package.json` розбери JSON, онови потрібні ключі в об'єкті та збережи інші сумісні поля. Не додавай дублікати `name`, `version`, `private`, `scripts` чи `devDependencies`; записуй результат як валідний JSON.
- Якщо будь-який потрібний файл існує з несумісним вмістом, не затирай його. Повідом шлях і конфлікт та познач роботу неповною.
- `npm install` має генерувати або синхронізувати `package-lock.json` відповідно до `package.json`.

## Перевірки успіху

1. Переконайся, що Jest проходить і виводить успішний тест `BasicAddition`.
2. Запусти `npm run build` і переконайся, що існує `dist/hello.js`.
3. Запусти `node dist/hello.js` і перевір, що вивід — `Hello, World!`.
4. Перевір, що `ci.sh` виконується в Bash, а `ci.bat` містить `call` перед кожною npm-командою та перевіряє код завершення після неї.

Не заявляй про проходження перевірки, якщо її не запускав або результат не підтверджує успіх.

## Типові помилки

- `node` або `npm` не знайдено: зупинись, покажи помилку та повідом, що Node.js/npm мають бути встановлені й доступні через `PATH`.
- `package-lock.json` відсутній: не запускай `npm ci`; виконай `npm install`, щоб створити lock-файл, а потім продовжуй перевірки.
- У `ci.bat` пропущено `call`: додай його до кожної npm-команди. Без `call` batch-скрипт може завершитися після першої npm-команди й пропустити решту кроків.
- Якщо команда завершується помилкою, покажи її причину, зупини workflow та не позначай роботу успішною.

## Приклад

Вхід:

```text
src/hello.js та src/add.js уже існують
```

Очікуваний результат: налаштовано `package.json`, створено `scripts/build.js`, `tests/basic.test.js`, `ci.sh`, `ci.bat`, а `package-lock.json` згенеровано через `npm install`. Jest показує `BasicAddition` як успішний тест; `dist/hello.js` існує, а запуск `node dist/hello.js` виводить:

```text
Hello, World!
```