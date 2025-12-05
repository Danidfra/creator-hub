import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { SocialLinks } from '@/components/SocialLinks';
import { useHomeData } from '@/hooks/useHomeData';
import { useAuth } from '@/hooks/useAuth';
import { usePublishProfile } from '@/hooks/usePublishProfile';
import { isCreator } from '@/lib/config';
import { homeStore } from '@/lib/home-store';
import { filterEmptyFields } from '@/lib/utils';
import { Calendar, AlertCircle, RefreshCw, ExternalLink, Edit2, Save, X, Plus, Trash2 } from 'lucide-react';

export function About() {
  const { isLoading, isError, error, profile, refresh } = useHomeData();
  const { pubkey } = useAuth();
  const { publish, isSubmitting, error: publishError } = usePublishProfile();

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    about: '',
    picture: '',
    nip05: '',
    fields: [] as [string, string][],
  });

  // Check if current user is the creator
  const canEdit = isCreator(pubkey);

  // Enter edit mode
  const handleEditClick = () => {
    if (!profile) return;
    
    // Get raw metadata from homeStore to access ALL original fields
    const rawEvent = homeStore.getCreatorProfileEvent();
    
    let aboutValue = profile.bio || '';
    let nip05Value = '';
    let fieldsValue: [string, string][] = [];
    
    if (rawEvent) {
      try {
        const metadata = JSON.parse(rawEvent.content);
        // Use the raw "about" field which contains the full text
        // (profile.bio might have been split into tagline + bio)
        aboutValue = metadata.about || '';
        nip05Value = metadata.nip05 || '';
        fieldsValue = metadata.fields || [];
      } catch (e) {
        console.error('Failed to parse raw metadata:', e);
      }
    }
    
    // Pre-fill form with current profile data
    setFormData({
      name: profile.name || '',
      about: aboutValue,
      picture: profile.avatar || '',
      nip05: nip05Value,
      fields: fieldsValue,
    });
    
    setIsEditMode(true);
  };

  // Cancel edit mode
  const handleCancelEdit = () => {
    setIsEditMode(false);
  };

  // Save profile
  const handleSaveProfile = async () => {
    try {
      // Filter out empty fields before publishing
      const filteredFields = filterEmptyFields(formData.fields);
      
      const result = await publish({
        name: formData.name,
        about: formData.about,
        picture: formData.picture || undefined,
        nip05: formData.nip05 || undefined,
        fields: filteredFields,
      });

      if (result.ok) {
        setIsEditMode(false);
        // Refresh to get the latest data
        refresh();
      }
    } catch (err) {
      console.error('Failed to save profile:', err);
    }
  };

  // Add a new field
  const handleAddField = () => {
    setFormData(prev => ({
      ...prev,
      fields: [...prev.fields, ['', '']],
    }));
  };

  // Remove a field
  const handleRemoveField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index),
    }));
  };

  // Update a field
  const handleUpdateField = (index: number, key: 'label' | 'value', newValue: string) => {
    setFormData(prev => ({
      ...prev,
      fields: prev.fields.map((field, i) => {
        if (i === index) {
          return key === 'label' ? [newValue, field[1]] : [field[0], newValue];
        }
        return field;
      }) as [string, string][],
    }));
  };

  // Error state
  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-destructive">
          <CardContent className="p-6 space-y-4 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
            <div className="space-y-2">
              <h2 className="text-xl font-bold">Failed to Load Profile</h2>
              <p className="text-sm text-muted-foreground">
                {error?.message || 'Could not connect to Nostr relays'}
              </p>
            </div>
            <Button onClick={refresh} className="w-full">
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-4">
              <h1 className="text-4xl md:text-5xl font-bold">About</h1>
              {canEdit && !isEditMode && !isLoading && (
                <Button
                  onClick={handleEditClick}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Edit2 className="h-4 w-4" />
                  Edit Profile
                </Button>
              )}
            </div>
            {isLoading || !profile ? (
              <Skeleton className="h-7 w-64 mx-auto" />
            ) : (
              <p className="text-xl text-muted-foreground">
                {profile.tagline}
              </p>
            )}
          </div>

          {/* Edit Mode Alert */}
          {isEditMode && (
            <Alert>
              <AlertDescription>
                These changes will update your Nostr profile metadata (kind 0). Your profile will be updated across all Nostr clients.
              </AlertDescription>
            </Alert>
          )}

          {/* Publish Error */}
          {publishError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to update profile: {publishError.message}
              </AlertDescription>
            </Alert>
          )}

          {/* Profile Section */}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <div className="relative group">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary via-accent to-primary blur-xl opacity-30 group-hover:opacity-50 transition-opacity" />
                {isLoading || !profile?.avatar ? (
                  <Skeleton className="relative aspect-square rounded-2xl" />
                ) : (
                  <div className="relative aspect-square rounded-2xl overflow-hidden border-4 border-primary/20">
                    <img
                      src={isEditMode ? (formData.picture || profile.avatar) : profile.avatar}
                      alt={isEditMode ? formData.name : profile.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Image URL input in edit mode */}
              {isEditMode && (
                <div className="mt-4 space-y-2">
                  <Label htmlFor="picture">Profile Image URL</Label>
                  <Input
                    id="picture"
                    type="url"
                    placeholder="https://example.com/avatar.jpg"
                    value={formData.picture}
                    onChange={(e) => setFormData(prev => ({ ...prev, picture: e.target.value }))}
                    disabled={isSubmitting}
                  />
                </div>
              )}
            </div>

            <div className="md:col-span-2 space-y-6">
              {isEditMode ? (
                /* Edit Mode Form */
                <div className="space-y-6">
                  {/* Name */}
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  {/* About */}
                  <div className="space-y-2">
                    <Label htmlFor="about">About *</Label>
                    <Textarea
                      id="about"
                      placeholder="Tell us about yourself..."
                      value={formData.about}
                      onChange={(e) => setFormData(prev => ({ ...prev, about: e.target.value }))}
                      disabled={isSubmitting}
                      rows={6}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      First line will be used as your tagline
                    </p>
                  </div>

                  {/* NIP-05 */}
                  <div className="space-y-2">
                    <Label htmlFor="nip05">NIP-05 Identifier</Label>
                    <Input
                      id="nip05"
                      type="text"
                      placeholder="name@domain.com"
                      value={formData.nip05}
                      onChange={(e) => setFormData(prev => ({ ...prev, nip05: e.target.value }))}
                      disabled={isSubmitting}
                    />
                    <p className="text-xs text-muted-foreground">
                      Verified Nostr address (optional)
                    </p>
                  </div>

                  {/* Custom Fields */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Social Links & Custom Fields</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddField}
                        disabled={isSubmitting}
                        className="gap-2"
                      >
                        <Plus className="h-4 w-4" />
                        Add Field
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {formData.fields.map((field, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            placeholder="Label (e.g., YouTube)"
                            value={field[0]}
                            onChange={(e) => handleUpdateField(index, 'label', e.target.value)}
                            disabled={isSubmitting}
                            className="flex-1"
                          />
                          <Input
                            placeholder="URL or value"
                            value={field[1]}
                            onChange={(e) => handleUpdateField(index, 'value', e.target.value)}
                            disabled={isSubmitting}
                            className="flex-[2]"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveField(index)}
                            disabled={isSubmitting}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    {formData.fields.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No custom fields yet. Click "Add Field" to add social links or other information.
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={isSubmitting || !formData.name || !formData.about}
                      className="flex-1 gap-2"
                    >
                      <Save className="h-4 w-4" />
                      {isSubmitting ? 'Saving...' : 'Save Profile'}
                    </Button>
                    <Button
                      onClick={handleCancelEdit}
                      variant="outline"
                      disabled={isSubmitting}
                      className="flex-1 gap-2"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                /* View Mode */
                <div>
                  {isLoading || !profile ? (
                    <>
                      <Skeleton className="h-9 w-48 mb-2" />
                      <div className="flex flex-wrap gap-2 mb-4">
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-6 w-24" />
                        <Skeleton className="h-6 w-28" />
                      </div>
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-3/4" />
                    </>
                  ) : (
                    <>
                      <h2 className="text-3xl font-bold mb-2">{profile.name}</h2>
                      {profile.roles && profile.roles.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {profile.roles.map((role) => (
                            <Badge key={role} variant="secondary">
                              {role}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {profile.bio ? (
                        <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">
                          {profile.bio}
                        </p>
                      ) : (
                        <p className="text-muted-foreground italic">
                          No bio available yet
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Social Links Section (View Mode Only) */}
              {!isEditMode && !isLoading && profile?.socialLinks && profile.socialLinks.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Connect</h3>
                  <SocialLinks links={profile.socialLinks} />
                  
                  {/* Additional fields as text links */}
                  <div className="mt-4 space-y-2">
                    {profile.socialLinks.map((link, index) => (
                      <div key={`text-${index}`} className="flex items-center gap-2 text-sm">
                        <ExternalLink className="h-3 w-3 text-muted-foreground" />
                        <a 
                          href={link.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary transition-colors underline"
                        >
                          {link.label}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Timeline */}
          {!isLoading && profile?.timeline && profile.timeline.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-center">Journey Timeline</h2>
              <div className="space-y-4">
                {profile.timeline.map((milestone) => (
                  <Card
                    key={milestone.id}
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
                          {milestone.description && (
                            <p className="text-muted-foreground">{milestone.description}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Empty state for timeline */}
          {!isLoading && (!profile?.timeline || profile.timeline.length === 0) && (
            <div className="text-center py-8">
              <Card className="border-dashed">
                <CardContent className="py-12 px-8">
                  <p className="text-muted-foreground">
                    No timeline events yet
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
