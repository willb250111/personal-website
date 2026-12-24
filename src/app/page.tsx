import { SiteMenu } from "@/components/menu/site-menu";

export default function Home() {
  return (
    <div data-theme="home" className="flex items-center justify-center p-6">
      <SiteMenu variant="button" current="Home" />
      <main>
        <h1 className="text-center text-4xl font-light">William Brown</h1>
      </main>
    </div>
  );
}
