import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { WorkSummary } from '@/lib/types';
import { Music, Video, Palette, Folder } from 'lucide-react';

interface WorkCardProps {
  work: WorkSummary;
  featured?: boolean;
}

const typeIcons = {
  music: Music,
  video: Video,
  art: Palette,
  project: Folder,
};

export function WorkCard({ work, featured = false }: WorkCardProps) {
  const Icon = typeIcons[work.type];

  return (
    <Card className="group overflow-hidden transition-all hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 border-2 hover:border-primary/20">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={work.coverImage}
          alt={work.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {work.featured && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-accent text-accent-foreground border-0 shadow-lg">
              Featured
            </Badge>
          </div>
        )}

        <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="p-2 rounded-full bg-background/80 backdrop-blur-sm">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        </div>
      </div>

      <CardContent className={featured ? "p-6" : "p-4"}>
        <div className="space-y-2">
          <div>
            <h3 className={`font-bold ${featured ? 'text-xl' : 'text-lg'} line-clamp-1 group-hover:text-primary transition-colors`}>
              {work.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-1">
              {work.subtitle}
            </p>
          </div>

          {featured && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {work.description}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5 pt-2">
            {work.tags.slice(0, featured ? 3 : 2).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs font-normal"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
