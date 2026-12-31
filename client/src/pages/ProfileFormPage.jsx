import { useLoaderData } from 'react-router';
import { Field } from '../components/forms/Field.jsx';
import { FormPage } from '../components/forms/FormPage.jsx';
import { SOCIAL_SITES } from '../utils/socialSites.js';

const STATUSES = [
  'Developer',
  'Junior Developer',
  'Senior Developer',
  'Manager',
  'Student or Learning',
  'Instructor or Teacher',
  'Intern',
  'Other',
];

/** /dashboard/profile: creates your profile, or edits it. */
export function ProfileFormPage() {
  const profile = useLoaderData();
  // Keep a status saved before this list existed.
  const options = !profile || STATUSES.includes(profile.status) ? STATUSES : [profile.status, ...STATUSES];
  return (
    <FormPage
      title={profile ? 'Edit profile' : 'Create your profile'}
      submitLabel="Save profile"
      cancelTo="/dashboard"
    >
      <Field
        label="Handle"
        name="handle"
        hint="The end of your profile's address. Your name or nickname works well."
        defaultValue={profile?.handle}
      />
      <Field label="Status" name="status" as="select" defaultValue={profile?.status ?? ''}>
        <option value="" disabled>
          Choose one
        </option>
        {options.map(status => (
          <option key={status}>{status}</option>
        ))}
      </Field>
      <Field
        label="Skills"
        name="skills"
        hint="Separate them with commas"
        defaultValue={profile?.skills.join(', ')}
      />
      <Field label="Company (optional)" name="company" defaultValue={profile?.company} />
      <Field label="Location (optional)" name="location" defaultValue={profile?.location} />
      <Field
        label="Website (optional)"
        name="websiteUrl"
        type="url"
        placeholder="https://"
        defaultValue={profile?.websiteUrl}
      />
      <Field
        label="GitHub username (optional)"
        name="githubUsername"
        hint="Shows your latest repositories"
        defaultValue={profile?.githubUsername}
      />
      <Field label="Bio (optional)" name="bio" as="textarea" rows={4} defaultValue={profile?.bio} />
      {Object.entries(SOCIAL_SITES).map(([key, label]) => (
        <Field
          key={key}
          label={`${label} (optional)`}
          name={`socialLinks.${key}`}
          type="url"
          placeholder="https://"
          defaultValue={profile?.socialLinks?.[key]}
        />
      ))}
    </FormPage>
  );
}
