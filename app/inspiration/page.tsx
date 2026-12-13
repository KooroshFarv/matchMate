import { redirect } from 'next/navigation'

// The old gallery depended on a Cloudinary account that no longer serves images.
// Send visitors to the staging tool instead.
export default function InspirationPage() {
  redirect('/design')
}
