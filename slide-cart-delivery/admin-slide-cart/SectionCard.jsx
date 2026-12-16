import {
  Badge,
  Banner,
  BlockStack,
  Box,
  Button,
  Card,
  InlineStack,
  SkeletonBodyText,
  SkeletonDisplayText,
  Text,
} from '@shopify/polaris';

// A slide cart section whose settings aren't part of this prototype (Discounts, Rewards bar, Terms and conditions,
// the offer placements) – the page exists for its Preview popover and for what the preview shows while it's open.
//   title         – the section's name, as in the navigation
//   enabled       – on/off for features (badge + Turn on / Turn off, as in production); undefined: no switch
//   onToggle      – turns the feature on or off
//   offers        – an offer placement: { count, noOffersText } – as production: the count of active offers in a
//                   badge, Manage offers / Create offer (do nothing here) and an info banner without active offers
//   previewAction – TEMPORARY: the Preview popover (variant "Preview popover in every section")
//   children      – the section's few settings the prototype has
export function SectionCard({ title, enabled, onToggle, offers, previewAction, children }) {
  return (
    <Card>
      <BlockStack gap="400">
        <InlineStack align="space-between" blockAlign="center">
          <InlineStack gap="200" blockAlign="center">
            <Text as="h2" variant="headingSm">
              {title}
            </Text>
            {enabled !== undefined && (enabled ? <Badge tone="success">On</Badge> : <Badge>Off</Badge>)}
            {offers && <Badge tone={offers.count > 0 ? 'success' : undefined}>{String(offers.count)}</Badge>}
          </InlineStack>
          <InlineStack gap="200">
            {previewAction}
            {enabled !== undefined && <Button onClick={onToggle}>{enabled ? 'Turn off' : 'Turn on'}</Button>}
            {offers && <Button>{offers.count > 0 ? 'Manage offers' : 'Create offer'}</Button>}
          </InlineStack>
        </InlineStack>
        {offers && offers.count === 0 && <Banner tone="info">{offers.noOffersText}</Banner>}
        {children}
        <SettingsSkeleton />
      </BlockStack>
    </Card>
  );
}

// Stands in for the section's other settings, which aren't part of the prototype: a few label + field pairs.
function SettingsSkeleton() {
  return (
    <BlockStack gap="400">
      {[0, 1, 2].map((i) => (
        <BlockStack key={i} gap="200">
          <Box maxWidth="30%">
            <SkeletonBodyText lines={1} />
          </Box>
          <SkeletonDisplayText size="small" maxWidth="100%" />
        </BlockStack>
      ))}
    </BlockStack>
  );
}
