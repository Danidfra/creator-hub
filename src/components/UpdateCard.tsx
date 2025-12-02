import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { UpdateNote } from '@/lib/types';
import { Calendar } from 'lucide-react';

interface UpdateCardProps {
  update: UpdateNote;
}

export function UpdateCard({ update }: UpdateCardProps) {
  const formattedDate = new Date(update.createdAt * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Card className="group hover:shadow-lg hover:shadow-primary/5 transition-all hover:border-primary/20">
      <CardContent className="p-5">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <time dateTime={new Date(update.createdAt * 1000).toISOString()}>{formattedDate}</time>
            </div>
            {update.badge && (
              <Badge variant="secondary" className="text-xs shrink-0">
                {update.badge}
              </Badge>
            )}
          </div>

          <p className="text-sm leading-relaxed group-hover:text-foreground transition-colors">
            {update.content}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
