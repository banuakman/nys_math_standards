import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { PrintRegion } from './PrintRegion';

const meta = {
  title: 'Components/PrintRegion',
  component: PrintRegion,
  args: { print: 'hide', children: <p>Shown on screen, left off paper.</p> },
} satisfies Meta<typeof PrintRegion>;
export default meta;
type Story = StoryObj<typeof meta>;

/** On screen every behaviour looks the same: the children, unchanged. */
export const Hide: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Shown on screen, left off paper.')).toBeVisible();
  },
};
export const KeepTogether: Story = { args: { print: 'keep-together', children: <p>Never split across two pages.</p> } };
export const NewPage: Story = { args: { print: 'new-page', children: <p>Starts a new page when printed.</p> } };
