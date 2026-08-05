export default function PageLayout({ title, children }) {
  return (
    <div className="pb-20 min-h-screen bg-gray-50 dark:bg-gray-950">
      {title && (
        <header className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">{title}</h1>
        </header>
      )}
      <main className="px-4 py-4">{children}</main>
    </div>
  );
}
