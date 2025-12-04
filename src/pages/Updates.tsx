import { useState } from 'react';
import { UpdateCard } from '@/components/UpdateCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useUpdatesData } from '@/hooks/useUpdatesData';
import { usePublishUpdate } from '@/hooks/usePublishUpdates';
import type { UpdateNote } from '@/lib/types';
import { Plus } from 'lucide-react';

export function Updates() {
  const [showAddForm, setShowAddForm] = useState(false);

  const { updates, isLoading, isError, error, refresh } = useUpdatesData();
  const { publish, isSubmitting, error: publishError } = usePublishUpdate();

  const handleAddUpdate = async (formData: FormData) => {
    const input = {
      content: formData.get('content') as string,
      badge: formData.get('badge') as string || undefined,
    };

    const result = await publish(input);
    if (result.ok) {
      setShowAddForm(false);
      // No need to call refresh() - optimistic update already added the event to cache
      const form = document.getElementById('add-update-form') as HTMLFormElement;
      form?.reset();
    }
  };

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Error Loading Updates</h3>
              <p className="text-muted-foreground">{error?.message}</p>
              <Button onClick={refresh}>Try Again</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">Updates</h1>
            <p className="text-xl text-muted-foreground">
              Latest news, announcements, and thoughts
            </p>

            {/* Add Update Button */}
            <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Post Update
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Post New Update</DialogTitle>
                </DialogHeader>
                <form id="add-update-form" onSubmit={(e) => { e.preventDefault(); handleAddUpdate(new FormData(e.currentTarget)); }} className="space-y-4">
                  <div>
                    <Label htmlFor="update-content">Content *</Label>
                    <Textarea id="update-content" name="content" rows={6} required />
                  </div>

                  <div>
                    <Label htmlFor="update-badge">Badge (optional)</Label>
                    <Select name="badge">
                      <SelectTrigger>
                        <SelectValue placeholder="Select badge" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="announcement">Announcement</SelectItem>
                        <SelectItem value="update">Update</SelectItem>
                        <SelectItem value="important">Important</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {publishError && (
                    <div className="text-sm text-destructive">{publishError.message}</div>
                  )}

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Publishing...' : 'Publish Update'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Updates List */}
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/4" />
                    <div className="h-4 bg-muted rounded w-full" />
                    <div className="h-4 bg-muted rounded w-3/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {updates.map((update) => (
                <UpdateCard
                  key={update.id}
                  update={{
                    id: update.id,
                    date: new Date(update.createdAt * 1000).toLocaleDateString(),
                    text: update.content,
                    badge: update.badge,
                  }}
                />
              ))}
            </div>
          )}

          {!isLoading && updates.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No updates yet. Post your first update!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
