import { useState } from 'react';
import { Box, Button, InlineStack, Popover } from '@shopify/polaris';
import { ViewIcon } from '@shopify/polaris-icons';

// TEMPORARY variant of where the preview options are (Preview, settings.js): a "Preview" button opening a popover
// with the options – each section shows only the states that its own settings affect (e.g. Totals: the order
// discount; Delivery: errors and a chosen method). Not settings: they change only the preview, nothing is saved.
//   children – the options of the open section
export function PreviewPopover({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      active={open}
      preferredAlignment="right"
      onClose={() => setOpen(false)}
      activator={
        // In a flex row: Popover wraps the activator in a block div, where the inline button would add a line box
        // (1.5px taller than the button).
        <InlineStack>
          <Button icon={ViewIcon} disclosure={open ? 'up' : 'down'} onClick={() => setOpen((current) => !current)}>
            Preview
          </Button>
        </InlineStack>
      }
    >
      <Box padding="300">{children}</Box>
    </Popover>
  );
}
