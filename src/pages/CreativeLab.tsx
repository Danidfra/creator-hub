import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreativeLabCard } from '@/components/CreativeLabCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useCreativeLabData } from '@/hooks/useCreativeLabData';
import { usePublishCreativeItem } from '@/hooks/usePublishCreativeItem';
import { usePublishMoodboard } from '@/hooks/usePublishMoodboard';
import { usePublishGearItem } from '@/hooks/usePublishGearItem';
import type { CreativeLabHighlight, MoodboardPreview, GearItem } from '@/lib/types';
import { Music, Image, Wrench, Plus } from 'lucide-react';

export function CreativeLab() {
  const [showCreativeForm, setShowCreativeForm] = useState(false);
  const [showMoodboardForm, setShowMoodboardForm] = useState(false);
  const [showGearForm, setShowGearForm] = useState(false);

  const { creativeItems, moodboards, gear, isLoading, isError, error, refresh } = useCreativeLabData();
  const { publish: publishCreative, isSubmitting: creativeSubmitting, error: creativeError } = usePublishCreativeItem();
  const { publish: publishMoodboard, isSubmitting: moodboardSubmitting, error: moodboardError } = usePublishMoodboard();
  const { publish: publishGear, isSubmitting: gearSubmitting, error: gearError } = usePublishGearItem();

  const handleAddCreative = async (formData: FormData) => {
    const input = {
      title: formData.get('title') as string,
      type: formData.get('type') as 'lyrics' | 'script' | 'text',
      content: formData.get('content') as string,
      tags: (formData.get('tags') as string || '').split(',').map(t => t.trim()).filter(Boolean),
    };

    const result = await publishCreative(input);
    if (result.ok) {
      setShowCreativeForm(false);
      // No need to call refresh() - optimistic update already added the event to cache
      const form = document.getElementById('add-creative-form') as HTMLFormElement;
      form?.reset();
    }
  };

  const handleAddMoodboard = async (formData: FormData) => {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const images = [];

    // Get image URLs from form
    let index = 0;
    while (true) {
      const url = formData.get(`image_${index}_url`) as string;
      const label = formData.get(`image_${index}_label`) as string;
      if (!url) break;
      images.push({ url, label: label || undefined });
      index++;
    }

    const result = await publishMoodboard({ title, description: description || undefined, images });
    if (result.ok) {
      setShowMoodboardForm(false);
      // No need to call refresh() - optimistic update already added the event to cache
      const form = document.getElementById('add-moodboard-form') as HTMLFormElement;
      form?.reset();
    }
  };

  const handleAddGear = async (formData: FormData) => {
    const input = {
      name: formData.get('name') as string,
      category: formData.get('category') as string,
      description: formData.get('description') as string || undefined,
      image: formData.get('image') as string || undefined,
    };

    const result = await publishGear(input);
    if (result.ok) {
      setShowGearForm(false);
      // No need to call refresh() - optimistic update already added the event to cache
      const form = document.getElementById('add-gear-form') as HTMLFormElement;
      form?.reset();
    }
  };

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Error Loading Creative Lab</h3>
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
        <div className="space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">Creative Lab</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Behind the scenes of my creative process — lyrics, ideas, inspiration, and tools
            </p>
          </div>

          {/* Lyrics & Texts Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Music className="h-6 w-6 text-primary" />
                <h2 className="text-3xl font-bold">Lyrics & Writings</h2>
              </div>
              <Dialog open={showCreativeForm} onOpenChange={setShowCreativeForm}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add Creative Item</DialogTitle>
                  </DialogHeader>
                  <form id="add-creative-form" onSubmit={(e) => { e.preventDefault(); handleAddCreative(new FormData(e.currentTarget)); }} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="creative-title">Title *</Label>
                        <Input id="creative-title" name="title" required />
                      </div>
                      <div>
                        <Label htmlFor="creative-type">Type *</Label>
                        <Select name="type" required>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="lyrics">Lyrics</SelectItem>
                            <SelectItem value="script">Script</SelectItem>
                            <SelectItem value="text">Text</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="creative-content">Content *</Label>
                      <Textarea id="creative-content" name="content" rows={8} required />
                    </div>

                    <div>
                      <Label htmlFor="creative-tags">Tags (comma-separated)</Label>
                      <Input id="creative-tags" name="tags" placeholder="song, verse, chorus" />
                    </div>

                    {creativeError && (
                      <div className="text-sm text-destructive">{creativeError.message}</div>
                    )}

                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setShowCreativeForm(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={creativeSubmitting}>
                        {creativeSubmitting ? 'Publishing...' : 'Publish'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-4 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-full" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {creativeItems.map((item) => (
                  <CreativeLabCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>

          {/* Moodboard Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Image className="h-6 w-6 text-accent" />
                <h2 className="text-3xl font-bold">Moodboard</h2>
              </div>
              <Dialog open={showMoodboardForm} onOpenChange={setShowMoodboardForm}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Board
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add Moodboard</DialogTitle>
                  </DialogHeader>
                  <form id="add-moodboard-form" onSubmit={(e) => { e.preventDefault(); handleAddMoodboard(new FormData(e.currentTarget)); }} className="space-y-4">
                    <div>
                      <Label htmlFor="moodboard-title">Title *</Label>
                      <Input id="moodboard-title" name="title" required />
                    </div>

                    <div>
                      <Label htmlFor="moodboard-description">Description</Label>
                      <Textarea id="moodboard-description" name="description" rows={2} />
                    </div>

                    <div>
                      <Label>Images</Label>
                      <div className="space-y-2">
                        {[0, 1, 2].map((index) => (
                          <div key={index} className="grid grid-cols-2 gap-2">
                            <Input name={`image_${index}_url`} placeholder={`Image ${index + 1} URL`} />
                            <Input name={`image_${index}_label`} placeholder={`Label ${index + 1}`} />
                          </div>
                        ))}
                      </div>
                    </div>

                    {moodboardError && (
                      <div className="text-sm text-destructive">{moodboardError.message}</div>
                    )}

                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setShowMoodboardForm(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={moodboardSubmitting}>
                        {moodboardSubmitting ? 'Publishing...' : 'Publish'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <p className="text-muted-foreground">
              Visual inspiration that shapes my creative vision
            </p>

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-square bg-muted rounded-t-lg" />
                    <CardContent className="p-3">
                      <div className="h-4 bg-muted rounded w-3/4" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {moodboards.map((moodboard) => (
                  <Card
                    key={moodboard.id}
                    className="group overflow-hidden hover:shadow-xl transition-all"
                  >
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={moodboard.images[0]?.url || '/placeholder-image.jpg'}
                        alt={moodboard.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <CardContent className="p-3">
                      <h3 className="font-semibold text-sm line-clamp-1">{moodboard.title}</h3>
                      {moodboard.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {moodboard.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Gear Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wrench className="h-6 w-6 text-primary" />
                <h2 className="text-3xl font-bold">Gear & Tools</h2>
              </div>
              <Dialog open={showGearForm} onOpenChange={setShowGearForm}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Gear
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add Gear Item</DialogTitle>
                  </DialogHeader>
                  <form id="add-gear-form" onSubmit={(e) => { e.preventDefault(); handleAddGear(new FormData(e.currentTarget)); }} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="gear-name">Name *</Label>
                        <Input id="gear-name" name="name" required />
                      </div>
                      <div>
                        <Label htmlFor="gear-category">Category *</Label>
                        <Input id="gear-category" name="category" required />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="gear-description">Description</Label>
                      <Textarea id="gear-description" name="description" rows={3} />
                    </div>

                    <div>
                      <Label htmlFor="gear-image">Image URL</Label>
                      <Input id="gear-image" name="image" type="url" />
                    </div>

                    {gearError && (
                      <div className="text-sm text-destructive">{gearError.message}</div>
                    )}

                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setShowGearForm(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={gearSubmitting}>
                        {gearSubmitting ? 'Publishing...' : 'Publish'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <p className="text-muted-foreground">
              The instruments and equipment I use to bring ideas to life
            </p>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-6 bg-muted rounded w-3/4" />
                    </CardHeader>
                    <CardContent>
                      <div className="h-4 bg-muted rounded w-full" />
                      <div className="h-4 bg-muted rounded w-2/3 mt-2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gear.map((gear) => (
                  <Card
                    key={gear.id}
                    className="group hover:shadow-lg hover:border-primary/30 transition-all"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <CardTitle className="group-hover:text-primary transition-colors">
                            {gear.name}
                          </CardTitle>
                          <Badge variant="secondary" className="text-xs">
                            {gear.category}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{gear.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
