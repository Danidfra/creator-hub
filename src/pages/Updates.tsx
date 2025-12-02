import { UpdateCard } from '@/components/UpdateCard';
import { mockUpdates } from '@/lib/mockData';

export function Updates() {
  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">Updates</h1>
            <p className="text-xl text-muted-foreground">
              Latest news, announcements, and thoughts
            </p>
          </div>

          {/* Updates List */}
          <div className="space-y-4">
            {mockUpdates.map((update) => (
              <UpdateCard key={update.id} update={update} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
