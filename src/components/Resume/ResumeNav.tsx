'use client';

import SectionNav from '@/components/Template/SectionNav';

const sections = [
  { title: 'Experience', id: 'experience' },
  { title: 'Education', id: 'education' },
  { title: 'Certifications', id: 'certifications' },
  { title: 'Volunteering', id: 'volunteering' },
  { title: 'Awards', id: 'awards' },
  { title: 'Skills', id: 'skills' },
] as const;

export default function ResumeNav() {
  return (
    <SectionNav
      label="Resume sections"
      className="resume-nav"
      sections={sections}
    />
  );
}
