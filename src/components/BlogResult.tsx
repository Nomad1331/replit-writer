import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Copy, Download, Edit, FileText, RefreshCw, Save, Sparkles, Send } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { analyzeSEO } from "@/lib/openai";
import { getSettings } from "@/lib/storage";

interface BlogResultProps {
  title: string;
  content: string;
  wordCount: number;
  keywords?: string;
  onRegenerate: () => void;
  onHumanize: () => void;
  onSave: (title: string, content: string) => void;
  isRegenerating: boolean;
}

export function BlogResult({
  title,
  content,
  wordCount,
  keywords,
  onRegenerate,
  onHumanize,
  onSave,
  isRegenerating,
}: BlogResultProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(title);
  const [editedContent, setEditedContent] = useState(content);
  const [isPublishing, setIsPublishing] = useState(false);

  const seoAnalysis = analyzeSEO(editedTitle, editedContent, keywords || "");

  const handleCopy = () => {
    navigator.clipboard.writeText(`# ${editedTitle}\n\n${editedContent}`);
    toast.success("Copied to clipboard!");
  };

  const handleDownload = () => {
    const blob = new Blob([`# ${editedTitle}\n\n${editedContent}`], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${editedTitle.toLowerCase().replace(/\s+/g, "-")}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Downloaded!");
  };

  const handleSave = () => {
    onSave(editedTitle, editedContent);
    setIsEditing(false);
    toast.success("Draft saved!");
  };

  const handlePublish = async () => {
    const settings = getSettings();
    
    if (!settings?.replitUrl) {
      toast.error("Please set your Replit webhook URL in Settings first");
      return;
    }

    setIsPublishing(true);

    try {
      await fetch(settings.replitUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: JSON.stringify({
          title: editedTitle,
          content: editedContent,
          keywords,
          wordCount: editedContent.split(/\s+/).length,
          publishedAt: new Date().toISOString(),
        }),
      });

      toast.success("Blog post sent to Replit! Check your site's logs to confirm receipt.");
    } catch (error) {
      console.error("Publishing error:", error);
      toast.error("Failed to publish. Please check your webhook URL in Settings.");
    } finally {
      setIsPublishing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-destructive";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`text-2xl font-bold ${getScoreColor(seoAnalysis.score)}`}>
            SEO Score: {seoAnalysis.score}%
          </div>
          <div className="text-sm text-muted-foreground">
            {wordCount} words • {editedContent.length} characters
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsEditing(!isEditing)}
        >
          {isEditing ? <FileText className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
        </Button>
      </div>

      {seoAnalysis.issues.length > 0 && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <p className="font-medium text-sm mb-2 text-destructive">SEO Issues:</p>
          <ul className="space-y-1">
            {seoAnalysis.issues.map((issue, i) => (
              <li key={i} className="text-sm text-muted-foreground">• {issue}</li>
            ))}
          </ul>
        </div>
      )}

      {seoAnalysis.suggestions.length > 0 && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
          <p className="font-medium text-sm mb-2 text-primary">Suggestions:</p>
          <ul className="space-y-1">
            {seoAnalysis.suggestions.map((suggestion, i) => (
              <li key={i} className="text-sm text-muted-foreground">• {suggestion}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        {isEditing ? (
          <>
            <Input
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="text-2xl font-bold"
              placeholder="Blog title..."
            />
            <Textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className="min-h-[400px] font-mono text-sm"
              placeholder="Blog content..."
            />
          </>
        ) : (
          <>
            <h2 className="text-3xl font-bold text-foreground">{editedTitle}</h2>
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown>{editedContent}</ReactMarkdown>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={handleCopy} variant="outline">
          <Copy className="w-4 h-4" />
          Copy
        </Button>
        <Button onClick={handleDownload} variant="outline">
          <Download className="w-4 h-4" />
          Download
        </Button>
        {isEditing && (
          <Button onClick={handleSave} variant="default">
            <Save className="w-4 h-4" />
            Save Draft
          </Button>
        )}
        <Button onClick={onRegenerate} variant="outline" disabled={isRegenerating}>
          {isRegenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Regenerating...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              Regenerate
            </>
          )}
        </Button>
        <Button onClick={onHumanize} variant="secondary" disabled={isRegenerating}>
          <Sparkles className="w-4 h-4" />
          Humanize
        </Button>
        <Button onClick={handlePublish} variant="gradient" disabled={isPublishing}>
          <Send className="w-4 h-4" />
          {isPublishing ? "Publishing..." : "Publish to Replit"}
        </Button>
      </div>
    </div>
  );
}

