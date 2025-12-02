import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SocialLinks } from '@/components/SocialLinks';
import { mockProfile } from '@/lib/mockData';
import { Calendar } from 'lucide-react';

export function About() {
  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">About Me</h1>
            <p className="text-xl text-muted-foreground">
              Artist, creator, storyteller
            </p>
          </div>

          {/* Profile Section */}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <div className="relative group">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary via-accent to-primary blur-xl opacity-30 group-hover:opacity-50 transition-opacity" />
                <div className="relative aspect-square rounded-2xl overflow-hidden border-4 border-primary/20">
                  <img
                    src={mockProfile.avatar}
                    alt={mockProfile.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="md:col-span-2 space-y-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">{mockProfile.name}</h2>
                <div className="flex flex-wrap gap-2 mb-4">
                  {mockProfile.roles.map((role) => (
                    <Badge key={role} variant="secondary">
                      {role}
                    </Badge>
                  ))}
                </div>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {mockProfile.bio}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Connect</h3>
                <SocialLinks links={mockProfile.socialLinks} />
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-center">Journey Timeline</h2>
            <div className="space-y-4">
              {mockProfile.timeline.map((milestone, index) => (
                <Card
                  key={index}
                  className="hover:shadow-lg hover:border-primary/30 transition-all"
                >
                  <CardContent className="p-6">
                    <div className="flex gap-6">
                      <div className="flex items-center gap-2 text-primary shrink-0">
                        <Calendar className="h-5 w-5" />
                        <span className="font-bold text-lg">{milestone.year}</span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-bold text-lg">{milestone.title}</h3>
                        <p className="text-muted-foreground">{milestone.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
