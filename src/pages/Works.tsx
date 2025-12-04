import { useState } from 'react';
import { WorkCard } from '@/components/WorkCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useWorksData } from '@/hooks/useWorksData';
import { usePublishWork } from '@/hooks/usePublishWork';
import { useAuth } from '@/hooks/useAuth';
import { isCreator } from '@/lib/config';
import type { WorkSummary } from '@/lib/types';
import { Plus, Filter } from 'lucide-react';

export function Works() {
  const [filter, setFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const { works, isLoading, isError, error, refresh } = useWorksData();
  const { publish, isSubmitting, error: publishError } = usePublishWork();
  const { pubkey } = useAuth();
  
  const canPublish = isCreator(pubkey);

  const filteredWorks = filter === 'all'
    ? works
    : works.filter((work) => work.category === filter);

  const categories = [
    { label: 'All', value: 'all' },
    { label: 'Music', value: 'music' },
    { label: 'Videos', value: 'video' },
    { label: 'Art', value: 'art' },
    { label: 'Projects', value: 'project' },
  ];

  const handleAddWork = async (formData: FormData) => {
    const input = {
      title: formData.get('title') as string,
      subtitle: formData.get('subtitle') as string || undefined,
      description: formData.get('description') as string || undefined,
      coverImage: formData.get('coverImage') as string || undefined,
      releaseDate: formData.get('releaseDate') as string || undefined,
      category: formData.get('category') as 'music' | 'art' | 'video' | 'project',
      tags: (formData.get('tags') as string || '').split(',').map(t => t.trim()).filter(Boolean),
      featured: formData.get('featured') === 'on',
    };

    const result = await publish(input);
    if (result.ok) {
      setShowAddForm(false);
      // No need to call refresh() - optimistic update already added the event to cache
      // Reset form
      const form = document.getElementById('add-work-form') as HTMLFormElement;
      form?.reset();
    }
  };

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Error Loading Works</h3>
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
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">Works</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A collection of music, videos, art, and creative projects
            </p>

            {/* Add Work Button - Only show to creator */}
            {canPublish && (
              <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Work
                  </Button>
                </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Work</DialogTitle>
                </DialogHeader>
                <form id="add-work-form" onSubmit={(e) => { e.preventDefault(); handleAddWork(new FormData(e.currentTarget)); }} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Title *</Label>
                      <Input id="title" name="title" required />
                    </div>
                    <div>
                      <Label htmlFor="category">Category *</Label>
                      <Select name="category" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="music">Music</SelectItem>
                          <SelectItem value="video">Video</SelectItem>
                          <SelectItem value="art">Art</SelectItem>
                          <SelectItem value="project">Project</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="subtitle">Subtitle</Label>
                    <Input id="subtitle" name="subtitle" />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" rows={3} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="coverImage">Cover Image URL</Label>
                      <Input id="coverImage" name="coverImage" type="url" />
                    </div>
                    <div>
                      <Label htmlFor="releaseDate">Release Date</Label>
                      <Input id="releaseDate" name="releaseDate" type="date" />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                    <Input id="tags" name="tags" placeholder="electronic, experimental, ambient" />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="featured" name="featured" className="rounded" />
                    <Label htmlFor="featured">Featured</Label>
                  </div>

                  {publishError && (
                    <div className="text-sm text-destructive">{publishError.message}</div>
                  )}

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Publishing...' : 'Publish Work'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            )}
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Filter className="w-4 h-4 mr-2" />
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={filter === category.value ? 'default' : 'outline'}
                onClick={() => setFilter(category.value)}
                className="min-w-[100px]"
              >
                {category.label}
              </Button>
            ))}
          </div>

          {/* Works Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-muted rounded-t-lg" />
                  <CardContent className="p-4 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
              {filteredWorks.map((work) => (
                <WorkCard
                  key={work.id}
                  work={{
                    id: work.id,
                    title: work.title,
                    subtitle: work.subtitle,
                    description: work.description,
                    coverImage: work.coverImage,
                    tags: work.tags,
                    featured: work.featured,
                    releaseDate: work.releaseDate,
                    type: work.category,
                  }}
                  featured={work.featured}
                />
              ))}
            </div>
          )}

          {!isLoading && filteredWorks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No works found in this category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
