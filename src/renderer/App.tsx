import type { JSX } from 'react';

/**
 * Placeholder Arabic RTL page shown at scaffold time (T-00.1).
 * Real UI strings move through i18n (`t('key')`) starting with later tasks;
 * this placeholder is intentionally a static demo page.
 */
export default function App(): JSX.Element {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-bold">حفظ القرآن بالمحاولة</h1>
      <p className="text-lg opacity-80">
        مرحبًا بك في تطبيق الكتابة من الذاكرة. الصفحة قيد التجهيز…
      </p>
    </main>
  );
}
