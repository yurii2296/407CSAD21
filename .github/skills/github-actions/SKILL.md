---
name: github-actions
description: "Застосовуй, коли потрібно створити або перевірити GitHub Actions CI workflow для JavaScript/npm проєкту на Linux, Windows і macOS."
---

# GitHub Actions CI

## Вхід

- Наявні CI-скрипти `ci.sh` і `ci.bat`.

## Вихід

Створи `.github/workflows/ci.yml` для кросплатформної перевірки проєкту. Workflow має викликати наявні `ci.sh` і `ci.bat`, а не дублювати їхню логіку.

## Вимоги до workflow

- Тригери `push` і `pull_request` лише для гілок `develop` та `master`.
- Одна job із `strategy.fail-fast: false` і matrix `os: [ubuntu-latest, windows-latest, macos-latest]`; `runs-on` має використовувати `matrix.os`.
- Кроки в такому порядку:
  1. Checkout через `actions/checkout@v4`.
  2. Налаштування Node.js через `actions/setup-node@v4` з `node-version: "20"`.
  3. Для не-Windows runner запусти лише `./ci.sh` із `shell: bash`.
  4. Для Windows runner запусти лише `ci.bat` із `shell: cmd`.
  5. Завантаж `dist/` через `actions/upload-artifact@v4`, використай унікальне ім'я `hello-${{ matrix.os }}` і `if-no-files-found: error`.
- У кожному кроці `run` має бути лише виклик відповідного CI-скрипту. Не запускай команди npm, Node.js або Jest безпосередньо з workflow.
- Не додавай облікові дані, значення доступу чи приватну конфігурацію.

Приклад workflow:

```yaml
name: CI

on:
  push:
    branches: [develop, master]
  pull_request:
    branches: [develop, master]

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"
      - name: Run CI on Unix
        if: runner.os != 'Windows'
        run: ./ci.sh
        shell: bash
      - name: Run CI on Windows
        if: runner.os == 'Windows'
        run: ci.bat
        shell: cmd
      - name: Upload build artifact
        uses: actions/upload-artifact@v4
        with:
          name: hello-${{ matrix.os }}
          path: dist/
          if-no-files-found: error
```

## Перевірки

1. Переконайся, що YAML валідний: використовуй `actionlint`, якщо він доступний, або Python з PyYAML, наприклад `python -c "import yaml; yaml.safe_load(open('.github/workflows/ci.yml', encoding='utf-8'))"`.
2. Перевір, що workflow містить усі три runner-и, `push` і `pull_request` для обох гілок, а також задані версії actions і Node.js.
3. Перевір кожен `run`: мають бути лише `./ci.sh` або `ci.bat`; переконайся, що workflow не містить заборонених слів чи приватних значень.
4. Переконайся, що artifact завантажується з `dist/`, має matrix-унікальне ім'я, а відсутній каталог вважається помилкою.

## Типова помилка

Якщо `ci.sh` не виконується через відсутню executable-позначку, виправ Git mode файлу командою `git update-index --chmod=+x ci.sh`. Якщо файл ще не відстежується, додай до індексу лише його перед цією командою; не змінюй інші файли індексу.

## Приклад

Вхід:

```text
Створи CI для develop і master з matrix Linux, Windows та macOS.
```

Очікуваний результат: створено `.github/workflows/ci.yml` з одним matrix-job на трьох runner-ах, який викликає відповідний CI-скрипт і завантажує `dist/` як artifact `hello-${{ matrix.os }}`. YAML проходить перевірку, а кроки `run` не містять команд проєкту напряму.