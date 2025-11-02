import { useState } from "react";
import { BlogForm, BlogFormData } from "@/components/BlogForm";
import { BlogResult } from "@/components/BlogResult";
import { generateBlogPost, BlogResponse } from "@/lib/openai";
import { getSettings, saveDraft, saveLastGeneration, getLastGeneration } from "@/lib/storage";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function Generator() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<BlogResponse | null>(null);
  const [lastFormData, setLastFormData] = useState<BlogFormData | null>(getLastGeneration());

  const handleGenerate = async (formData: BlogFormData, humanize: boolean = false) => {
    const settings = getSettings();
    
    if (!settings?.apiKey) {
      toast.error("Please set your OpenAI API key in Settings");
      return;
    }

    setIsLoading(true);
    setLastFormData(formData);
    saveLastGeneration(formData);

    try {
      const response = await generateBlogPost({
        ...formData,
        apiKey: settings.apiKey,
        humanize,
      });
      setResult(response);
      toast.success("Blog post generated successfully!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to generate blog post");
      console.error("Generation error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (lastFormData) {
      handleGenerate(lastFormData);
    }
  };

  const handleHumanize = () => {
    if (lastFormData) {
      handleGenerate(lastFormData, true);
    }
  };

  const handleSave = (title: string, content: string) => {
    const draft = {
      id: Date.now().toString(),
      title,
      content,
      date: new Date().toISOString(),
      wordCount: content.split(/\s+/).length,
      keywords: lastFormData?.keywords,
      tone: lastFormData?.tone,
    };
    saveDraft(draft);
  };

  const settings = getSettings();

  if (!settings?.apiKey) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-card border border-border rounded-lg p-8 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-warning mx-auto" />
          <h2 className="text-2xl font-bold">API Key Required</h2>
          <p className="text-muted-foreground">
            Please configure your OpenAI API key in Settings to start generating blog posts.
          </p>
          <Button onClick={() => navigate("/settings")} variant="gradient" size="lg">
            Go to Settings
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Generate Blog Post</h1>
        <p className="text-muted-foreground">
          Create SEO-optimized, human-like blog content with AI
        </p>
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <BlogForm onGenerate={(data) => handleGenerate(data)} isLoading={isLoading} />
      </div>

      {result && (
        <BlogResult
          {...result}
          keywords={lastFormData?.keywords}
          onRegenerate={handleRegenerate}
          onHumanize={handleHumanize}
          onSave={handleSave}
          isRegenerating={isLoading}
        />
      )}
    </div>
  );
}
