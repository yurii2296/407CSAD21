---
name: project-scaffold
description: "Застосовуй під час створення базового scaffold JavaScript-проєкту npm з назвою hello: src/hello.js, src/add.js, каталоги tests/ і docs/, та README за потреби."
---

# Scaffold JavaScript-проєкту

## Вхід

- `language`: `JavaScript`
- `project_name`: `hello`

## Вихід

- `src/hello.js` виводить `Hello, World!` і використовує функцію `add` з `src/add.js`.
- `src/add.js` експортує функцію `add(a, b)` через CommonJS: `module.exports = { add }`.
- Створені порожні каталоги `tests/` і `docs/`. Не додавай до них placeholder-файлів.
- Створений кореневий `README.md` лише тоді, коли він ще не існує. В README вкажи команду запуску `node src/hello.js`.

Приклад вмісту `src/add.js`:

```js
function add(a, b) {
  return a + b;
}

module.exports = { add };
```

Приклад вмісту `src/hello.js`:

```js
const { add } = require("./add");

console.log(add("Hello, ", "World!"));
```

## Безпечне створення файлів

1. Перевір наявні файли та каталоги перед створенням.
2. Ніколи не перезаписуй наявні файли.
3. Якщо наявний файл має очікуваний вміст, залиш його без змін. Якщо його вміст відрізняється, пропусти цей файл і повідом шлях та причину конфлікту.
4. Створюй лише відсутні файли та каталоги. Повторний запуск не має дублювати або змінювати вже створений вміст.

## Перевірки

- Переконайся, що `src/hello.js` існує.
- Наведи команду запуску `node src/hello.js`. Не стверджуй, що команда успішно виконана, якщо її не запускав.

## Приклад

Вхід:

```text
language=JavaScript
project_name=hello
```

Очікуваний результат: створена структура `src/hello.js`, `src/add.js`, порожні `tests/` і `docs/`; кореневий `README.md` створюється лише за відсутності. Запуск командою `node src/hello.js` виводить:

```text
Hello, World!
```

## Типова помилка

Файл вже існує з іншим вмістом. Не перезаписуй його: пропусти цей файл, повідом про конфлікт і познач scaffold як неповний.