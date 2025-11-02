import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

export interface BlogFormData {
  topic: string;
  keywords: string;
  tone: string;
  wordCount: number;
}

interface BlogFormProps {
  onGenerate: (data: BlogFormData) => void;
  isLoading: boolean;
}

export function BlogForm({ onGenerate, isLoading }: BlogFormProps) {
  const [formData, setFormData] = useState<BlogFormData>({
    topic: "",
    keywords: "",
    tone: "Professional",
    wordCount: 800,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.topic.trim()) return;
    onGenerate(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="topic">Blog Topic *</Label>
        <Input
          id="topic"
          placeholder="e.g., How to pitch journalists effectively"
          value={formData.topic}
          onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="keywords">Target Keywords (comma-separated)</Label>
        <Input
          id="keywords"
          placeholder="e.g., PR, media outreach, journalist relationships"
          value={formData.keywords}
          onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
          disabled={isLoading}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="tone">Tone</Label>
          <Select
            value={formData.tone}
            onValueChange={(value) => setFormData({ ...formData, tone: value })}
            disabled={isLoading}
          >
            <SelectTrigger id="tone">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Professional">Professional</SelectItem>
              <SelectItem value="Casual">Casual</SelectItem>
              <SelectItem value="Technical">Technical</SelectItem>
              <SelectItem value="Conversational">Conversational</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="wordCount">Word Count</Label>
          <Select
            value={formData.wordCount.toString()}
            onValueChange={(value) => setFormData({ ...formData, wordCount: parseInt(value) })}
            disabled={isLoading}
          >
            <SelectTrigger id="wordCount">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="500">500 words</SelectItem>
              <SelectItem value="800">800 words</SelectItem>
              <SelectItem value="1200">1200 words</SelectItem>
              <SelectItem value="1500">1500 words</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Generating...
          </>
        ) : (
          "Generate Blog Post"
        )}
      </Button>
    </form>
  );
}
