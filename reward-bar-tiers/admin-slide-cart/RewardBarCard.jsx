import { useEffect, useState } from 'react';
import {
  ActionList,
  Badge,
  Banner,
  BlockStack,
  Box,
  Button,
  Card,
  Collapsible,
  Divider,
  InlineStack,
  Link,
  Popover,
  Select,
  Text,
  TextField,
} from '@shopify/polaris';
import { ChevronDownIcon, ChevronUpIcon, DeleteIcon, MenuHorizontalIcon, PlusCircleIcon } from '@shopify/polaris-icons';
import { BoxButton } from '../../shared/custom/BoxButton.jsx';
import { RichTextField } from '../../shared/custom/RichTextField.jsx';
import { revealElement } from '../../shared/revealElement.js';
import { usePersistentState } from '../../shared/usePersistentState.js';
import {
  CURRENCY,
  REWARD_TITLE_MAX_LENGTH,
  REWARD_TYPES,
  TEXT_MAX_LENGTH,
  defaultRewardTitle,
  formatAmount,
  parseAmount,
  rewardTitleOf,
} from '../settings.js';
import { AppearanceSection } from './AppearanceSection.jsx';
import { BoxHeader, IconButtonSlot, TierBadge, toAmountInput } from './common.jsx';
import { MarketsSection } from './MarketsSection.jsx';

const AMOUNT_STEP = 50;
const MAX_TIERS = 3;

const REWARD_TYPE_OPTIONS = Object.entries(REWARD_TYPES).map(([value, { label }]) => ({ value, label }));

const newTierId = () => `tier-${Date.now()}`;

function TierMenu({ canDelete, onDelete }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Popover
      active={open}
      onClose={close}
      preferredAlignment="center"
      activator={
        <InlineStack>
          <Button
            variant="tertiary"
            icon={MenuHorizontalIcon}
            accessibilityLabel="Tier actions"
            onClick={() => setOpen((current) => !current)}
          />
        </InlineStack>
      }
    >
      <ActionList
        actionRole="menuitem"
        onActionAnyItem={close}
        items={[{ content: 'Delete', icon: DeleteIcon, destructive: true, disabled: !canDelete, onAction: onDelete }]}
      />
    </Popover>
  );
}

function Tier({ tier, number, open, error, canDelete, editableTexts, onFieldEditing, onToggle, onOpened, onChange, onDelete }) {
  const reward = REWARD_TYPES[tier.rewardType];
  const contentId = `${tier.id}-settings`;
  // Text before / after reward (key 'textBefore' | 'textAfter'): read-only here, editable where the RewardBarCard
  // gets `editableTexts`. As production: the field holds the reward type's default until it's changed (a tier keeps
  // no text of its own then, so another reward type brings its default); emptied, the default shows as the
  // placeholder and the storefront shows it.
  const textField = (key, label, props) => {
    if (!editableTexts) return <RichTextField label={label} value={reward[key]} maxLength={TEXT_MAX_LENGTH} {...props} />;
    const fieldKey = `rewardsBar:${tier.id}:${key}`;
    return (
      <RichTextField
        label={label}
        value={tier[key] ?? reward[key]}
        placeholder={reward[key].replaceAll('**', '')}
        maxLength={TEXT_MAX_LENGTH}
        {...props}
        onChange={(value) => onChange({ [key]: value })}
        onFocus={() => onFieldEditing(fieldKey, true)}
        onBlur={() => {
          // The default (or the default left as it was) isn't the tier's own text.
          if (tier[key] !== undefined && tier[key].trim() === reward[key]) onChange({ [key]: undefined });
          onFieldEditing(fieldKey, false);
        }}
      />
    );
  };

  return (
    <Box id={tier.id} borderWidth="025" borderColor="border" borderRadius="200" overflowX="hidden" overflowY="hidden">
      <BoxHeader
        onToggle={onToggle}
        actions={
          <>
            <IconButtonSlot>
              <TierMenu canDelete={canDelete} onDelete={onDelete} />
            </IconButtonSlot>
            <IconButtonSlot>
              <Button
                variant="tertiary"
                icon={open ? ChevronUpIcon : ChevronDownIcon}
                accessibilityLabel={open ? `Collapse tier ${number}` : `Expand tier ${number}`}
                ariaExpanded={open}
                ariaControls={contentId}
                onClick={onToggle}
              />
            </IconButtonSlot>
          </>
        }
        title={
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Tier #{number}
          </Text>
        }
        badge={
          <TierBadge info={reward.giftProduct} critical={Boolean(error)}>
            {CURRENCY} {formatAmount(tier.minimumAmount)} → {reward.summary}
          </TierBadge>
        }
      />

      <Collapsible id={contentId} open={open} onAnimationEnd={() => open && onOpened()}>
        {/* The line under the header – on the content, like in MarketsSection. */}
        <Box background="bg-surface" padding="300" borderBlockStartWidth="025" borderColor="border">
          <BlockStack gap="300">
            <Select
              label="Reward type"
              options={REWARD_TYPE_OPTIONS}
              value={tier.rewardType}
              onChange={(rewardType) => onChange({ rewardType })}
            />
            <TextField
              label="Minimum purchase amount"
              prefix={CURRENCY}
              inputMode="decimal"
              autoComplete="off"
              value={tier.minimumAmount}
              error={error}
              onChange={(value) => onChange({ minimumAmount: toAmountInput(value) })}
              onBlur={() => onChange({ minimumAmount: formatAmount(tier.minimumAmount) })}
            />
            {textField('textBefore', 'Text before reward', { variables: true })}
            {textField('textAfter', 'Text after reward')}
            {/* Left blank (or set back to the default), the tier uses its reward type's default title again. */}
            <RichTextField
              label="Reward title"
              value={rewardTitleOf(tier)}
              maxLength={REWARD_TITLE_MAX_LENGTH}
              bold
              onChange={(rewardTitle) => onChange({ rewardTitle })}
              onBlur={() => {
                const title = rewardTitleOf(tier).trim();
                onChange({ rewardTitle: title === '' || title === defaultRewardTitle(tier) ? undefined : title });
              }}
            />
          </BlockStack>
        </Box>
      </Collapsible>
    </Box>
  );
}

// Scrolls a tier into view; with focusField also puts the cursor in its Minimum purchase amount field
// (e.g. after clicking its error in the banner), which also takes the focus off the banner link.
function showTier({ id, focusField }) {
  const element = document.getElementById(id);
  revealElement(element);
  if (focusField) element?.querySelector('input')?.focus({ preventScroll: true });
}

// Rewards bar section of the slide cart settings: on/off, up to 3 reward tiers, their amounts in markets
// and how the bar looks.
// Only one tier is open at a time, a new tier opens right away.
//   errors        – validation errors to show (see validateTiers in settings.js), empty when there are none
//   focusRequest  – { tierId, key, focusField }: open that tier and scroll to it (and put the cursor
//                   in its Minimum purchase amount field), a new key repeats the request
//   editableTexts – the tiers' Text before / after reward can be edited (the slide cart delivery prototype)
//   onFieldEditing(key, editing) – a tier's text is being edited (true) / no longer (false); key
//                   `rewardsBar:<tier id>:textBefore` | `…:textAfter`
export function RewardBarCard({ settings, onChange, errors = [], focusRequest, editableTexts = false, onFieldEditing = () => {} }) {
  const { enabled, tiers } = settings;
  // A dismissed banner stays dismissed for this viewer (not a setting – it isn't saved with the page).
  const [bannerDismissed, setBannerDismissed] = usePersistentState('reward-bar-tiers:rewards-banner-dismissed', false);
  const [openTierId, setOpenTierId] = useState(tiers[0]?.id);
  const [addedTierId, setAddedTierId] = useState(null);
  const [scrollTarget, setScrollTarget] = useState(null); // { id, focusField }

  const fieldError = (id) => errors.find((error) => error.tierId === id)?.field;

  // A new tier is added closed and opens one frame later, so it expands while the previous one collapses –
  // the two animations cancel out and the card keeps its height instead of jumping.
  useEffect(() => {
    if (!addedTierId) return;
    const frame = requestAnimationFrame(() => {
      setOpenTierId(addedTierId);
      setAddedTierId(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [addedTierId]);

  // Open the requested tier (e.g. one with an error) – an open tier is shown right away,
  // a closed one once it has finished opening.
  useEffect(() => {
    if (!focusRequest) return;
    const target = { id: focusRequest.tierId, focusField: focusRequest.focusField };
    if (openTierId === target.id) {
      showTier(target);
    } else {
      setOpenTierId(target.id);
      setScrollTarget(target);
    }
    // Runs only for a new request, not when the open tier changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest?.key]);

  // Once a new or requested tier is open, scroll it into view if it ended up off screen (mostly on mobile).
  const onTierOpened = (id) => {
    if (id !== scrollTarget?.id) return;
    showTier(scrollTarget);
    setScrollTarget(null);
  };

  const setTiers = (nextTiers) => onChange({ ...settings, tiers: nextTiers });
  const updateTier = (id, patch) => setTiers(tiers.map((tier) => (tier.id === id ? { ...tier, ...patch } : tier)));

  const addTier = () => {
    const highestAmount = Math.max(0, ...tiers.map((tier) => parseAmount(tier.minimumAmount) ?? 0));
    const usedTypes = new Set(tiers.map((tier) => tier.rewardType));
    const rewardType = Object.keys(REWARD_TYPES).find((type) => !usedTypes.has(type)) ?? 'orderDiscount';
    const tier = { id: newTierId(), rewardType, minimumAmount: formatAmount(String(highestAmount + AMOUNT_STEP)) };
    setTiers([...tiers, tier]);
    setAddedTierId(tier.id);
    setScrollTarget({ id: tier.id });
  };

  const deleteTier = (id) => setTiers(tiers.filter((tier) => tier.id !== id));

  return (
    // Sections split by full-width dividers, so the card has no padding of its own.
    <Card padding="0">
      <Box padding="400">
        <BlockStack gap="400">
          <BlockStack gap="300">
            <InlineStack align="space-between" blockAlign="start">
              <InlineStack gap="200" blockAlign="center">
                <Text as="h2" variant="headingSm">
                  Rewards bar
                </Text>
                {enabled ? <Badge tone="success">On</Badge> : <Badge>Off</Badge>}
              </InlineStack>
              <Button onClick={() => onChange({ ...settings, enabled: !enabled })}>
                {enabled ? 'Turn off' : 'Turn on'}
              </Button>
            </InlineStack>
            {!bannerDismissed && (
              <Banner tone="info" onDismiss={() => setBannerDismissed(true)}>
                Rewards are applied using Shopify discounts or shipping rates.{' '}
                {/* The help article doesn't exist yet – the link does nothing. */}
                <Link>Learn more</Link>
              </Banner>
            )}
          </BlockStack>

          {tiers.map((tier, index) => (
            <Tier
              key={tier.id}
              tier={tier}
              number={index + 1}
              open={openTierId === tier.id}
              error={fieldError(tier.id)}
              canDelete={tiers.length > 1}
              editableTexts={editableTexts}
              onFieldEditing={onFieldEditing}
              onToggle={() => setOpenTierId(openTierId === tier.id ? null : tier.id)}
              onOpened={() => onTierOpened(tier.id)}
              onChange={(patch) => updateTier(tier.id, patch)}
              onDelete={() => deleteTier(tier.id)}
            />
          ))}

          {tiers.length < MAX_TIERS && (
            <BoxButton icon={PlusCircleIcon} onClick={addTier}>
              Add tier
            </BoxButton>
          )}
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        <MarketsSection settings={settings} onChange={onChange} />
      </Box>
      <Divider />
      <Box padding="400">
        <AppearanceSection
          appearance={settings.appearance}
          onChange={(appearance) => onChange({ ...settings, appearance })}
        />
      </Box>
    </Card>
  );
}
