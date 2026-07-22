import BaseLayout from "@/layouts/BaseLayout";
import Hero from "@/components/Hero";

export default function Home() {
  return (
    <BaseLayout
      title="Catalyst — Learning Portal"
      description="Catalyst: moving ideas, driving impact, building our future. A personal learning and documentation portal."
    >
      <main>
        <Hero />
      </main>
    </BaseLayout>
  );
}
