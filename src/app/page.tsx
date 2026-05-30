import { DexList } from "@/widgets/dex-list";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-950 dark:bg-black dark:text-zinc-50 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <DexList />
      </div>
    </main>
  );
}
