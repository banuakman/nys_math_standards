import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Apply filters' },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Secondary: Story = {};
export const Primary: Story = { args: { variant: 'primary', children: 'Export worksheet' } };
export const Danger: Story = { args: { variant: 'danger', children: 'Remove all questions' } };
export const Disabled: Story = { args: { disabled: true } };
export const DisabledPrimary: Story = { args: { variant: 'primary', disabled: true, children: 'Export worksheet' } };
