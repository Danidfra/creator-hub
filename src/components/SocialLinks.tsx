import { Youtube, Instagram, Music, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CreatorProfile } from '@/lib/mockData';

interface SocialLinksProps {
  links: CreatorProfile['socialLinks'];
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  youtube: Youtube,
  instagram: Instagram,
  music: Music,
  zap: Zap,
};

export function SocialLinks({ links }: SocialLinksProps) {
  return (
    <div className="flex items-center justify-center gap-3">
      {links.map((link) => {
        const Icon = iconMap[link.icon] || Zap;
        return (
          <Button
            key={link.platform}
            variant="outline"
            size="icon"
            className="rounded-full hover:scale-110 hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all"
            asChild
          >
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.platform}
            >
              <Icon className="h-5 w-5" />
            </a>
          </Button>
        );
      })}
    </div>
  );
}
