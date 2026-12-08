# Внесок у розвиток OpenReel

Дякуємо за ваш інтерес до розвитку OpenReel! Цей документ містить рекомендації та інструкції щодо участі в розробці проєкту.

## Зміст
- [Кодекс поведінки](#кодекс-поведінки)
- [Початок роботи](#початок-роботи)
- [Налаштування середовища розробки](#налаштування-середовища-розробки)
- [Структура проєкту](#структура-проєкту)
- [Стандарти кодування](#стандарти-кодування)
- [Внесення змін](#внесення-змін)
- [Тестування](#тестування)
- [Подання змін](#подання-змін)

## Кодекс поведінки

Будьте шанобливими, конструктивними та професійними. Ми разом створюємо щось чудове!

## Початок роботи

### Передумови
- Node.js 18 або новішої версії
- `pnpm` (рекомендовано) або `npm`
- Git
- Сучасний браузер із підтримкою WebCodecs (Chrome 94+, Edge 94+)

### Налаштування середовища розробки

```bash
# 1. Зробіть форк і клонуйте репозиторій
git clone https://github.com/Augani/openreel-video.git
cd openreel-video

# 2. Встановіть залежності
pnpm install

# 3. Запустіть сервер розробки
pnpm dev

# 4. Відкрийте браузер за адресою http://localhost:5173
```

## Структура проєкту

```
openreel/
├── apps/
│   └── web/               # Основний вебзастосунок
│       ├── public/        # Статичні ресурси
│       └── src/
│           ├── components/  # React-компоненти
│           ├── stores/      # Керування станом (Zustand)
│           ├── bridges/     # Мости до основного рушія
│           └── services/    # Бізнес-логіка
├── packages/
│   └── core/              # Спільна базова логіка
│       ├── src/
│       │   ├── actions/     # Система дій
│       │   ├── video/       # Обробка відео
│       │   ├── audio/       # Обробка аудіо
│       │   ├── graphics/    # Графіка та SVG
│       │   ├── text/        # Текст і титри
│       │   └── export/      # Рушій експорту
│       └── types/         # Типи TypeScript
```

## Стандарти кодування

### TypeScript

- **Строгий режим (Strict mode)**: Завжди використовуйте строгий режим TypeScript
- **Типи**: Надавайте перевагу `interface` над `type` для опису форми об'єктів
- **Без `any`**: Уникайте `any` — використовуйте `unknown` або належні типи
- **Іменування**:
  - Компоненти: `PascalCase` (наприклад, `Timeline`, `Preview`)
  - Функції: `camelCase` (наприклад, `handleClick`, `processVideo`)
  - Константи: `UPPER_SNAKE_CASE` (наприклад, `MAX_DURATION`)
  - Файли: `kebab-case.tsx` або `PascalCase.tsx` для компонентів

### Стиль коду

```typescript
// ✅ Good
interface VideoClip {
  id: string;
  duration: number;
  startTime: number;
}

function processClip(clip: VideoClip): ProcessedClip {
  if (!clip.id) {
    throw new Error('Clip ID is required');
  }

  return {
    ...clip,
    processed: true,
  };
}

// ❌ Avoid
function processClip(clip: any) {
  console.log('Processing...'); // Remove debug logs
  const result = clip; // Unclear what's happening
  return result;
}
```

### React-компоненти

```typescript
// ✅ Good
interface TimelineProps {
  tracks: Track[];
  onClipSelect: (clipId: string) => void;
}

export const Timeline: React.FC<TimelineProps> = ({ tracks, onClipSelect }) => {
  const handleClick = useCallback((id: string) => {
    onClipSelect(id);
  }, [onClipSelect]);

  return (
    <div className="timeline">
      {tracks.map(track => (
        <Track key={track.id} track={track} onClick={handleClick} />
      ))}
    </div>
  );
};
```

### Коментарі

- **Робіть**: Коментуйте складні алгоритми та бізнес-логіку
- **Не робіть**: Не коментуйте очевидний код
- **Робіть**: Додавайте JSDoc для публічних API
- **Не робіть**: Не залишайте коментарі `TODO` без відповідних issue

```typescript
// ✅ Good - Explains WHY
// Use binary search for O(log n) performance on large timelines
const clipIndex = binarySearch(clips, targetTime);

// ❌ Bad - States the obvious
// Loop through clips
for (const clip of clips) { }

// ✅ Good - Public API documentation
/**
 * Applies a filter to a video clip
 * @param clipId - The clip identifier
 * @param filter - Filter configuration
 * @returns Updated clip with filter applied
 */
export function applyFilter(clipId: string, filter: Filter): Clip {
  // ...
}
```

## Внесення змін

### 1. Створіть гілку

```bash
# Гілка для нової функції
git checkout -b feat/add-transition-effects

# Гілка для виправлення помилки
git checkout -b fix/timeline-scroll-bug

# Документація
git checkout -b docs/update-contributing-guide
```

### 2. Внесіть зміни

- Пишіть чистий, самодокументований код
- Дотримуйтеся наявного стилю коду
- Робіть коміти сфокусованими й атомарними
- Пишіть змістовні повідомлення до комітів

### 3. Повідомлення до комітів

Дотримуйтеся стандарту Conventional Commits:

```
feat: add crossfade transition effect
fix: resolve timeline scrubbing lag
docs: update API documentation
refactor: simplify video processing pipeline
test: add tests for audio mixer
perf: optimize waveform rendering
```

### 4. Підтримуйте актуальність гілки

```bash
git fetch origin
git rebase origin/main
```

## Тестування

### Запуск тестів

```bash
# Запустити всі тести (режим спостереження)
pnpm test

# Запустити тести один раз (режим CI)
pnpm test:run

# Перевірка типів
pnpm typecheck

# Лінтинг
pnpm lint
```

### Написання тестів

```typescript
import { describe, it, expect } from 'vitest';
import { processClip } from './clip-processor';

describe('processClip', () => {
  it('should process a valid clip', () => {
    const clip = { id: '123', duration: 10, startTime: 0 };
    const result = processClip(clip);

    expect(result.processed).toBe(true);
    expect(result.id).toBe('123');
  });

  it('should throw error for invalid clip', () => {
    const clip = { id: '', duration: 10, startTime: 0 };

    expect(() => processClip(clip)).toThrow('Clip ID is required');
  });
});
```

## Подання змін

### 1. Надішліть гілку у віддалений репозиторій

```bash
git push origin feat/your-feature-name
```

### 2. Створіть Pull Request

1. Перейдіть на GitHub і створіть pull request
2. Заповніть шаблон PR:
   - **Опис (Description)**: Що робить цей PR?
   - **Мотивація (Motivation)**: Навіщо потрібна ця зміна?
   - **Тестування (Testing)**: Як було протестовано зміни?
   - **Скриншоти (Screenshots)**: Для змін в інтерфейсі користувача
   - **Критичні зміни (Breaking Changes)**: Чи є зміни, що порушують зворотну сумісність?

### 3. Шаблон PR

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tested locally
- [ ] Added/updated tests
- [ ] All tests passing

## Screenshots (if applicable)
[Add screenshots for UI changes]

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No console.log or debug code left
- [ ] Tests pass
```

### 4. Процес перегляду коду (Code Review)

- Оперативно реагуйте на зауваження
- Вносьте запитані виправлення
- Надсилайте оновлення в ту саму гілку
- Повторно запитуйте перегляд, коли все буде готово

## Напрямки для внеску

### 🐛 Виправлення помилок
- Перегляньте [Issues](https://github.com/Augani/openreel-video/issues?q=is%3Aissue+is%3Aopen+label%3Abug)
- Відтворіть помилку
- Напишіть тест, який не проходить через цю помилку
- Виправте помилку
- Переконайтеся, що тест проходить

### ✨ Нові можливості
- Спочатку обговоріть ідею в [Discussions](https://github.com/Augani/openreel-video/discussions)
- Отримайте схвалення перед початком великих змін
- За можливості розбивайте роботу на менші PR
- Оновіть документацію

### 📖 Документація
- Виправляйте друкарські та фактичні помилки
- Додавайте приклади
- Покращуйте зрозумілість викладу
- Додавайте посібники та туторіали

### 🎨 Ефекти та пресети
- Створюйте нові відеоефекти
- Додавайте ефекти переходів
- Створюйте пресети кольорокорекції
- Діліться шаблонами

### 🧪 Тестування
- Додавайте відсутні тести
- Підвищуйте покриття тестами
- Додавайте інтеграційні тести
- Проводьте тестування продуктивності

### 🌍 Переклад
Відеоредактор, десктопний застосунок Electron, Image і Studio використовують один і той самий [вихідний каталог англійською мовою](packages/i18n/src/en.json). Кожен ключ — це точний англійський текст, який відображається в інтерфейсі. Щоб перекласти рядок, скопіюйте ключ у відповідний словник і перекладіть його значення. Серед доступних словників: [Чеська](packages/i18n/src/cs.json), [Французька](packages/i18n/src/fr.json), [Спрощена китайська](packages/i18n/src/zh-CN.json), [Турецька](packages/i18n/src/tr.json), [Українська](packages/i18n/src/uk.json) та [В'єтнамська](packages/i18n/src/vi.json).

Залишайте без змін заповнювачі на кшталт `{name}`, комбінації клавіш, розширення файлів і назви кодеків. Якщо короткий напис може мати кілька значень, перегляньте компонент, у якому цей рядок використовується. Наприклад, «track» на часовій шкалі означає відео- або аудіодоріжку. Додаючи нове повідомлення, додайте переклад до кожного підтримуваного словника. Перевірка каталогу завершиться помилкою, якщо бракуватиме записів або не збігатимуться заповнювачі. Чеська, французька, турецька та в'єтнамська локалізації містять переклади, виконані за допомогою машинного перекладу, і відкриті для вичитки носіями мови.

Виконайте `pnpm --filter @openreel/i18n check:locales`, щоб перевірити повноту покриття та узгодженість заповнювачів. Із каталогу `packages/i18n` виконайте `node scripts/check-locales.mjs --missing vi`, щоб отримати JSON-список неперекладених ключів для в'єтнамської мови. Підставте код мови, над якою хочете працювати. Перевірте свої зміни через **Project settings → Editor → Language** та вкажіть відповідний екран або шлях у меню у вашому pull request.

Для нових англомовних текстів інтерфейсу додайте англійський текст до вихідного каталогу та передайте його у функцію перекладу. Для нової мови зареєструйте її код і самоназву в [index.ts](packages/i18n/src/index.ts), додайте завантажувач словника в [translate.ts](packages/i18n/src/translate.ts) і додайте її до перевірки покриття. Застосунки використовують спільний список параметрів вибору мови. Один pull request на одну мову спрощує перевірку змін носіями мови.

## Поради щодо розробки

### Гаряче перезавантаження (Hot Reload)
Зміни в React-компонентах застосовуються автоматично через гаряче перезавантаження. Для змін у базовому рушії може знадобитися оновлення сторінки.

### Налагодження
```typescript
// Використовуйте DevTools браузера
// Ставте точки зупину у вихідному коді TypeScript
// Перевіряйте вкладку Network для відстеження завантаження медіафайлів
// Використовуйте профайлер Performance для оптимізації
```

### Продуктивність
- Профілюйте перед оптимізацією
- Використовуйте Web Workers для важких обчислень
- Застосовуйте WebCodecs API для роботи з відео
- Кешуйте ресурсомісткі обчислення
- Доречно використовуйте `useMemo`/`useCallback`

### Поширені проблеми

**Проблема**: Відео не відтворюється
- Перевірте підтримку WebCodecs у браузері
- Перевірте підтримку кодеків
- Перегляньте консоль браузера на наявність помилок

**Проблема**: Помилка збірки
- Видаліть `node_modules` і встановіть залежності повторно
- Перевірте версію Node.js (18+)
- Перевірте версію `pnpm`

**Проблема**: Не проходять тести
- Спробуйте запустити `pnpm test:run` для одноразового прогону
- Перевірте консоль на наявність помилок
- Перевірте налаштування тестового середовища
- Запустіть `pnpm typecheck` для перевірки помилок типізації

## Є запитання?

- **Discord**: [Приєднуйтеся до нашого Discord](https://discord.gg/openreeel)
- **Discussions**: [GitHub Discussions](https://github.com/Augani/openreel-video/discussions)
- **Електронна пошта**: contribute@openreeel.video

## Визнання внеску

Учасники проєкту відзначаються в:
- Розділі контриб'юторів у `README.md`
- На сторінці контриб'юторів GitHub
- У примітках до релізів (Release notes) за вагомий внесок

Дякуємо за внесок у розвиток OpenReel! 🎬
