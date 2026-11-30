// Route: /src/components/dashboard/profile-form.tsx
// Scalvio Bangladesh
'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@scalvio/api';
import { createClient } from '@scalvio/supabase/client';
import { isValidUsername, isValidWebsite } from '@scalvio/auth/validation';
import type { UserProfile } from '@scalvio/auth/permissions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';

interface ProfileFormProps {
  profile: UserProfile;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name || '');
  const [username, setUsername] = useState(profile.username || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [website, setWebsite] = useState(profile.website || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const usernameInvalid = !isValidUsername(username);
  const websiteInvalid = !isValidWebsite(website);

  async function handleAvatarUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPG, PNG, and WebP images are allowed.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Avatar must be 2MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop() || 'png';
      const filePath = `${profile.id}/avatar-${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const nextUrl = urlData.publicUrl;

      const res = await apiRequest<{ profile: UserProfile }>('/profile', {
        method: 'PATCH',
        body: JSON.stringify({ avatar_url: nextUrl }),
      });
      if (!res.ok) throw new Error(res.error);

      setAvatarUrl(nextUrl);
      toast.success('Avatar updated.');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload avatar.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (usernameInvalid || websiteInvalid) return;

    setSaving(true);
    try {
      const res = await apiRequest<{ profile: UserProfile }>('/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          full_name: fullName.trim(),
          username: username.trim().toLowerCase(),
          bio: bio.trim(),
          website: website.trim(),
        }),
      });
      if (!res.ok) {
        toast.error(res.error || 'Could not update profile.');
        return;
      }
      toast.success('Profile updated.');
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const initials = (fullName || 'U').slice(0, 2).toUpperCase();

  return (
    <Card className="rounded-2xl border-border">
      <CardHeader>
        <CardTitle>Public Profile</CardTitle>
        <CardDescription>
          Manage your portfolio identity and public profile details.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            <AvatarImage src={avatarUrl || undefined} alt={fullName || 'Avatar'} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="avatar-upload">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-xl"
                disabled={uploading}
                onClick={() => document.getElementById('avatar-upload')?.click()}
              >
                {uploading ? <Spinner data-icon="inline-start" /> : <Upload data-icon="inline-start" />}
                {uploading ? 'Uploading...' : 'Change avatar'}
              </Button>
            </label>
            <input
              id="avatar-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleAvatarUpload}
            />
            <span className="text-xs text-muted-foreground">JPG, PNG, or WebP. Max 2MB.</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="full_name">Full name</FieldLabel>
              <Input
                id="full_name"
                name="full_name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={100}
                placeholder="Your full name"
              />
            </Field>

            <Field data-invalid={usernameInvalid || undefined}>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                id="username"
                name="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-invalid={usernameInvalid}
                placeholder="ayesha-rahman"
              />
              <FieldDescription>
                3-30 lowercase letters, numbers, underscores, or hyphens.
              </FieldDescription>
            </Field>

            <Field data-invalid={websiteInvalid || undefined}>
              <FieldLabel htmlFor="website">Website</FieldLabel>
              <Input
                id="website"
                name="website"
                type="url"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                aria-invalid={websiteInvalid}
                placeholder="https://example.com"
              />
              {websiteInvalid && (
                <FieldDescription>Enter a valid http:// or https:// URL.</FieldDescription>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="bio">Bio</FieldLabel>
              <Textarea
                id="bio"
                name="bio"
                rows={4}
                maxLength={500}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell visitors about your work and skills..."
              />
              <FieldDescription>{bio.length}/500 characters</FieldDescription>
            </Field>
          </FieldGroup>

          <div className="flex justify-end">
            <Button type="submit" className="rounded-2xl" disabled={saving || usernameInvalid || websiteInvalid}>
              {saving && <Spinner data-icon="inline-start" />}
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
