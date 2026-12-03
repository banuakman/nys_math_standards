import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Switch } from './Switch';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: { label: 'Show secondary matches' },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { defaultChecked: true } };
export const Disabled: Story = { args: { disabled: true } };
export const DisabledOn: Story = { args: { disabled: true, defaultChecked: true } };

/** Clicking the label flips the switch (Base UI owns role="switch" and aria-checked). */
export const Flips: Story = {
  play: async ({ canvasElement }) => {
    const sw = within(canvasElement).getByRole('switch', { name: 'Show secondary matches' });
    await expect(sw).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(within(canvasElement).getByText('Show secondary matches'));
    await expect(sw).toHaveAttribute('aria-checked', 'true');
  },
};
