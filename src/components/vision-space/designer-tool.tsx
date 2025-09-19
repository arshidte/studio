"use client";

import { useState, useRef, ChangeEvent, useTransition } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Brush,
  ClipboardCopy,
  Loader2,
  Save,
  Share2,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { handleGenerateDesign, handleRefineDesign } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { PlaceHolderImages, type ImagePlaceholder } from "@/lib/placeholder-images";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Skeleton } from "../ui/skeleton";

const toBase64 = (file: File): Promise<string> =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

export function DesignerTool() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalDataUrl, setOriginalDataUrl] = useState<string | null>(null);
  const [designPreferences, setDesignPreferences] = useState<string>("");
  const [generatedDataUrl, setGeneratedDataUrl] = useState<string | null>(null);
  const [refinementPrompt, setRefinementPrompt] = useState<string>("");

  const [isGenerating, startGenerateTransition] = useTransition();
  const [isRefining, startRefineTransition] = useTransition();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalFile(file);
      const tempUrl = URL.createObjectURL(file);
      setOriginalDataUrl(tempUrl);
      setGeneratedDataUrl(null);
    }
  };

  const handleInspirationSelect = (style: string) => {
    setDesignPreferences((prev) =>
      prev ? `${prev}, ${style} style` : `${style} style`
    );
  };
  
  const handleGenerate = async () => {
    if (!originalFile) {
      toast({ variant: "destructive", title: "Please upload an image." });
      return;
    }
    if (!designPreferences) {
      toast({ variant: "destructive", title: "Please describe your vision." });
      return;
    }

    startGenerateTransition(async () => {
      try {
        const photoDataUri = await toBase64(originalFile);
        const result = await handleGenerateDesign({ photoDataUri, designPreferences });
        if (result.error) {
          toast({ variant: "destructive", title: "Generation Failed", description: result.error });
        } else if (result.data) {
          setGeneratedDataUrl(result.data);
        }
      } catch (error) {
        toast({ variant: "destructive", title: "An unexpected error occurred." });
      }
    });
  };

  const handleRefine = async () => {
    if (!generatedDataUrl) {
      toast({ variant: "destructive", title: "Generate a design first." });
      return;
    }
    if (!refinementPrompt) {
      toast({ variant: "destructive", title: "Please enter refinement instructions." });
      return;
    }

    startRefineTransition(async () => {
      try {
        const result = await handleRefineDesign({
          initialImageDataUri: generatedDataUrl,
          refinementInstructions: refinementPrompt,
        });
        if (result.error) {
          toast({ variant: "destructive", title: "Refinement Failed", description: result.error });
        } else if (result.data) {
          setGeneratedDataUrl(result.data);
          setRefinementPrompt("");
        }
      } catch (error) {
        toast({ variant: "destructive", title: "An unexpected error occurred." });
      }
    });
  };

  const handleShare = () => {
    if (!generatedDataUrl) {
      toast({ variant: "destructive", title: "Nothing to share yet." });
      return;
    }
    navigator.clipboard.writeText(window.location.href).then(() => {
      toast({ title: "Link copied to clipboard!" });
    });
  };

  const isLoading = isGenerating || isRefining;

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-12 gap-8">
        {/* Left Column: Controls */}
        <div className="flex flex-col gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-lg">1</span>
                Upload a Photo
              </CardTitle>
              <CardDescription>Upload a picture of your room to get started.</CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
              />
              <div
                className={cn(
                  "border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-muted/50 transition-colors",
                  originalDataUrl && "border-solid border-primary/50"
                )}
                onClick={() => fileInputRef.current?.click()}
              >
                {originalDataUrl ? (
                  <Image
                    src={originalDataUrl}
                    alt="Uploaded room"
                    width={200}
                    height={200}
                    className="max-h-48 w-auto object-contain rounded-md"
                  />
                ) : (
                  <>
                    <UploadCloud className="w-12 h-12 text-muted-foreground/80 mb-4" />
                    <p className="font-semibold">Click to upload or drag & drop</p>
                    <p className="text-sm text-muted-foreground">PNG, JPG, or WEBP</p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-lg">2</span>
                Describe Your Vision
              </CardTitle>
              <CardDescription>
                Tell our AI what you're looking for. Get inspired by the styles below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {PlaceHolderImages.map((style) => (
                    <div key={style.id} className="relative group cursor-pointer" onClick={() => handleInspirationSelect(style.description)}>
                      <Image src={style.imageUrl} alt={style.description} width={200} height={150} data-ai-hint={style.imageHint} className="rounded-lg object-cover aspect-[4/3]"/>
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors rounded-lg flex items-center justify-center">
                        <p className="text-white font-semibold text-sm">{style.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              <Textarea
                placeholder="e.g., A cozy minimalist living room with warm tones, a large sectional sofa, and plenty of natural light."
                value={designPreferences}
                onChange={(e) => setDesignPreferences(e.target.value)}
                rows={4}
              />
            </CardContent>
            <CardFooter>
              <Button onClick={handleGenerate} disabled={isLoading} className="w-full">
                {isGenerating ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Generate Design
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Column: Results */}
        <div className="flex flex-col gap-8 lg:sticky lg:top-24 h-max">
           <Card className="min-h-[400px] lg:min-h-[600px]">
            <CardHeader>
              <CardTitle>Your Redesigned Space</CardTitle>
              <CardDescription>View your original and new design side-by-side.</CardDescription>
            </CardHeader>
            <CardContent>
               {isLoading ? (
                  <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                    <Skeleton className="w-full h-80 rounded-lg" />
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="font-semibold">{isGenerating ? "Generating your design..." : "Refining your design..."}</p>
                    <p className="text-sm text-muted-foreground">This may take a moment.</p>
                  </div>
                ) : generatedDataUrl ? (
                  <Tabs defaultValue="after" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="before">Before</TabsTrigger>
                      <TabsTrigger value="after">After</TabsTrigger>
                    </TabsList>
                    <TabsContent value="before">
                       <Image src={originalDataUrl!} alt="Original Room" width={800} height={600} className="rounded-md object-contain w-full" />
                    </TabsContent>
                    <TabsContent value="after">
                      <Image src={generatedDataUrl} alt="Generated Design" width={800} height={600} className="rounded-md object-contain w-full" />
                    </TabsContent>
                  </Tabs>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-4 text-center text-muted-foreground">
                    <div className="p-6 bg-muted rounded-full">
                      <Sparkles className="w-10 h-10 text-muted-foreground/70" />
                    </div>
                    <p className="font-semibold">Your new room awaits</p>
                    <p className="text-sm">Complete the steps to see the magic happen.</p>
                  </div>
                )}
            </CardContent>
             {generatedDataUrl && !isLoading && (
              <CardFooter className="flex-col items-stretch gap-4">
                <div className="flex gap-2">
                    <Button variant="outline" className="w-full" onClick={() => {toast({title: "Coming Soon!", description: "Save functionality will be added in a future update."})}}>
                        <Save className="mr-2"/> Save
                    </Button>
                    <Button variant="outline" className="w-full" onClick={handleShare}>
                        <Share2 className="mr-2"/> Share
                    </Button>
                </div>
              </CardFooter>
             )}
          </Card>

          {generatedDataUrl && !isLoading && (
            <Card>
              <CardHeader>
                <CardTitle>Refine Your Design</CardTitle>
                <CardDescription>Not quite right? Tell the AI what to change.</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="e.g., Make the rug a lighter shade, or try a different style of armchair."
                  value={refinementPrompt}
                  onChange={(e) => setRefinementPrompt(e.target.value)}
                  rows={2}
                />
              </CardContent>
              <CardFooter>
                <Button onClick={handleRefine} disabled={isRefining} className="w-full">
                   {isRefining ? <Loader2 className="animate-spin mr-2" /> : <Brush className="mr-2 h-4 w-4" />}
                   Refine
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
