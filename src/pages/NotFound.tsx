import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EmptyState } from '@/components/ui/primitives'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return <EmptyState icon={Compass} title="Page not found" description="This route does not exist in the prototype." action={<Button asChild variant="primary"><Link to="/">Back to overview</Link></Button>} />
}
