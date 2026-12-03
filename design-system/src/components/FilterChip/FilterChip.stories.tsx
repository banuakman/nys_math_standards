import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Cluster } from '../../layout/Cluster/Cluster';
import { FilterChip } from './FilterChip';

const meta = {
  title: 'Components/FilterChip',
  component: FilterChip,
  args: { label: '2024' },
} satisfies Meta<typeof FilterChip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { defaultPressed: true } };
export const WithCount: Story = { args: { label: '2019', count: 12 } };
export const Disabled: Story = { args: { disabled: true } };
export const DisabledOn: Story = { args: { disabled: true, defaultPressed: true } };

/** Pressing the chip toggles aria-pressed (Base UI owns the state). */
export const Toggles: Story = {
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByRole('button', { name: '2024' });
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
  },
};

export const Group: Story = {
  render: () => (
    <Cluster gap="sm">
      <FilterChip label="2026" count={4} />
      <FilterChip label="2025" count={6} defaultPressed />
      <FilterChip label="2024" count={5} />
      <FilterChip label="2019" count={3} />
    </Cluster>
  ),
};
