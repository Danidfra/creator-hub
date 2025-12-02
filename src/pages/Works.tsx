import { useState } from 'react';
import { WorkCard } from '@/components/WorkCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { mockFeaturedWorks, mockLatestWorks } from '@/lib/mockData';
import type { Work } from '@/lib/mockData';

export function Works() {
  const [filter, setFilter] = useState<string>('all');
  const allWorks = [...mockFeaturedWorks, ...mockLatestWorks];

  const filteredWorks = filter === 'all' 
    ? allWorks 
    : allWorks.filter((work) => work.type === filter);

  const categories = [
    { label: 'All', value: 'all' },
    { label: 'Music', value: 'music' },
    { label: 'Videos', value: 'video' },
    { label: 'Art', value: 'art' },
    { label: 'Projects', value: 'project' },
  ];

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
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
            {filteredWorks.map((work) => (
              <WorkCard key={work.id} work={work} featured={work.featured} />
            ))}
          </div>

          {filteredWorks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No works found in this category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
