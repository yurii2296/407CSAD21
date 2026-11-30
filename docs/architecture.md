# Архітектура агента Build Engineer

## 1. Які проблеми вирішує агент

Агент `build-engineer` автоматизує підготовку невеликого JavaScript/npm-проєкту Hello World: від базових файлів застосунку до збірки, Jest-тесту та CI на Windows, Linux і macOS. Він розділяє ці завдання на повторно використовувані skills і prompts, перевіряє результати між етапами та повідомляє про конфлікти замість непомітного перезапису наявних файлів.

У гілці `develop` зберігаються визначення агента та його інструкції. Вихідний код проєкту створюється окремо під час виконання відповідних команд.

## 2. Skills та їхня відповідальність

- `project-scaffold` — створює базовий scaffold `hello`: `src/hello.js`, `src/add.js`, порожні каталоги `tests/` і `docs/`, а також README, якщо його ще немає.
- `build-and-test` — налаштовує `package.json` і lock-файл, npm scripts, збірку у `dist/`, Jest-тест та кросплатформні скрипти `ci.sh` і `ci.bat`.
- `github-actions` — описує workflow GitHub Actions із matrix для Windows, Linux і macOS, який запускає відповідний CI-скрипт і завантажує артефакт збірки.

## 3. Commands для користувача

- `/git-init` — перевіряє Git-репозиторій, створює або доповнює `.gitignore` потрібними правилами та показує `git status`.
- `/create-project` — виконує skill `project-scaffold` для створення `src/hello.js` і `src/add.js`.
- `/create-build` — виконує skill `build-and-test` для налаштування npm, збірки, Jest і CI-скриптів.
- `/create-actions` — виконує skill `github-actions` для створення `.github/workflows/ci.yml`.
- `/check` — у режимі лише читання перевіряє структуру, збірку, тести, Git-ігнорування й workflow та повертає `PASSED` або `FAILED`.
- `/init` — послідовно виконує всі п'ять етапів і припиняє роботу на першій помилці.

## 4. Потік даних між етапами

```text
project_name=hello
        |
        v
src/hello.js + src/add.js
        |
        v
package.json + scripts/build.js
        |
        v
dist/hello.js + dist/add.js
        |
        v
ci.sh / ci.bat
        |
        v
.github/workflows/ci.yml
```

Параметр `project_name` визначає назву scaffold. `project-scaffold` генерує початкові файли у `src/`. `build-and-test` додає npm-конфігурацію та скрипт збірки, що копіює файли `src/` до `dist/`; Jest перевіряє функцію додавання. Скрипти `ci.sh` і `ci.bat` встановлюють залежності, запускають тести та збірку для відповідних shell-середовищ. Нарешті workflow вибирає runner через matrix, викликає відповідний CI-скрипт і завантажує `dist/` як artifact. Workflow не дублює npm-команди з CI-скриптів.

## 5. Обробка помилок в оркестраторі `init`

`/init` читає та виконує послідовно prompts `git-init`, `create-project`, `create-build`, `create-actions` і `check`. Після кожного кроку він перевіряє очікуваний результат і фіксує фактично створені або змінені файли. Якщо крок або його перевірка завершується помилкою, оркестратор зупиняється, називає крок і причину, пояснює, що виправити, та не запускає наступні кроки. Загальний успіх дозволений лише тоді, коли фінальний `/check` повернув `PASSED`.

## 6. Відповідність файлів їхнім ролям

| Роль | Розташування | Призначення |
|---|---|---|
| Custom agent | `.github/agents/` | Визначення ролі `build-engineer`, її інструментів і правил роботи. |
| Skills | `.github/skills/` | Спеціалізовані інструкції для scaffold, збірки/тестів і GitHub Actions. |
| Commands (prompt files) | `.github/prompts/` | Виконувані користувачем prompts для окремих етапів і оркестрації. |

## 7. Формат VS Code Copilot

Проєкт використовує формат VS Code Copilot: custom agents (`.agent.md`), prompt files (`.prompt.md`) і agent skills (`SKILL.md`) у каталозі `.github/`.