"use client";
import ImmersiveFullscreenNav from "@/components/ui/immersive-full-screen-nav";
export default function ImmersiveFullscreenNavDemo() {
  return <div className="w-full min-w-0">
    <ImmersiveFullscreenNav navConfig={{brand:"Northline",brandHref:"#work",overlayBg:"#101014",clipOrigin:"left"}}
      navContent={{agencyName:"Northline Studio",tagline:"Brand and product design for early-stage teams.",location:"Lisbon, Portugal",
        links:["Work","Studio","Journal","Contact"].map(label=>({label,href:"#"+label.toLowerCase()})),
        images:["nav/wedding.jpg","nav/ceremony.jpg"]}}/>
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center text-black">
      <h1 id="work">Immersive Full Screen Nav</h1>
      <p>Open the menu to explore the studio.</p>
    </main>
  </div>;
}
