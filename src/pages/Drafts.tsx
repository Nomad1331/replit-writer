import { useState, useEffect } from "react";
import { getAllDrafts, deleteDraft, BlogDraft } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileText, Trash2, Calendar, BarChart } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Drafts() {
  const [drafts, setDrafts] = useState<BlogDraft[]>([]);
  const [selectedDraft, setSelectedDraft] = useState<BlogDraft | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    loadDrafts();
  }, []);

  const loadDrafts = () => {
    setDrafts(getAllDrafts());
  };

  const handleDelete = (id: string) => {
    deleteDraft(id);
    loadDrafts();
    if (selectedDraft?.id === id) {
      setSelectedDraft(null);
    }
    toast.success("Draft deleted");
    setDeleteId(null);
  };

  const handleCopy = (draft: BlogDraft) => {
    navigator.clipboard.writeText(`# ${draft.title}\n\n${draft.content}`);
    toast.success("Copied to clipboard!");
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (drafts.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-card border border-border rounded-lg p-12 text-center space-y-4">
          <FileText className="w-16 h-16 text-muted-foreground mx-auto" />
          <h2 className="text-2xl font-bold">No Drafts Yet</h2>
          <p className="text-muted-foreground">
            Generate and save blog posts to see them here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Your Drafts</h1>
        <p className="text-muted-foreground">
          {drafts.length} saved {drafts.length === 1 ? "draft" : "drafts"}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Drafts List */}
        <div className="space-y-4">
          {drafts.map((draft) => (
            <Card
              key={draft.id}
              className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                selectedDraft?.id === draft.id ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setSelectedDraft(draft)}
            >
              <div className="space-y-3">
                <h3 className="font-semibold text-lg line-clamp-2">{draft.title}</h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(draft.date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <BarChart className="w-4 h-4" />
                    {draft.wordCount} words
                  </span>
                </div>
                {draft.keywords && (
                  <div className="flex flex-wrap gap-2">
                    {draft.keywords.split(",").map((keyword, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                      >
                        {keyword.trim()}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(draft);
                    }}
                  >
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(draft.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Draft Preview */}
        {selectedDraft && (
          <div className="lg:sticky lg:top-8 h-fit">
            <Card className="p-6 space-y-4 max-h-[calc(100vh-6rem)] overflow-y-auto">
              <h2 className="text-2xl font-bold">{selectedDraft.title}</h2>
              <div className="prose prose-invert prose-sm max-w-none">
                <pre className="whitespace-pre-wrap text-sm font-sans">
                  {selectedDraft.content}
                </pre>
              </div>
            </Card>
          </div>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Draft?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This draft will be permanently deleted from your browser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && handleDelete(deleteId)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
