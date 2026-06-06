import PerfectFitControls from "@/components/PerfectFitControls";
import Stats2 from "@/components/Stats2";
import TryOnFrameGallery from "@/components/TryOnFrameGallery";
import VirtualTryOnBox from "@/components/VirtualTryOnBox";

export default function VirtualTryOnPage() {
  return (
    <main className="bg-slate-50 text-slate-950">
      <VirtualTryOnBox />
      <PerfectFitControls />
      <TryOnFrameGallery />
      <Stats2 />
    </main>
  );
}
