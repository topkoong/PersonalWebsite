import { useLoaderData } from 'react-router';
import { Field, FormPage } from '../components/FormPage.jsx';

const statuses = [
  'Developer', 'Junior Developer', 'Senior Developer', 'Manager',
  'Student or Learning', 'Instructor or Teacher', 'Intern', 'Other',
];
const socialLinks = ['Twitter', 'Facebook', 'LinkedIn', 'Instagram'];

export function ProfileForm() {
  const profile = useLoaderData();
  // Keep a status saved before this list existed.
  const options = !profile || statuses.includes(profile.status) ? statuses : [profile.status, ...statuses];
  return (
    <FormPage title={profile ? 'Edit profile' : 'Create your profile'} submitLabel="Save profile" cancelTo="/dashboard">
      <Field label="Handle" name="handle" hint="The end of your profile's address. Your name or nickname works well." defaultValue={profile?.handle} />
      <Field label="Status" name="status" as="select" defaultValue={profile?.status ?? ''}>
        <option value="" disabled>Choose one</option>
        {options.map(status => <option key={status}>{status}</option>)}
      </Field>
      <Field label="Skills" name="skills" hint="Separate them with commas" defaultValue={profile?.skills.join(', ')} />
      <Field label="Company (optional)" name="company" defaultValue={profile?.company} />
      <Field label="Location (optional)" name="location" defaultValue={profile?.location} />
      <Field label="Website (optional)" name="website" type="url" placeholder="https://" defaultValue={profile?.website} />
      <Field label="GitHub username (optional)" name="githubusername" hint="Shows your latest repositories" defaultValue={profile?.githubusername} />
      <Field label="Bio (optional)" name="bio" as="textarea" rows={4} defaultValue={profile?.bio} />
      {socialLinks.map(label => {
        const key = label.toLowerCase();
        return (
          <Field key={key} label={`${label} (optional)`} name={`social.${key}`} type="url" placeholder="https://" defaultValue={profile?.social?.[key]} />
        );
      })}
    </FormPage>
  );
}
