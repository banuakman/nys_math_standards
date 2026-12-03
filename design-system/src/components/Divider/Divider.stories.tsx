import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Stack } from '../../layout/Stack/Stack';
import { Divider } from './Divider';

const meta = {
  title: 'Components/Divider',
  component: Divider,
} satisfies Meta<typeof Divider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Between a page header and the content, as in the page header pattern. */
export const BetweenRegions: Story = {
  render: () => (
    <Stack gap="lg">
      <p>Question Bank</p>
      <Divider />
      <p>Page content</p>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const sep = within(canvasElement).getByRole('separator');
    await expect(sep).toHaveAttribute('aria-orientation', 'horizontal');
  },
};
