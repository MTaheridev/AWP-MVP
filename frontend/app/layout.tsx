export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'sans-serif', margin: '2rem', maxWidth: 800 }}>
        <header style={{ marginBottom: '2rem', borderBottom: '1px solid #ccc', paddingBottom: '1rem' }}>
          <h1 style={{ margin: 0 }}>AWP — Leave Request PoC</h1>
          <nav style={{ marginTop: '0.5rem' }}>
            <a href="/" style={{ marginRight: '1rem' }}>Start Process</a>
            <a href="/tasks">Tasks</a>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
