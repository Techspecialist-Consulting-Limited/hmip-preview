import { Button } from '@nigerian-design-system/react';
import { usePageTitle } from '../ui/hooks';

export function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="h-page nds-container h-prose">
      <h1>Page not found</h1>
      <p>Check the web address. If you were looking for a property, it may have been removed.</p>
      <p><Button href="/homes">Find a property</Button></p>
    </div>
  );
}
