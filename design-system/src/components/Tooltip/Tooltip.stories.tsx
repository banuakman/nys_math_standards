import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, screen, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { Tooltip } from './Tooltip';

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  args: {
    content: 'Shows every released question on this standard.',
    children: <Button>NY-7.EE.4b</Button>,
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

/** Keyboard focus opens the hint (Base UI owns timing, Escape and positioning). */
export const OpenOnFocus: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('button', { name: 'NY-7.EE.4b' })).toHaveFocus();
    await waitFor(() => expect(screen.getByText(/every released question on this standard/)).toBeVisible());
  },
};

export const Bottom: Story = { args: { side: 'bottom' } };
