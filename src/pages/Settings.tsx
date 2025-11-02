import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { saveSettings, getSettings, AppSettings } from "@/lib/storage";
import { toast } from "sonner";
import { Shield, Server, Info } from "lucide-react";

export default function Settings() {
  const [formData, setFormData] = useState<AppSettings>({
    apiKey: "",
    replitUrl: "",
  });

  useEffect(() => {
    const settings = getSettings();
    if (settings) {
      setFormData(settings);
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(formData);
    toast.success("Settings saved successfully!");
  };

  const isApiKeyValid = formData.apiKey.startsWith("sk-");

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">
          Configure your API keys and preferences
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-6">
          <div className="flex items-start gap-4 p-4 bg-primary/10 border border-primary/20 rounded-lg">
            <Shield className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              <p className="font-medium text-sm text-primary">Privacy & Security</p>
              <p className="text-sm text-muted-foreground">
                Your API key is stored locally in your browser and never sent to any server except OpenAI. 
                This application runs entirely in your browser - no backend servers or databases are involved.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="apiKey">
              OpenAI API Key *
              <span className="ml-2 text-xs text-muted-foreground">
                (Starts with "sk-")
              </span>
            </Label>
            <Input
              id="apiKey"
              type="password"
              placeholder="sk-..."
              value={formData.apiKey}
              onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
              required
            />
            {formData.apiKey && !isApiKeyValid && (
              <p className="text-sm text-destructive">
                API key should start with "sk-"
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Get your API key from{" "}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                OpenAI Platform
              </a>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="replitUrl">
              Replit Site URL
              <span className="ml-2 text-xs text-muted-foreground">(Optional)</span>
            </Label>
            <Input
              id="replitUrl"
              type="url"
              placeholder="https://your-site.replit.app"
              value={formData.replitUrl}
              onChange={(e) => setFormData({ ...formData, replitUrl: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              Your ContactJournalists.com site URL for future publishing integration
            </p>
          </div>

          <Button type="submit" variant="gradient" size="lg" className="w-full">
            Save Settings
          </Button>
        </Card>

        <Card className="p-6 space-y-4 bg-muted/50">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="space-y-2">
              <h3 className="font-medium">About This Application</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• 100% client-side - no backend servers</li>
                <li>• All data stored locally in your browser</li>
                <li>• Open source and fully portable</li>
                <li>• Works offline except for AI generation</li>
                <li>• No subscription or account required</li>
              </ul>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4 bg-card">
          <div className="flex items-start gap-3">
            <Server className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="space-y-2">
              <h3 className="font-medium">Publishing to Replit (Coming Soon)</h3>
              <p className="text-sm text-muted-foreground">
                To enable direct publishing to your Replit site, you'll need to set up a webhook 
                or API endpoint on your ContactJournalists.com site that can receive blog posts. 
                This feature will be available in a future update.
              </p>
            </div>
          </div>
        </Card>
      </form>
    </div>
  );
}
