import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreativeLabCard } from '@/components/CreativeLabCard';
import { Badge } from '@/components/ui/badge';
import {
  mockCreativeLabHighlights,
  mockMoodboard,
  mockGear,
} from '@/lib/mockData';
import { Music, Image, Wrench } from 'lucide-react';

export function CreativeLab() {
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
            <div className="flex items-center gap-3">
              <Music className="h-6 w-6 text-primary" />
              <h2 className="text-3xl font-bold">Lyrics & Writings</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockCreativeLabHighlights.map((item) => (
                <CreativeLabCard key={item.id} item={item} />
              ))}
            </div>
          </section>

          {/* Moodboard Section */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <Image className="h-6 w-6 text-accent" />
              <h2 className="text-3xl font-bold">Moodboard</h2>
            </div>
            <p className="text-muted-foreground">
              Visual inspiration that shapes my creative vision
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {mockMoodboard.map((item) => (
                <Card
                  key={item.id}
                  className="group overflow-hidden hover:shadow-xl transition-all"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-semibold text-sm line-clamp-1">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {item.description}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Gear Section */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <Wrench className="h-6 w-6 text-primary" />
              <h2 className="text-3xl font-bold">Gear & Tools</h2>
            </div>
            <p className="text-muted-foreground">
              The instruments and equipment I use to bring ideas to life
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockGear.map((gear) => (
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
          </section>
        </div>
      </div>
    </div>
  );
}
