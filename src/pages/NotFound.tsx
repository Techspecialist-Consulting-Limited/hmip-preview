import { Button } from '@nigerian-design-system/react';
import { usePageTitle } from '../ui/hooks';

export function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="h-page nds-container h-prose">
      <h1>Page not found</h1>
      <p>The address may be wrong, or the home is no longer listed.</p>
      <p><Button href="/homes">See homes for sale</Button></p>
    </div>
  );
}
