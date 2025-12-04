import { Sparkles, Zap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-24 border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center gap-6 text-center">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-bold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Filemon Hub
            </span>
          </div>
          
          <p className="text-sm text-muted-foreground max-w-md">
            A platform for artists to share their creative journey, connect with fans, 
            and build a community around their work.
          </p>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Powered by</span>
            <Zap className="h-4 w-4 text-accent" />
            <span className="font-medium text-accent">Nostr</span>
          </div>

          <div className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Filemon Hub. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
