import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { CreativeLabHighlight } from '@/lib/types';
import { FileText, Music, ScrollText } from 'lucide-react';

interface CreativeLabCardProps {
  item: CreativeLabHighlight;
}

const typeIcons = {
  lyrics: Music,
  text: FileText,
  script: ScrollText,
};

export function CreativeLabCard({ item }: CreativeLabCardProps) {
  const Icon = typeIcons[item.type];

  return (
    <Card className="group hover:shadow-lg hover:shadow-accent/10 transition-all hover:border-accent/30 h-full">
      <CardContent className="p-5 h-full flex flex-col">
        <div className="flex items-start gap-3 mb-3">
          <div className="p-2 rounded-lg bg-accent/10 text-accent shrink-0">
            <Icon className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm line-clamp-1 group-hover:text-accent transition-colors">
              {item.title}
            </h4>
            {item.tags && item.tags.length > 0 && (
              <div className="flex gap-1 mt-1">
                {item.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs h-5">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1">
          <p className="text-sm text-muted-foreground italic leading-relaxed line-clamp-4">
            "{item.excerpt}"
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
