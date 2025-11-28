export default function Layout(props: { children: React.ReactNode }) {
  const { children } = props;

  return (
    <main className="flex min-h-screen flex-col">
      <section className="flex flex-1 flex-col">{children}</section>
    </main>
  );
}
