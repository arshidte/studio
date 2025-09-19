import { DesignerTool } from "@/components/vision-space/designer-tool";
import { Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">
            VisionSpace
          </h1>
        </div>
      </header>
      <main className="flex-1">
        <DesignerTool />
      </main>
      <footer className="border-t bg-card">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-muted-foreground text-sm">
            Powered by AI. Create your dream space with VisionSpace.
          </div>
      </footer>
    </div>
  );
}
